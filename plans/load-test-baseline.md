# Load-Test Baseline and First Bottleneck

Date: 2027-01-02
Harness: `scripts/load-test.mjs` (dependency-free; see `docs/runbooks/load-testing.md`)
Status: harness verified locally and first bottleneck fixed in code; the DB-backed staging run is still pending test credentials.

## 1. First real bottleneck found and fixed

While preparing the load test, the existing rate limits were identified as the first cap the pilot traffic would hit:

| Limiter (before) | Limit | Problem |
| --- | --- | --- |
| Global, all routes including `/api/healthz` and `/api/readyz` | 200 requests / 15 min per IP | A shop with 3 open devices polling permissions every 30s uses ~90 requests/15min before sync or sales; uptime probes share the same cap from the probe source. |
| Sync push/pull | 60 requests / 5 min per IP | Multi-device shops behind one NAT can exhaust this during retries or a large offline flush. |

Fix in this slice:

| Limiter (after) | Default | Scope / notes |
| --- | --- | --- |
| Global | `API_RATE_LIMIT_MAX` = 1200 / 15 min | All API routes; `/healthz` and `/readyz` (with or without `/api`) are skipped. |
| Sync | `SYNC_RATE_LIMIT_MAX` = 600 / 5 min | `/api/sync/push` and `/pull`. |
| Auth | `AUTH_RATE_LIMIT_MAX` = 60 / 15 min | `/api/auth/otp`, `/api/auth/login` and unprefixed equivalents. Per-phone OTP and password lockout remain inside the routes. |

All three are env-overridable without a rebuild. The load-test harness is also part of this change.

## 2. Verification run on the local API (no database)

Command environment: bundled source via `tsx ./dev-listen.mjs`, dummy local-only `JWT_SECRET` and `JOIN_CODE_SIGNING_KEY`, `DATABASE_URL` unset, Node 22.20.0. These checks confirm the limiter behavior only; they do not exercise Postgres queries.

| Check | Requests | Result |
| --- | --- | --- |
| `GET /api/healthz` from one IP | 260 | 260 × 200 (0 × 429) — probes no longer consume the global budget |
| `POST /api/auth/login` with invalid body, same IP | 70 | 60 × 400 (passed limiter to validation), 10 × 429 (auth cap enforced) |
| `GET /api/nonexistent`, same IP | 1300 | 1200 × 404, 100 × 429 (global cap enforced) |
| `GET /api/readyz` with no DB | 1 | 503 `{"status":"not_ready","db":"unavailable","request_id":…}` as designed |

Before the fix, the first check would have admitted 200 and returned 429 for the remaining 60 because the global limiter was mounted on health probes.

## 3. Harness validation against the local mock

The mock (`scripts/load-test-mock-server.mjs`) adds a fixed 20ms delay and returns 200 for valid request shapes. It validates scheduling, scenario payloads, percentile math, and the JSON report; it is not a performance baseline for the real API.

| Stage | Target RPS | Achieved RPS | Requests | Errors | p50 | p95 | p99 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1× | 10 | 9.9 | 20 | 0 | 22.8 ms | 23.2 ms | 56.1 ms |
| 2× | 20 | 19.8 | 41 | 0 | 21.8 ms | 22.3 ms | 27.1 ms |
| 3× | 30 | 29.7 | 60 | 0 | 22.0 ms | 23.2 ms | 30.0 ms |

All four scenarios (login, sync, sale, payment) returned 200 in every stage. Run with `STAGE_SECONDS=2` and `SIMULATE_DISTINCT_IPS=1`; output was written to `/tmp/load-test-mock-results.json` (not committed).

## 4. Pending: real DB-backed staging run

Not yet performed. It requires a staging API/database and a dedicated test business, owner/staff token, login test account, and customer ID, none of which are available in this workspace (`DATABASE_URL` unset; no staging credentials). The command is ready in `docs/runbooks/load-testing.md`.

Run plan:

1. Set `PEAK_RPS` from a real estimate (starting placeholder: 20 RPS across the four scenarios, 60s per stage, stages 1×/3×/5×).
2. Run against staging with a dedicated test device and cleanup rows by `device_id` afterwards.
3. Record achieved RPS, p50/p95/p99, errors, statuses, and the first bottleneck here.
4. Re-run after any fix; find the next bottleneck (likely candidates: sync pull fan-out of 10 parallel table queries, push transaction writes/audit inserts, or pool size on serverless).

## 5. Cleanup after a staging run

Delete test rows in this order (respecting foreign keys) for the dedicated test device/business:

```sql
DELETE FROM audit_log WHERE actor_device_id = 'loadtest-<run>';
DELETE FROM transactions WHERE device_id = 'loadtest-<run>';
DELETE FROM customer_transactions WHERE device_id = 'loadtest-<run>';
DELETE FROM devices WHERE device_id = 'loadtest-<run>';
```

Adjust table/schema names if staging differs; back up staging first, or use a disposable staging branch.
