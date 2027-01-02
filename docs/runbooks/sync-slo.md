# Sync Retry, Telemetry, and SLOs

Gebya is offline-first: writes land in the local IndexedDB outbox immediately and sync in the background. This runbook defines the retry behaviour support and engineering should expect.

## Retry policy

| Layer | Behaviour |
| --- | --- |
| Request retries (`fetchWithRetryAndAuthRefresh`) | Up to 3 retries per request for network failures, `408`, `425`, `429`, and `5xx`, with equal-jitter exponential backoff (base 1s, cap 30s, delay in `[cap/2, cap]`). `Retry-After` is honoured up to the cap. |
| Non-retryable responses | `400`, `401` after one cookie refresh attempt, `403`, `404`, `409`, `422`, and other non-transient `4xx` responses are returned immediately and never retried blindly. |
| Sync-cycle scheduler | After a retryable sync failure, retry up to 5 times with equal-jitter exponential backoff (base 1s, cap 5 min). Attempts reset only after a successful sync. |
| Offline pause | An `offline` event cancels the pending retry timer and pauses scheduling. An `online` event attempts immediately without waiting for the backoff window; the attempt count resets only when that sync succeeds. |
| Exhaustion | After 5 scheduled retries the scheduler stops creating timers. The next explicit trigger (new write, manual Retry now, foreground/periodic sync, or reconnect) can try again; failures still surface as the localized sync error. |

## Pilot SLO targets

These are expectations for a healthy connection, not hard guarantees:

- **Queue drain:** after connectivity returns or a mutation is saved online, a queued change should sync within 60 seconds at p95 for queues under 500 rows.
- **Sync latency:** a normal incremental sync (push + pull) should finish under 5 seconds at p95 and under 15 seconds at p99.
- **Failure detection:** a failed background sync should become visible in the sync status sheet within one debounce window (500 ms) plus the request timeout.
- **Data safety:** pending rows stay in `sync_outbox` and are never deleted until the server acknowledges them (or reports a conflict that has been audited and resolved). Retrying uses the persisted replay key so duplicate ledger entries are prevented.
- **Retry load:** a down API should receive at most one sync-cycle attempt per backoff window, capped at 5 automatic retries per failure episode, with no automatic retry for non-retryable `4xx` responses.

## Telemetry: where to look

Each sync cycle records a structured, PII-free event:

```json
{
  "ts": 1760000000000,
  "outcome": "error",
  "latency_ms": 1240,
  "queue_depth": 3,
  "retry_attempt": 0,
  "retry_scheduled_ms": 750,
  "retry_exhausted": false,
  "failure_reason": "network"
}
```

`failure_reason` is a stable category (`network`, `timeout`, `invalid_response`, `server_error`, `rate_limited`, `client_error`, `auth`, `permission`, `http_error`, `unknown`) and never raw backend text. No record ids, customer names, phone numbers, amounts, tokens, or URLs are recorded.

Where to see it:

- **Merchant sync sheet** (Settings → sync status / diagnostic sheet): pending records, last sync time, last sync duration, retry attempts, next retry countdown, and a localized error message.
- **Browser console:** `[sync:telemetry]` one-line JSON per sync outcome (useful during support sessions and in browser logs).
- **IndexedDB:** `settings` table, key `gebya_sync_telemetry_v1` — a rolling aggregate plus the last 50 events. Only counts, durations, timestamps, outcomes, and reason categories are stored.
- **Server logs:** API request logs use the `[api]` prefix with `requestId`, path, status, and duration. Use the request id shown in an error response to correlate a failed sync with the API project logs in Vercel.
- **Frontend Sentry, when configured and consented:** exception reporting remains opt-in and `sendDefaultPii: false`. Telemetry above is local/browser-log visibility; it is not an analytics export.

## Support checks

1. Open the sync sheet and note status, pending records, retry attempt, next retry, and last sync duration.
2. If status is `offline`, confirm the device has connectivity; the timer resumes on the `online` event.
3. If status is `error` with a permission message, the request was not retried; ask the shop owner to grant the permission in Team settings.
4. If retries are exhausted, use **Retry now** after the API recovers; pending rows remain safe on the phone.
5. Inspect `gebya_sync_telemetry_v1` or the `[sync:telemetry]` console line only for numeric/category fields; never ask for tokens, OTPs, or full customer records.
