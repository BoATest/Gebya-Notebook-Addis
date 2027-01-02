import db from '../db';
import { readJsonResponse } from './httpJson';
import { getOrCreateCloudProofDeviceId } from './cloudProof';
import { camelToSnake, mapPullRow, fetchWithRetry, fetchWithRetryAndAuthRefresh } from './syncEngineHelpers.js';
import { normalizePulledRow } from './moneyGuard.js';
import { ensureFreshToken as _ensureFreshToken } from './authClient.js';
import { useSyncStore } from '../stores/syncStore';
import { getSyncApiBase } from './apiBase.js';
import {
  SYNC_RETRY_DEFAULTS,
  computeBackoffDelay,
  isRetryableSyncFailure,
  syncFailureCategory,
} from './syncRetry.js';
import {
  SYNC_TELEMETRY_KEY,
  appendSyncTelemetry,
  buildSyncTelemetryEvent,
} from './syncTelemetry.js';

const SYNC_API_BASE = getSyncApiBase();
// Legacy bearer-token key. New sessions live only in the httpOnly cookie; the
// key is kept solely so existing installs can purge it.
const LEGACY_AUTH_TOKEN_KEY = 'gebya_auth_token';
const LAST_SYNC_AT_KEY = 'gebya_last_sync_at';
const TABLE_LAST_SYNC_KEY = 'gebya_table_last_sync';
const BUSINESS_ID_KEY = 'gebya_business_id';
const OUTBOX_SEED_KEY = 'gebya_outbox_seeded_v1';

// Entity tables tracked by the durable outbox (create/update hooks + push).
const SYNC_TABLES = [
  'transactions',
  'customers',
  'customer_transactions',
  'catalog_entries',
  'suppliers',
  'supplier_transactions',
  'staff_members',
  'settlements',
];
// Key-value tables keep the legacy timestamp-based push (device-scoped noise,
// not user-facing "pending" data).
const KV_TABLES = ['settings', 'analytics'];

// Hard cap on rows per table in a single push payload. Must match the
// server's MAX_ROWS_PER_TABLE_PUSH in api-server/src/routes/sync.ts — if
// either side raises the limit, the other must follow. Without this cap
// the server silently slices the payload and the client would ack rows the
// server never applied (permanent data loss for long-offline devices).
const MAX_PUSH_ROWS_PER_TABLE = 500;

// Pull requests re-read a safety window behind the cursor so records stamped by
// devices with skewed clocks are never skipped. Re-delivered rows are deduped
// by the version-aware merge below.
const PULL_OVERLAP_MS = 60 * 1000;
// Batch window for hook-triggered pushes.
const PUSH_DEBOUNCE_MS = 500;

// Retry constants for exponential backoff + equal jitter (see syncRetry.js).
const MAX_RETRY_ATTEMPTS = SYNC_RETRY_DEFAULTS.maxAttempts;
const BASE_RETRY_DELAY_MS = SYNC_RETRY_DEFAULTS.baseDelayMs;
const MAX_RETRY_DELAY_MS = SYNC_RETRY_DEFAULTS.maxDelayMs;
const RETRY_BACKOFF_MULTIPLIER = SYNC_RETRY_DEFAULTS.multiplier;

// Maximum conflict resolution re-push rounds per sync before deferring to the
// next scheduled cycle. Prevents an unbounded recursive push loop when two
// devices keep conflicting back-to-back.
const MAX_CONFLICT_RESOLUTION_ROUNDS = 3;

// Maximum outbox size to prevent indefinite growth during extended outages
const MAX_OUTBOX_SIZE = 10000;
// Maximum queue size per table
const MAX_TABLE_QUEUE_SIZE = 1000;

function _deepEqual(a, b) {
  if (a === b) return true;
  if (a == null || b == null) return a === b;
  if (typeof a !== typeof b) return false;
  if (typeof a === 'number' && isNaN(a) && isNaN(b)) return true;
  if (a instanceof Date && b instanceof Date) return a.getTime() === b.getTime();
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) if (!_deepEqual(a[i], b[i])) return false;
    return true;
  }
  if (typeof a === 'object') {
    const ka = Object.keys(a), kb = Object.keys(b);
    if (ka.length !== kb.length) return false;
    for (const k of ka) if (!_deepEqual(a[k], b[k])) return false;
    return true;
  }
  return false;
}

let syncEngineInstance = null;

// ─── Cookie-session state ───
// The credential itself is an httpOnly cookie. This in-memory flag only tells
// background sync/UI that a session was established; it is not a credential.
let sessionActive = false;

export function isSessionActive() {
  return sessionActive === true;
}

export async function purgeLegacyAuthToken() {
  try {
    await db.settings.delete(LEGACY_AUTH_TOKEN_KEY);
  } catch {
    /* non-critical migration cleanup */
  }
}

export async function markSessionActive() {
  await purgeLegacyAuthToken();
  sessionActive = true;
  // Auto-trigger sync after sign-in so pending local changes flow immediately.
  const trigger = async () => {
    try {
      if (!syncEngineInstance) return;
      if (syncEngineInstance.status === 'syncing') return;
      const pending = await db.sync_outbox.count();
      if (pending > 0) await syncEngineInstance.sync();
    } catch (err) {
      if (import.meta.env.DEV) console.error('[sync] auto-sync after auth failed:', err);
    }
  };
  if (typeof window !== 'undefined' && window.queueMicrotask) {
    queueMicrotask(trigger);
  } else {
    setTimeout(trigger, 0);
  }
}

export async function clearSession() {
  sessionActive = false;
  await purgeLegacyAuthToken();
}

async function _refreshAuth() {
  return _ensureFreshToken();
}


class SyncEngine {
  constructor() {
    this.deviceId = null;
    this.status = 'idle';
    this.error = null;
    this.lastSyncAt = 0;
    this.tableLastSync = {};
    this.businessId = null;
    this.listeners = [];
    this.unsubscribers = [];
    this.online = typeof navigator !== 'undefined' ? navigator.onLine : true;
    this.timer = null;
    this._pushDebounce = null;
    this._pulling = false;
    this.pendingCount = 0;
    this._wroteDuringSync = false;
    this._isCharging = true;
    this._batteryLevel = 1;
    this._retryAttempt = 0;
    this._retryTimer = null;
    this._nextRetryAt = 0;
    this._retryExhausted = false;
    this._random = Math.random;
    this.lastSyncDurationMs = null;
    this.lastTelemetry = null;
    this._suppressLocalWriteHooks = 0;
  }

