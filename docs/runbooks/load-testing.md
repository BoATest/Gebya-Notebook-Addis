# Load Testing Runbook

## What it covers

`scripts/load-test.mjs` drives the four pilot-critical API paths without extra dependencies:

| Scenario | Request | Notes |
| --- | --- | --- |
| `login` | `POST /api/auth/login` | Uses `LOGIN_PHONE` + `LOGIN_PASSWORD`. Prefer a dedicated test account; never log the password. |
| `sync` | `GET /api/sync/pull?since=0&limit=200` | Requires `can_view_reports` (owner/staff token). |
| `sale` | `POST /api/sync/push` with one `transactions` row | Creates real test rows and a device record for `DEVICE_ID`. |
| `payment` | `POST /api/sync/push` with one `customer_transactions` payment row | Requires an existing `CUSTOMER_ID` in the test business. |

Each stage targets `PEAK_RPS × multiplier` for `STAGE_SECONDS`, with default multipliers `1,3,5`. The report records p50/p95/p99/max latency, achieved RPS, status counts, error rate, and per-scenario breakdown. A request counts as an error for any non-2xx or timeout.

## Safety rules

- Run only against staging or a local mock. Do not point this at production without written approval and a maintenance/notification plan.
- Sync pushes write real rows. Use a dedicated test business/device; after the run, delete rows by `device_id` (`loadtest-*`) and the linked device record.
- Do not run with `SIMULATE_DISTINCT_IPS=1` against production; it exists for local/staging rate-limit testing only.
- Login traffic is subject to `AUTH_RATE_LIMIT_MAX` (default 60 per 15 min per IP). For staging login load, either raise that env var in staging or use distinct simulated IPs as above; production caps must not be raised just to make a test pass.

## Run locally

```bash
# Terminal 1: mock API (validates the harness only, not real performance)
node scripts/load-test-mock-server.mjs

# Terminal 2
API_BASE_URL=http://127.0.0.1:4100/api \
AUTH_TOKEN=mock LOGIN_PHONE=+251911111111 LOGIN_PASSWORD=mock-pass \
PEAK_RPS=10 STAGES=1,2,3 STAGE_SECONDS=2 SIMULATE_DISTINCT_IPS=1 \
OUTPUT=/tmp/load-test-mock-results.json \
node scripts/load-test.mjs
```

## Run against staging

```bash
API_BASE_URL="https://<staging-api>/api" \
AUTH_TOKEN="<owner/staff test token>" \
LOGIN_PHONE="+2519..." LOGIN_PASSWORD="<test account password>" \
BUSINESS_ID="<test business id>" CUSTOMER_ID="<test customer id>" \
PEAK_RPS=20 STAGES=1,3,5 STAGE_SECONDS=60 \
node scripts/load-test.mjs
```

`PEAK_RPS=20` is a placeholder until pilot traffic gives a real peak; set it from expected concurrent shops × devices × sync/poll traffic. The login weight defaults to 10% of requests, sync 35%, sales 30%, payments 25% (`SCENARIO_WEIGHTS` overrides). To test only sync/sales/payments without burning the login cap, pass `SCENARIO_WEIGHTS=0,0.4,0.3,0.3`.

## Interpreting results and first fix

1. Read error rates before latency. Any 429 means a limit was hit; identify whether the request is a probe, sync, or auth path and whether the IP is shared.
2. Compare p95/p99 across stages. If errors appear only at 3×/5× while p95 stays flat, the limit or a connection pool is the first bottleneck; if p95 climbs before errors, find the slow query/route via `requestId` and `[api]` duration logs.
3. Record the baseline and the fix in `plans/load-test-baseline.md` (or a dated follow-up), including commit, environment, stage numbers, and the next bottleneck.
4. Re-run the same command after the fix; do not change multiple variables at once.

## Current known first bottleneck (fixed)

The original global Express limiter was 200 requests/15 min per IP and also counted `/api/healthz`; sync separately allowed only 60 requests/5 min per IP. With permission polling every 30s and several devices behind one shop NAT, normal traffic could exhaust the global cap. The limiter was split into probe-exempt global (1200/15min), sync (600/5min), and auth (60/15min) classes with env overrides. See `plans/load-test-baseline.md` for the verification numbers.
