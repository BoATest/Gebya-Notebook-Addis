# ADR 0004: Cookie-only web sessions

- Status: Accepted
- Date: 2027-01-02
- Owners: API, frontend, security

## Context

The web client used to receive a signed JWT in auth response bodies and persist it in IndexedDB for bearer requests. Any script injected into the app could read that token and replay it elsewhere until expiry or revocation. The API already set a cookie on some auth flows, but browser requests still carried a bearer header, so the cookie was not the actual web session boundary. A same-origin HTTP-only cookie removes the JWT from JavaScript-visible storage and request headers.

The frontend and API deploy as separate Vercel projects. A browser fetch from the frontend to the API host is cross-site, so a `SameSite=Lax` cookie would not be sent. Production web therefore needs a same-origin `/api` path proxied to the API project.

## Decision

- Browser sessions use one httpOnly cookie: `__Host-gebya_token` when `NODE_ENV=production`, otherwise `gebya_token`.
- Cookie attributes are `HttpOnly`, `Path=/`, `SameSite=Lax`, and `Secure` in production. `Max-Age` is derived from the JWT expiry when decodable.
- `/api/auth/verify`, `/api/auth/login`, `/api/auth/google-admin`, `/api/auth/refresh`, and `/api/auth/me` set or rotate the cookie. They do not return `token`, `refreshed_token`, `device_token`, or `auth_token` fields.
- Web clients call the API with `credentials: "include"` and never attach an `Authorization` header. A 401 triggers one bounded `/api/auth/refresh` retry; a failed refresh clears local session state.
- Logout verifies the token, revokes its `jti`, and clears the current and legacy cookies.
- The frontend Vercel project rewrites `/api/(.*)` to the API project. Web builds use the relative `/api` base by default; empty `VITE_API_BASE`/`VITE_SYNC_API_URL` values count as unset. Absolute API URLs are a local-dev option only.
- During migration, the API accepts the legacy unprefixed `gebya_token` cookie on both hosts and clears it when setting the production `__Host-` cookie.
- `Authorization: Bearer` remains supported for non-browser API clients, automated tests, and cron routes that use their own secrets. It is not the web session mechanism.

## Consequences

- Positive: no JWT is readable from IndexedDB, localStorage, sessionStorage, or response bodies; cookie theft surface from XSS is limited to actions the browser can perform while the session is live, and logout/revocation still centrally invalidates the `jti`.
- Positive: `SameSite=Lax` stays strict because the browser sees the API as first-party; no `SameSite=None` third-party-cookie exception is needed.
- Cost: the frontend project must proxy `/api/*` and the two projects must remain on the same origin from the browser's perspective. Calling the API project's absolute URL directly from web code will not carry the production cookie.
- Migration: existing browsers are logged in via legacy cookie or stored token; the client purges `gebya_auth_token` and obtains a fresh cookie via login/refresh. Existing bearer clients continue working.
- Revisit after one release window: remove legacy cookie acceptance and any remaining client-side token cleanup code, and verify the proxy preserves `Set-Cookie` through preview and production deploys.
- Not covered: service-worker response caching policy for authenticated API GETs; review separately so private responses are not cached offline longer than intended.

## Alternatives considered

- Keep bearer tokens in IndexedDB with a shorter expiry: still exposed to XSS and requires client header plumbing.
- Cross-site cookie with `SameSite=None; Secure; Partitioned`: blocked or partitioned inconsistently across browsers and privacy modes; fragile for a field app.
- Server-rendered auth with session IDs in Postgres: would add a new session store and frontend architecture beyond this change. The existing signed JWT plus central revocation gate already provides server-side session invalidation.
- Move the API to a separate path on the same domain without a proxy: not possible while frontend and API are deployed as separate Vercel projects without platform routing; the rewrite is the smallest operationally visible solution.