  /** Write engine bookkeeping without scheduling another push cycle. */
  async _putSettingInternal(row) {
    this._suppressLocalWriteHooks = (this._suppressLocalWriteHooks || 0) + 1;
    try {
      await db.settings.put(row);
    } finally {
      this._suppressLocalWriteHooks = Math.max(0, (this._suppressLocalWriteHooks || 1) - 1);
    }
  }

  /** Clear any pending scheduler retry and allow the next explicit trigger. */
  _clearRetryTimer() {
    if (this._retryTimer) {
      clearTimeout(this._retryTimer);
      this._retryTimer = null;
    }
    this._nextRetryAt = 0;
  }

  /**
   * Schedule one bounded retry with exponential backoff + jitter. Attempts are
   * only reset by a successful sync; while explicitly offline the timer is
   * paused and the online event resumes immediately.
   */
  _scheduleRetry() {
    if (this._retryTimer) return this._nextRetryAt - Date.now();
    this._retryExhausted = false;
    if (this.online === false) {
      this._nextRetryAt = 0;
      return null;
    }
    if (this._retryAttempt >= MAX_RETRY_ATTEMPTS) {
      this._retryExhausted = true;
      this._nextRetryAt = 0;
      return null;
    }
    const delay = computeBackoffDelay(this._retryAttempt, {
      baseMs: BASE_RETRY_DELAY_MS,
      maxMs: MAX_RETRY_DELAY_MS,
      multiplier: RETRY_BACKOFF_MULTIPLIER,
      random: this._random,
    });
    this._retryAttempt += 1;
    this._nextRetryAt = Date.now() + delay;
    this._retryTimer = setTimeout(() => {
      this._retryTimer = null;
      this._nextRetryAt = 0;
      if (this.online === false) return;
      this.sync({ reason: 'retry' });
    }, delay);
    return delay;
  }

  /** Background triggers respect offline pause and the active backoff window. */
  _runScheduled(reason = 'scheduled') {
    if (this.online === false) return false;
    if (this._nextRetryAt && Date.now() < this._nextRetryAt) return false;
    this.sync({ reason });
    return true;
  }

  async _recordTelemetry(input) {
    const event = buildSyncTelemetryEvent(input);
    this.lastTelemetry = event;
    this.lastSyncDurationMs = event.latency_ms;
    try {
      const row = await db.settings.get(SYNC_TELEMETRY_KEY);
      const next = appendSyncTelemetry(row?.value, event);
      await this._putSettingInternal({ key: SYNC_TELEMETRY_KEY, value: next });
    } catch { /* non-critical: telemetry must never block sync */ }
    try {
      if (typeof console !== 'undefined' && typeof console.info === 'function') {
        console.info('[sync:telemetry]', JSON.stringify(event));
      }
    } catch { /* ignore logging failures */ }
    return event;
  }

  async _finishSyncSuccess(startedAt, attemptAtStart) {
    this._retryAttempt = 0;
    this._retryExhausted = false;
    this._clearRetryTimer();
    await this._recordTelemetry({
      outcome: 'success',
      startedAt,
      finishedAt: Date.now(),
      queueDepth: this.pendingCount,
      retryAttempt: attemptAtStart,
    });
  }

  async _handleSyncFailure(err, startedAt, attemptAtStart, logLabel) {
    const category = syncFailureCategory(err);
    const isAuthFailure = category === 'auth' || category === 'permission';
    if (isAuthFailure) {
      this.status = 'unauthenticated';
      this._clearRetryTimer();
      await clearSession();
      if (this._onAuthRequired) {
        try { this._onAuthRequired(); } catch { /* listener error */ }
      }
    } else {
      this.status = 'error';
      this.error = err?.message || 'Sync failed';
    }

    await this._countPending();
    let retryScheduledMs = null;
    if (!isAuthFailure && isRetryableSyncFailure(err)) {
      retryScheduledMs = this._scheduleRetry();
    } else {
      this._clearRetryTimer();
    }

    await this._recordTelemetry({
      outcome: isAuthFailure ? 'unauthenticated' : 'error',
      startedAt,
      finishedAt: Date.now(),
      queueDepth: this.pendingCount,
      retryAttempt: attemptAtStart,
      failureReason: category,
      retryScheduledMs,
      retryExhausted: this._retryExhausted === true && retryScheduledMs == null,
    });
    if (import.meta.env.DEV) console.error(`[sync${logLabel ? ` ${logLabel}` : ''}]`, err);
  }

  _notify() {
    const state = this.getState();
    this.listeners.forEach((cb) => cb(state));
    try {
      useSyncStore.getState().setSyncState(state);
    } catch { /* ignore if store not initialized yet */ }
  }

  _warnConflict(message, details) {
    try {
      useSyncStore.getState().setConflictWarning(message);
      if (details && details.length > 0) {
        useSyncStore.getState().setConflictDetails(details);
      } else {
        useSyncStore.getState().setConflictDetails([]);
      }
      // Log conflict event for frequency tracking (Section D)
      this._logConflictEvent(message, details);
    } catch { /* ignore */ }
  }

  async _logConflictEvent(message, details) {
    try {
      const now = Date.now();
      const day = new Date(now).toISOString().split('T')[0];
      const existing = await db.settings.get(`conflict_log_${day}`);
      const prev = existing?.value || { count: 0, events: [] };
      await this._putSettingInternal({
        key: `conflict_log_${day}`,
        value: {
          count: (prev.count || 0) + 1,
          events: [
            ...(prev.events || []),
            {
              ts: now,
              message,
              table: details?.[0]?.table || 'unknown',
              recordCount: details?.length || 0,
              changedFields: details?.[0]?.changedFields || [],
            },
          ].slice(-50), // keep last 50 per day
        },
      });
    } catch { /* non-critical */ }
  }

  /**
   * Generate a stable, unique key for one local mutation. The key travels
   * with the outbox entry across retries and lets the server deduplicate a
   * replayed push (for example when a response was lost after the write).
   */
  _newReplayKey(tableName, recordId) {
    try {
      const uuid = globalThis.crypto?.randomUUID?.();
      if (uuid) return `${tableName}:${recordId}:${uuid}`;
    } catch { /* fall through */ }
    const rand = Math.random().toString(36).slice(2, 12);
    return `${tableName}:${recordId}:${Date.now()}-${rand}`;
  }

