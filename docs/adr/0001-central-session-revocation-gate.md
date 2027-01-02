# ADR 0001: Central session revocation gate

- Status: Accepted
- Date: 2026-01
- Owners: API/security

## Context

Logout stores the JWT `jti` in `revoked_tokens`, but route handlers previously verified only the signature and expiry through `verifyJwt`. A copied bearer token or cookie kept working after logout, staff deactivation, or device revocation until natural expiry. Adding a revocation check separately to every route would be easy to forget as new routes are added.

## Decision

Mount one middleware, `requireActiveSession`, in `artifacts/api-server/src/main.ts` before the API router and `/api` router. For every request:

1. If the path is a public auth, pay, Telegram webhook, or health path, continue without a DB check.
2. Read the session cookie (`__Host-gebya_token` in production, `gebya_token` in development; legacy `gebya_token` accepted during migration) or a bearer token for non-browser clients. If missing, invalid, expired, or without a `jti`, let the route's own auth return 401. See ADR 0004.
3. Validate the token with `JWT_SECRET`, then query `revoked_tokens` for its `jti`.
4. If revoked, return 401 `{ code: "SESSION_REVOKED", request_id }`.
5. If the revocation store cannot be queried, return 503 `{ code: "SESSION_CHECK_UNAVAILABLE", request_id }` (fail closed) and log a structured error.

Tokens older than the `jti` rollout have no `jti` and pass through to route-level auth; they expire naturally.

## Consequences

- Positive: one place closes revocation bypasses for all current and future protected routes, including bearer and cookie auth.
- Cost: one indexed lookup per authenticated request. If load tests show this bottleneck, add a short-lived revocation cache rather than per-route checks.
- Availability: database outage now makes authenticated routes return 503 instead of potentially serving revoked sessions. Public health/pay/auth recovery paths remain reachable.
- Route tests that import routers directly do not exercise this gate; full-stack/staging tests should.
- Logout and refresh remain public so a user with an expired/revoked session can recover.

## Alternatives considered

- Per-route checks: rejected as duplicative and easy to bypass.
- Stateful server sessions only: larger migration and not needed for pilot.
- Cache-only revocation without DB fallback: rejected because a cold instance could accept a revoked token.