  /**
   * Persist a durable audit snapshot for a conflict decision. Used before a
   * server or local version wins so neither side is silently discarded.
   * The table is additive (Dexie v29); older test doubles may not expose it.
   */
  async _auditConflict(entry) {
    const table = db.sync_conflicts;
    if (!table?.add) return;
    try {
      await table.add({
        table: entry.table,
        record_id: entry.recordId ?? null,
        origin_device_id: entry.originDeviceId ?? null,
        origin_local_id: entry.originLocalId ?? null,
        transaction_id: entry.transactionId ?? null,
        changed_fields: Array.isArray(entry.changedFields) ? entry.changedFields : [],
        local_version: entry.localVersion ?? null,
        server_version: entry.serverVersion ?? null,
        resolution: entry.resolution,
        policy: entry.policy || 'version_updated_at_lww',
        resolved_at: entry.resolvedAt ?? Date.now(),
      });
    } catch { /* non-critical: never block sync on audit write */ }
  }

  _diffFields(local, remote, excludeKeys = ['id', 'sync_version', 'updated_at', 'created_at', 'device_id', 'transaction_id']) {
    const changed = [];
    for (const key of Object.keys(remote)) {
      if (excludeKeys.includes(key)) continue;
      const l = local?.[key];
      const r = remote?.[key];
      if (!_deepEqual(l, r)) {
        changed.push(key);
      }
    }
    return changed;
  }

  getState() {
    return {
      status: this.status,
      error: this.error,
      lastSyncAt: this.lastSyncAt,
      online: this.online,
      businessId: this.businessId,
      pendingCount: this.pendingCount,
      retryAttempt: this._retryAttempt,
      nextRetryAt: this._nextRetryAt,
      retryExhausted: this._retryExhausted,
      lastSyncDurationMs: this.lastSyncDurationMs,
    };
  }

  onChange(cb) {
    this.listeners.push(cb);
    cb(this.getState());
    return () => {
      this.listeners = this.listeners.filter((l) => l !== cb);
    };
  }

  onAuthRequired(cb) {
    this._onAuthRequired = cb;
  }

  async init() {
    this.deviceId = await getOrCreateCloudProofDeviceId();

    const globalRow = await db.settings.get(LAST_SYNC_AT_KEY);
    if (globalRow?.value) this.lastSyncAt = Number(globalRow.value);

    const tableRow = await db.settings.get(TABLE_LAST_SYNC_KEY);
    if (tableRow?.value) this.tableLastSync = tableRow.value;

    const bizRow = await db.settings.get(BUSINESS_ID_KEY);
    if (bizRow?.value) this.businessId = bizRow.value;

    this._setupOnlineListeners();
    this._setupDexieHooks();
    this._setupPeriodicSync();
    this._requestPersistentStorage();
    this._initBatteryStatus();
    await this._seedOutbox();
    await this._countPending();

    // No navigator.onLine gate here: it is unreliable in installed PWAs and
    // previously caused endless "Pending sync". sync() attempts unconditionally
    // and surfaces real network failures instead.
    if (this.pendingCount > 0) {
      this.sync();
    }
  }

  async _initBatteryStatus() {
    // Battery-aware sync: check if device is charging before syncing
    // If battery API is unavailable, assume device is always charging
    if (typeof navigator === 'undefined' || !navigator.getBattery) return;
    
    try {
      const battery = await navigator.getBattery();
      this._isCharging = battery.charging;
      this._batteryLevel = battery.level;
      
      // Update charging status when it changes
      battery.addEventListener('chargingchange', () => {
        this._isCharging = battery.charging;
        if (this._isCharging && this.pendingCount > 0 && this.status === 'idle') {
          // Start syncing when device starts charging
          this._runScheduled('battery');
        }
      });
      
      battery.addEventListener('levelchange', () => {
        this._batteryLevel = battery.level;
      });
      
      if (import.meta.env.DEV) {
        // eslint-disable-next-line no-console
        console.debug('[sync] battery status:', battery.charging ? 'charging' : 'discharging', Math.round(battery.level * 100) + '%');
      }
    } catch {
      // Battery API not supported - default to syncing
      this._isCharging = true;
    }
  }

  /**
   * Request persistent storage so the OS does not evict our IndexedDB under
   * disk pressure. The browser may grant or deny (and may not support the
   * API at all in private mode); any of those outcomes is fine — we just try.
   */
  _requestPersistentStorage() {
    if (typeof navigator === 'undefined' || !navigator.storage?.persist) return;
    navigator.storage.persist().then((granted) => {
      if (import.meta.env.DEV) {
        // eslint-disable-next-line no-console
        console.debug('[sync] persistent storage', granted ? 'granted' : 'not granted');
      }
    }).catch(() => { /* non-fatal */ });
  }

  /**
   * One-time migration: seed the outbox with any entity rows newer than the
   * last acknowledged sync so upgrades never lose already-pending writes.
   */
  async _seedOutbox() {
    try {
      const seeded = await db.settings.get(OUTBOX_SEED_KEY);
      if (seeded?.value) return;
      const now = Date.now();
      for (const name of SYNC_TABLES) {
        const table = db[name];
        if (!table) continue;
        const rows = await table.where('updated_at').above(this.lastSyncAt).toArray();
        for (const row of rows) {
          if (row?.id == null) continue;
          await db.sync_outbox.put({
            key: `${name}:${row.id}`,
            table: name,
            record_id: row.id,
            created_at: now,
            replay_key: this._newReplayKey(name, row.id),
          });
        }
      }
      await this._putSettingInternal({ key: OUTBOX_SEED_KEY, value: true });
    } catch { /* non-fatal: worst case the next hook write re-enqueues */ }
  }

  _setupPeriodicSync() {
    this.timer = setInterval(async () => {
      // Battery-aware periodic sync:
      // - When charging or on AC power: sync normally
      // - When on battery: only sync if battery level > 20% to preserve user's battery
      // - When app is in foreground: sync regardless (user is actively using it)
      const appVisible = document.visibilityState === 'visible';
      const canAffordSync = appVisible || this._isCharging || this._batteryLevel > 0.2;
      
      if (canAffordSync) {
        this._runScheduled('periodic');
      } else if (import.meta.env.DEV) {
        // eslint-disable-next-line no-console
        console.debug('[sync] skipping periodic sync (battery conservation):', Math.round(this._batteryLevel * 100) + '%');
      }
    }, 5 * 60 * 1000);
  }

  _setupOnlineListeners() {
    const onOnline = () => {
      this.online = true;
      // Connectivity returned: bypass the backoff window for one immediate
      // attempt, but do not reset the attempt count until that sync succeeds.
      this._clearRetryTimer();
      this.sync({ reason: 'online' });
    };
    const onOffline = () => {
      this.online = false;
      const hadRetry = Boolean(this._retryTimer) || this._nextRetryAt > 0;
      this._clearRetryTimer();
      this.status = 'offline';
      this._notify();
      if (hadRetry) {
        this._recordTelemetry({
          outcome: 'paused_offline',
          startedAt: Date.now(),
          finishedAt: Date.now(),
          queueDepth: this.pendingCount,
          retryAttempt: this._retryAttempt,
          failureReason: 'network',
        });
      }
    };
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    this.unsubscribers.push(() => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    });

    // Professional touch: when the tab/app returns to the foreground (e.g. the
    // user switched away and back, or the PWA was backgrounded), kick a sync
    // immediately if there is anything pending. Combined with the `online`
    // event and the periodic timer, this means sync "just happens" on
    // reconnect or resume — no tap, no sign-in required.
    const onVisible = () => {
      if (document.visibilityState === 'visible' && this.pendingCount > 0) {
        this._runScheduled('visibility');
      }
    };
    document.addEventListener('visibilitychange', onVisible);
    this.unsubscribers.push(() => document.removeEventListener('visibilitychange', onVisible));
  }

  async _registerBackgroundSync(tag = 'gebya-sync') {
    // Register a background sync event via the Service Worker
    // This ensures sync happens when connectivity returns, even if the PWA is closed
    if (typeof navigator === 'undefined' || !navigator.serviceWorker?.controller) return false;
    try {
      const registration = await navigator.serviceWorker.ready;
      if ('sync' in registration) {
        await registration.sync.register(tag);
        return true;
      }
    } catch (err) {
      // Sync registration may fail if SW is not active or browser doesn't support it
      if (import.meta.env.DEV) {
        // eslint-disable-next-line no-console
        console.debug('[sync] background sync registration failed:', err);
      }
    }
    return false;
  }

  _setupDexieHooks() {
    SYNC_TABLES.forEach((tableName) => {
      const table = db[tableName];
      if (!table?.hook) return;

      const onCreate = (primKey, obj, trans) => {
        // Ensure sync_version is set on new records
        if (obj.sync_version === undefined || obj.sync_version === null) {
          obj.sync_version = 1;
        }
        this._enqueueOutbox(tableName, primKey);
      };
      const onUpdate = (modifications, primKey, obj, trans) => {
        // Increment sync_version on updates (if not already set by caller)
        if (!modifications.sync_version) {
          const currentVersion = obj.sync_version || 1;
          modifications.sync_version = currentVersion + 1;
        }
        this._enqueueOutbox(tableName, primKey);
      };

      table.hook('creating', onCreate);
      table.hook('updating', onUpdate);

      this.unsubscribers.push(() => {
        table.hook('creating').unsubscribe(onCreate);
        table.hook('updating').unsubscribe(onUpdate);
      });
    });

    KV_TABLES.forEach((tableName) => {
      const table = db[tableName];
      if (!table?.hook) return;
      const onCreate = (primKey, obj, trans) => {
        if (this._suppressLocalWriteHooks) return;
        if (obj.sync_version === undefined || obj.sync_version === null) {
          obj.sync_version = 1;
        }
        this._schedulePush();
      };
      const onUpdate = (modifications, primKey, obj, trans) => {
        if (this._suppressLocalWriteHooks) return;
        if (!modifications.sync_version) {
          const currentVersion = obj.sync_version || 1;
          modifications.sync_version = currentVersion + 1;
        }
        this._schedulePush();
      };
      table.hook('creating', onCreate);
      table.hook('updating', onUpdate);
      this.unsubscribers.push(() => {
        table.hook('creating').unsubscribe(onCreate);
        table.hook('updating').unsubscribe(onUpdate);
      });
    });
  }

  /**
   * Record a local write in the durable outbox and schedule a push.
   * Safe to call from synchronous Dexie hooks (fire-and-forget promise).
   * Also registers background sync to ensure data is pushed when connectivity returns.
   */
  async _enqueueOutbox(tableName, recordId) {
    if (this._pulling) return;
    if (recordId == null || !db.sync_outbox) return;
    if (this.status === 'syncing') this._wroteDuringSync = true;
    
    const now = Date.now();
    Promise.resolve(
      db.sync_outbox.put({
        key: `${tableName}:${recordId}`,
        table: tableName,
        record_id: recordId,
        created_at: now,
        // Every local mutation gets its own idempotency key. A retry of the
        // same mutation reuses this key; a new edit replaces the key so an
        // in-flight ack cannot retire the newer edit.
        replay_key: this._newReplayKey(tableName, recordId),
      })
    )
      .then(() => this._refreshPending())
      .catch(() => { /* outbox unavailable — legacy timestamp scan still covers it */ });
    
    this._schedulePush();
    
    // Register background sync for offline-first guarantee
    // This ensures data syncs even if the user closes the app or loses connectivity
    if (this.pendingCount > 0) {
      this._registerBackgroundSync('gebya-sync');
    }
  }

  /** Recount pending from the authoritative source (the outbox itself). */
  async _refreshPending() {
    try {
      const count = await db.sync_outbox.count();
      // Enforce max queue size
      if (count > MAX_OUTBOX_SIZE) {
        console.warn(`[sync] outbox exceeded max size: ${count} > ${MAX_OUTBOX_SIZE}. Consider full sync.`);
        // Could implement FIFO eviction here, but for now just warn
      }
      this.pendingCount = count;
      this._notify();
    } catch { /* ignore */ }
  }

  /** Debounce a near-term sync burst into one network round-trip. */
  _schedulePush() {
    if (this._pulling) return;
    if (this._pushDebounce) clearTimeout(this._pushDebounce);
    this._pushDebounce = setTimeout(() => {
      this._pushDebounce = null;
      this._runScheduled('push');
    }, PUSH_DEBOUNCE_MS);
  }

  async _countPending() {
    // The outbox is the single source of truth for unacknowledged writes.
    try {
      const count = await db.sync_outbox.count();
      if (count > MAX_OUTBOX_SIZE) {
        console.warn(`[sync] outbox size ${count} exceeds max ${MAX_OUTBOX_SIZE}`);
      }
      this.pendingCount = count;
    } catch {
      this.pendingCount = 0;
    }
  }

  async sync({ reason = 'manual' } = {}) {
    if (!isSessionActive()) {
      this.status = 'unauthenticated';
      this._notify();
      return;
    }
    // NOTE: intentionally do NOT gate on `this.online` here. `navigator.onLine`
    // is unreliable inside installed PWA / standalone webviews and can stay
    // `false` even when the network is fine, which previously made sync()
    // silently no-op forever (endless "Pending sync"). We always attempt and
    // let the fetch fail loudly so the real error is surfaced.
    if (this.status === 'syncing') return;

    const startedAt = Date.now();
    const attemptAtStart = this._retryAttempt;
    this._clearRetryTimer();
    this.status = 'syncing';
    this.error = null;
    this._notify();

    try {
      // Push pending local mutations first, then pull. Running both
      // concurrently allowed a pull to overwrite a local edit that was still
      // queued in the outbox. Any push conflict is resolved (and re-pushed)
      // before the pull applies the remaining server rows.
      await this._pushAll();
      await this._pullAll();
      // Update lastSyncAt BEFORE recounting pending, otherwise the recount
      // uses the stale timestamp and the queue never appears to drain.
      this.lastSyncAt = Date.now();
      await this._putSettingInternal({ key: LAST_SYNC_AT_KEY, value: this.lastSyncAt });
      await this._putSettingInternal({ key: TABLE_LAST_SYNC_KEY, value: this.tableLastSync });
      await this._countPending();
      this.status = 'idle';
      await this._finishSyncSuccess(startedAt, attemptAtStart);
      // If records were written while this cycle was pushing, their debounced
      // sync was swallowed by the 'syncing' guard — schedule another now so
      // they never sit behind the next periodic tick.
      if (this._wroteDuringSync) {
        this._wroteDuringSync = false;
        this._schedulePush();
      }
      // Silent background follow-through for integration queues (fire-and-
      // forget; dynamic import avoids a static import cycle with syncQueue).
      if (typeof window !== 'undefined') {
        import('./syncQueue')
          .then((m) => m.drainTelegramSyncQueue({ limit: 3 }).catch(() => {}))
          .catch(() => {});
      }
    } catch (err) {
      await this._handleSyncFailure(err, startedAt, attemptAtStart, reason);
    }
    this._notify();
  }

  /**
   * Force a full sync from the beginning of time. Used when a user joins a
   * new business so they download the entire shop history immediately.
   */
  async fullSync() {
    if (!isSessionActive()) {
      this.status = 'unauthenticated';
      this._notify();
      return;
    }
    if (this.status === 'syncing') return;

    const previousLastSync = this.lastSyncAt;
    const previousTableLastSync = { ...this.tableLastSync };
    const startedAt = Date.now();
    const attemptAtStart = this._retryAttempt;
    this._clearRetryTimer();

    this.lastSyncAt = 0;
    this.tableLastSync = {};
    this.status = 'syncing';
    this.error = null;
    this._notify();

    try {
      // Push pending local mutations first, then pull. Running both
      // concurrently allowed a pull to overwrite a local edit that was still
      // queued in the outbox. Any push conflict is resolved (and re-pushed)
      // before the pull applies the remaining server rows.
      await this._pushAll();
      await this._pullAll();
      this.lastSyncAt = Date.now();
      await this._putSettingInternal({ key: LAST_SYNC_AT_KEY, value: this.lastSyncAt });
      await this._putSettingInternal({ key: TABLE_LAST_SYNC_KEY, value: this.tableLastSync });
      await this._countPending();
      this.status = 'idle';
      await this._finishSyncSuccess(startedAt, attemptAtStart);
      if (this._wroteDuringSync) {
        this._wroteDuringSync = false;
        this._schedulePush();
      }
    } catch (err) {
      this.lastSyncAt = previousLastSync;
      this.tableLastSync = previousTableLastSync;
      await this._handleSyncFailure(err, startedAt, attemptAtStart, 'full');
    }
    this._notify();
  }

  async _pushAll(depth = 0) {
    const payload = { device_id: this.deviceId, tables: {} };
    // For each pushed row we remember the outbox key and the replay key we
    // sent, so the ack can retire only that exact mutation. A newer local edit
    // written while the request was in flight has a different key and stays
    // queued.
    const sentByTable = Object.create(null);

    const entries = db.sync_outbox ? await db.sync_outbox.toArray() : [];
    const byTable = {};
    for (const entry of entries) {
      if (!byTable[entry.table]) byTable[entry.table] = [];
      byTable[entry.table].push(entry);
    }

    for (const name of SYNC_TABLES) {
      const tableEntries = byTable[name];
      if (!tableEntries?.length) continue;

      // Cap the per-table payload at the server's hard limit. Remaining
      // entries stay queued for the next cycle.
      const cappedEntries = tableEntries.slice(0, MAX_PUSH_ROWS_PER_TABLE);
      const ids = cappedEntries.map((e) => e.record_id);
      const loaded = (await db[name].bulkGet(ids)) || [];

      const rows = [];
      const sent = [];
      for (let i = 0; i < cappedEntries.length; i++) {
        const entry = cappedEntries[i];
        const row = loaded[i];
        if (!row) continue;

        // Legacy outbox entries have no replay key yet. Mint and persist one
        // before sending so a retry of this same mutation stays idempotent.
        let replayKey = entry.replay_key;
        if (!replayKey) {
          replayKey = this._newReplayKey(name, entry.record_id);
          try {
            await db.sync_outbox.put({ ...entry, replay_key: replayKey });
          } catch { /* fall back to in-memory key for this attempt */ }
        }

        // Rows pulled from another device carry their origin here. Re-key them
        // to that origin so edits (e.g. an owner's settlement review) update
        // the same server row instead of spawning a duplicate.
        const wireRow = (row.remote_local_id != null && row.device_id)
          ? { ...row, id: row.remote_local_id, device_id: row.device_id }
          : { ...row };
        wireRow.replay_key = replayKey;
        rows.push(wireRow);
        sent.push({ key: entry.key, replay_key: replayKey });
      }

      if (rows.length) {
        payload.tables[name] = rows;
        sentByTable[name] = sent;
      }
    }

    for (const name of KV_TABLES) {
      const all = await db[name].toArray();
      const changed = all.filter((r) => (r.updated_at || r.created_at || 0) > this.lastSyncAt);
      if (changed.length) payload.tables[name] = changed;
    }

    const hasData = Object.values(payload.tables).some((arr) => arr.length > 0);
    if (!hasData) return;

    const headers = {
      'Content-Type': 'application/json',
    };
    if (this.businessId) headers['x-business-id'] = String(this.businessId);

    const res = await fetchWithRetryAndAuthRefresh(`${SYNC_API_BASE}/sync/push`, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
    }, {
      onAuthExpired: _refreshAuth,
    });

    if (!res.ok) {
      let friendly = `Push failed: ${res.status}`;
      try {
        const errBody = await readJsonResponse(res, 'Push').catch(() => ({}));
        if (res.status === 403 && errBody.missing_permission) {
          const permLabel = {
            can_add_records: 'record sales & expenses',
            can_delete_records: 'delete records',
            can_edit_settings: 'edit shop settings',
            can_view_reports: 'view reports',
          }[errBody.missing_permission] || errBody.missing_permission;
          friendly = `You don't have permission to ${permLabel}. Ask your shop owner to enable it in Team settings.`;
        } else if (errBody.error) {
          friendly = errBody.error;
        }
      } catch { /* ignore */ }
      const pushErr = new Error(friendly);
      pushErr.status = res.status;
      throw pushErr;
    }

    const response = await readJsonResponse(res, 'Push');

    // Server acknowledged — retire only the outbox entries the server
    // confirmed it applied or reported as conflicts. A row the server
    // truncated stays queued. A conflict is considered handled because the
    // conflict resolver below records an audit snapshot and re-prepares the
    // local version; keeping it would just retry forever.
    const ackCandidates = [];
    const results = response?.results;
    const truncatedTables = [];
    for (const name of Object.keys(sentByTable)) {
      const sent = sentByTable[name];
      const result = results?.[name];
      // Explicit truncation signal from current servers. Older servers omit
      // it, so fall back to comparing applied + conflicts against sent.
      const explicitTruncated = typeof result?.truncated === 'number'
        ? result.truncated
        : (typeof result?.truncated === 'boolean' ? (result.truncated ? 1 : 0) : null);
      const applied = typeof result?.count === 'number' ? result.count : null;
      const conflictCount = typeof result?.conflicts === 'number' ? result.conflicts : 0;
      if (explicitTruncated !== null) {
        if (explicitTruncated > 0) {
          truncatedTables.push({ table: name, sent: sent.length, applied: applied ?? 0 });
          continue;
        }
      } else if (applied !== null && (applied + conflictCount) < sent.length) {
        // Legacy server: count excludes conflicts; only a real gap means rows
        // were dropped by the cap.
        truncatedTables.push({ table: name, sent: sent.length, applied: applied + conflictCount });
        continue;
      }
      ackCandidates.push(...sent);
    }

    let ackKeys = ackCandidates.map((e) => e.key);
    if (ackKeys.length && db.sync_outbox) {
      try {
        // Condition the ack on the outbox still holding the same replay key.
        // bulkGet returns one entry per requested key (undefined if gone).
        const fresh = await db.sync_outbox.bulkGet(ackKeys);
        if (Array.isArray(fresh) && fresh.some((row) => row != null)) {
          ackKeys = ackCandidates
            .filter((sent, i) => {
              const current = fresh[i];
              if (!current) return true;
              return !sent.replay_key || current.replay_key === sent.replay_key;
            })
            .map((e) => e.key);
        }
      } catch { /* fall back to unconditional ack of this exact send */ }
      if (ackKeys.length) {
        try { await db.sync_outbox.bulkDelete(ackKeys); } catch { /* recount heals */ }
      }
    }

    if (truncatedTables.length > 0) {
      try {
        useSyncStore.getState().setConflictWarning('sync_pending_retry');
        useSyncStore.getState().setConflictDetails([]);
      } catch { /* store unavailable */ }
    }

    // Track business_id from server if returned
    if (response.business_id) {
      this.businessId = response.business_id;
      await this._putSettingInternal({ key: BUSINESS_ID_KEY, value: response.business_id });
    }

    // Handle conflicts: re-pull and re-merge conflicting records
    if (response.conflicts && response.conflicts.length > 0) {
      this._warnConflict('sync_conflict_local_kept');
      try { useSyncStore.getState().setLastConflicts(response.conflicts); } catch { /* ignore */ }
      await this._resolveConflicts(response.conflicts, depth);
      try { useSyncStore.getState().setLastConflicts([]); } catch { /* ignore */ }
    }
  }

  async _resolveConflicts(conflicts, depth = 0) {
    // Batched resolution: ONE pull covers every conflicting record. Policy for
    // a push conflict: the local pending version wins (last-write-wins with
    // the local mutation treated as newest), but the server snapshot that is
    // about to be superseded is durably recorded in sync_conflicts first so no
    // edit is silently discarded.
    const resolveConflicts = []; // field-level diffs surfaced to the user
    if (!Array.isArray(conflicts) || conflicts.length === 0) return;

    const locals = new Map();
    let minUpdatedAt = Infinity;
    for (const conflict of conflicts) {
      const tableName = conflict.table;
      const localId = conflict.localId;
      const table = db[tableName];
      if (!table) continue;
      let localRecord = null;

      // Match the origin (device, local id) before falling back to local PK.
      // The latter can collide with an unrelated row created on this phone.
      if (conflict.deviceId && table.where) {
        try {
          localRecord = await table.where('remote_local_id').equals(localId)
            .and((r) => r.device_id === conflict.deviceId)
            .first();
        } catch { /* fall through */ }
      }
      if (!localRecord && (!conflict.deviceId || conflict.deviceId === this.deviceId)) {
        localRecord = await table.get(localId);
      }
      if (!localRecord || localRecord.id == null) continue;
      locals.set(`${tableName}:${conflict.deviceId || 'self'}:${localId}`, { localRecord, table: tableName, localId, deviceId: conflict.deviceId || this.deviceId });
      minUpdatedAt = Math.min(minUpdatedAt, localRecord.updated_at || 0);
    }
    if (locals.size === 0) return;

    // Single server pull covering every conflicted row.
    const resolveHeaders = {};
    if (this.businessId) resolveHeaders['x-business-id'] = String(this.businessId);
    let serverTables = {};
    try {
      const serverRes = await fetchWithRetryAndAuthRefresh(
        `${SYNC_API_BASE}/sync/pull?since=${Math.max(0, minUpdatedAt - 1)}&limit=1000`,
        { headers: resolveHeaders },
        { onAuthExpired: _refreshAuth }
      );
      if (serverRes.ok) ({ tables: serverTables = {} } = await readJsonResponse(serverRes, 'Pull'));
    } catch { /* offline — keep local version and retry on next cycle */ }

    // Index server rows by origin (deviceId, localId); keep a localId-only
    // fallback for older servers that don't include device provenance.
    const serverIndex = {};
    const serverFallback = {};
    for (const [tableName, rows] of Object.entries(serverTables || {})) {
      serverIndex[tableName] = new Map();
      serverFallback[tableName] = new Map();
      for (const row of rows || []) {
        const rowLocalId = row.localId != null ? row.localId : row.id;
        if (row.deviceId) serverIndex[tableName].set(`${row.deviceId}:${rowLocalId}`, row);
        serverFallback[tableName].set(rowLocalId, row);
      }
    }

    for (const { localRecord, table: tableName, localId, deviceId } of locals.values()) {
      try {
        const serverRecord = serverIndex[tableName]?.get(`${deviceId}:${localId}`)
          || serverFallback[tableName]?.get(localId);
        if (!serverRecord) continue;

        const mappedServer = normalizePulledRow(tableName, mapPullRow(serverRecord));
        const changedFields = this._diffFields(localRecord, mappedServer);
        if (changedFields.length > 0) {
          resolveConflicts.push({
            table: tableName,
            recordId: localId,
            transactionId: localRecord.transaction_id || null,
            changedFields,
            localVersion: localRecord,
            serverVersion: mappedServer,
            resolution: 'local_won',
          });
          await this._auditConflict({
            table: tableName,
            recordId: localRecord.id,
            originDeviceId: deviceId,
            originLocalId: localId,
            transactionId: localRecord.transaction_id || mappedServer.transaction_id || null,
            changedFields,
            localVersion: localRecord,
            serverVersion: mappedServer,
            resolution: 'local_won',
            policy: 'version_updated_at_lww_pending_local_wins',
          });
        }

        // Keep the pending local values and bump local version so the next
        // push applies them over the server version. The version we saw is
        // recorded above before the overwrite.
        const merged = { ...localRecord };
        merged.sync_version = Math.max(
          localRecord.sync_version || 1,
          (serverRecord.syncVersion || 1) + 1
        );
        merged.updated_at = Date.now();
        await db[tableName].put(merged);
      } catch (err) {
        if (import.meta.env.DEV) console.error('[sync] conflict resolution failed:', err);
      }
    }

    // Re-push the merged records, with a bounded number of rounds. If the
    // server keeps conflicting, the queued mutation stays in the outbox and
    // will retry on the next sync cycle.
    if (depth + 1 < MAX_CONFLICT_RESOLUTION_ROUNDS) {
      await this._pushAll(depth + 1);
    }

    if (resolveConflicts.length > 0) {
      this._warnConflict('sync_conflict_local_kept', resolveConflicts);
    }
  }

  async _pullAll() {
    this._pulling = true;
    try {
      const tables = [
        'transactions',
        'customers',
        'customer_transactions',
        'catalog_entries',
        'suppliers',
        'supplier_transactions',
        'staff_members',
        'settlements',
      ];
      const kvTables = ['settings', 'analytics'];
      const allTables = [...tables, ...kvTables];

      let hasMore = true;
      // Start slightly behind the cursor: other devices' `updated_at` values
      // come from their own clocks, so a strict `>` cutoff can permanently
      // skip rows stamped by a skewed device. Re-delivered rows are cheap —
      // the merge below is idempotent and version-aware.
      let cursor = Math.max(0, this.lastSyncAt - PULL_OVERLAP_MS);
      let pulledAny = false;
      let needsPush = false;
      const pullConflicts = [];

      while (hasMore) {
        const pullHeaders = {};
        if (this.businessId) pullHeaders['x-business-id'] = String(this.businessId);

        const res = await fetchWithRetryAndAuthRefresh(
          `${SYNC_API_BASE}/sync/pull?since=${cursor}&limit=200`,
          { headers: pullHeaders },
          {
            onAuthExpired: _refreshAuth,
          }
        );
        if (!res.ok) {
          const pullErr = new Error(`Pull failed: ${res.status}`);
          pullErr.status = res.status;
          throw pullErr;
        }
        const { tables: serverTables, hasMore: pageHasMore, nextCursor, business_id } = await readJsonResponse(res, 'Pull');
        if (!serverTables) break;

        if (business_id) {
          this.businessId = business_id;
          await this._putSettingInternal({ key: BUSINESS_ID_KEY, value: business_id });
        }

        const txScopes = [
          db.transactions,
          db.customers,
          db.customer_transactions,
          db.catalog_entries,
          db.suppliers,
          db.supplier_transactions,
          db.staff_members,
          db.settlements,
          db.settings,
          db.analytics,
        ];
        // Include outbox and conflict audit stores in the transaction so a
        // kept-local decision and its audit record commit atomically with the
        // pull loop's reads.
        if (db.sync_outbox) txScopes.push(db.sync_outbox);
        if (db.sync_conflicts) txScopes.push(db.sync_conflicts);
        await db.transaction(
          'rw',
          ...txScopes,
          async () => {
            for (const [name, rows] of Object.entries(serverTables)) {
              const table = db[name];
              if (!table || !rows?.length) continue;

              const isKeyValueTable = name === 'settings' || name === 'analytics';

              for (const row of rows) {
                const mapped = normalizePulledRow(name, mapPullRow(row));

                if (isKeyValueTable) {
                  const local = await table.get(mapped.key);
                  if (local && (local.updated_at || 0) >= (mapped.updated_at || 0)) continue;
                  await table.put(mapped);
                  continue;
                }

                let local = null;
                if (mapped.transaction_id) {
                  local = await table.where('transaction_id').equals(mapped.transaction_id).first();
                }
                // Match by origin (deviceId, localId) before falling back to local
                // id. This avoids duplicate rows when two devices auto-increment to
                // the same local id.
                if (!local && mapped.remote_local_id != null && mapped.device_id) {
                  local = await table.where('remote_local_id').equals(mapped.remote_local_id)
                    .and((r) => r.device_id === mapped.device_id)
                    .first();
                }
                if (!local) {
                  local = await table.get(mapped.id);
                }

                if (!local) {
                  delete mapped.id;
                  await table.add(mapped);
                } else {
                  // Version + updated_at last-write-wins. A queued local edit
                  // always beats a remote update until this device has had a
                  // chance to push it (push runs before pull, but a write can
                  // still arrive while the pull is in flight).
                  const lUpd = local.updated_at || 0;
                  const rUpd = mapped.updated_at || 0;
                  const lVer = local.sync_version || 0;
                  const rVer = mapped.sync_version || 0;
                  const localNotOlder = lUpd > rUpd || (lUpd === rUpd && lVer >= rVer);
                  const changedFields = this._diffFields(local, mapped);

                  let pending = null;
                  try {
                    pending = await db.sync_outbox.get(`${name}:${local.id}`);
                  } catch { /* outbox unavailable — rely on version order */ }

                  if (pending || localNotOlder) {
                    if (changedFields.length > 0) {
                      const resolution = pending ? 'kept_local_pending' : 'kept_local_newer';
                      await this._auditConflict({
                        table: name,
                        recordId: local.id,
                        originDeviceId: mapped.device_id || mapped.deviceId,
                        originLocalId: mapped.remote_local_id ?? mapped.localId ?? null,
                        transactionId: local.transaction_id || mapped.transaction_id || null,
                        changedFields,
                        localVersion: local,
                        serverVersion: mapped,
                        resolution,
                        policy: 'version_updated_at_lww_local_pending_wins',
                      });
                      pullConflicts.push({
                        table: name,
                        recordId: local.id,
                        transactionId: mapped.transaction_id || local.transaction_id || null,
                        changedFields,
                        localVersion: local,
                        serverVersion: mapped,
                        resolution,
                      });
                    }
                    if (changedFields.length > 0 && !pending && db.sync_outbox) {
                      // Local is newer but was never queued (e.g. seeded data
                      // from an older build). Queue it now so it isn't lost.
                      await db.sync_outbox.put({
                        key: `${name}:${local.id}`,
                        table: name,
                        record_id: local.id,
                        created_at: Date.now(),
                        replay_key: this._newReplayKey(name, local.id),
                      });
                      needsPush = true;
                    }
                    continue;
                  }

                  // Server version is strictly newer and there is no pending
                  // local edit: apply it. If fields actually change, keep a
                  // snapshot of the overwritten local copy for auditability.
                  if (changedFields.length > 0) {
                    await this._auditConflict({
                      table: name,
                      recordId: local.id,
                      originDeviceId: mapped.device_id || mapped.deviceId || null,
                      originLocalId: mapped.remote_local_id ?? mapped.localId ?? null,
                      transactionId: local.transaction_id || mapped.transaction_id || null,
                      changedFields,
                      localVersion: local,
                      serverVersion: mapped,
                      resolution: 'server_won',
                      policy: 'version_updated_at_lww',
                    });
                  }
                  await table.put({ ...mapped, id: local.id });
                }
              }

              if (rows.length > 0) {
                const maxUpdatedAt = Math.max(...rows.map((r) => r.updatedAt || r.createdAt || 0));
                this.tableLastSync[name] = Math.max(this.tableLastSync[name] || 0, maxUpdatedAt);
                pulledAny = true;
              }
            }
          }
        );

        hasMore = !!pageHasMore;
        if (hasMore && nextCursor) {
          cursor = nextCursor;
        } else {
          hasMore = false;
        }

        if (!pulledAny && !hasMore) break;
      }

      if (needsPush) this._wroteDuringSync = true;
      if (pullConflicts.length > 0) {
        this._warnConflict('sync_conflict_pull_kept', pullConflicts);
      }
    } finally {
      this._pulling = false;
    }
  }

  destroy() {
    this.unsubscribers.forEach((fn) => fn());
    this.unsubscribers = [];
    if (this._pushDebounce) {
      clearTimeout(this._pushDebounce);
      this._pushDebounce = null;
    }
    this._clearRetryTimer();
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }
}

export async function initSyncEngine(onAuthRequired) {
  if (syncEngineInstance) return syncEngineInstance;
  syncEngineInstance = new SyncEngine();
  if (onAuthRequired) syncEngineInstance.onAuthRequired(onAuthRequired);
  await syncEngineInstance.init();
  return syncEngineInstance;
}

export function getSyncEngine() {
  return syncEngineInstance;
}

export function destroySyncEngine() {
  syncEngineInstance?.destroy();
  syncEngineInstance = null;
}

/**
 * Trigger a full sync from the beginning of time. Call this after a user
 * joins a new business so their phone downloads the entire shop history.
 */
export async function forceFullSync() {
  if (!syncEngineInstance) return false;
  await syncEngineInstance.fullSync();
  return true;
}

/**
 * Listen for SW sync trigger messages and execute sync
 * This enables background sync to work when the SW receives sync events
 * even if the page is not active
 */
export function initSwSyncListener() {
  if (typeof window === 'undefined' || !window.addEventListener) return;
  
  const handleMessage = (event) => {
    if (event.data?.type === 'gebya-sync-trigger') {
      if (syncEngineInstance && syncEngineInstance.status !== 'syncing') {
        syncEngineInstance._runScheduled('sw');
      }
    }
  };
  
  window.addEventListener('message', handleMessage);
  
  // Return cleanup function
  return () => window.removeEventListener('message', handleMessage);
}
