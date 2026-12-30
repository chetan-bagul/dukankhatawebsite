# Dukan Khata — frontend release candidate
Updated 30 December 2026. Basis: Dukankhata-Global-Feedback-Frontend.zip and the saved DukaanKhata-RC2-Full.zip backend source. Existing business calculations, routes and design are retained. No backend was modified or deployed.

## 1. Install and run
Extract the complete frontend into a separate folder. Open the inner lession1 folder in VS Code (package.json is here). Back up your current local frontend and browser records first; do not overwrite unsynchronized shop records. Use Node.js 24.

```powershell
npm ci
npm run dev
```

Development defaults to /api/v1 forwarded by vite.config.js to http://localhost:8080. Start Spring Boot locally for development.

## 2. Build configuration
The supplied .env.production contains public client settings only:
```dotenv
VITE_API_BASE_URL=https://api.dukankhata.in/api/v1
VITE_CONTACT_EMAIL=dukankhata.help@gmail.com
VITE_INDEX_PUBLIC=false
```
No DB or Redis passwords, JWT tokens, private API keys or cloud access keys belong in VITE_ variables. These values are publicly visible in the build. For a staging backend use a separate staging configuration and compatible allowlisted origin. For public indexing, set VITE_INDEX_PUBLIC=true only after launch approval and improve static metadata/crawler handling if needed. Search-index directives are not access controls.

```powershell
npm run lint
npm test
npm run build
npm audit --omit=dev
npm run preview
```
Use a local backend for interactive dev; preview uses the production environment unless rebuilt with a different API base. Production CORS may reject localhost preview (correctly). The output is dist/. Deploy its contents, not src/, node_modules/, the source ZIP or Spring Boot JAR.

## 3. What changed
- Transaction safety: exact pending requests scoped to account/shop/tab for day entries/corrections, purchases, customer forms/imports and expense/production/payment operations. Use the same request ID and body after uncertain failure. Expense edits now send RC2 expectedVersion. Relevant submits use immediate in-flight locks. Stock adjustments without replay APIs are blocked after uncertain result until the owner checks movement history. Acknowledging a warning is NOT a server cancellation.
- Storage: pending payloads stay in sessionStorage, which can contain business/customer data. They are not encrypted and are not a guarantee after tab close or across devices. Old browser-only records have been retained. Back up/import before clearing storage; do not blindly retry an unknown transaction, including one created on a different device. Server-side idempotency, atomic operations, unique constraints and concurrency checks remain essential. This update does not claim global exactly-once guarantees for every endpoint.
- Session: shared Axios client attaches cookies and fresh CSRF on writes, validates successful API envelopes and discards stale-session responses. Tabs exchange a random revision signal only, then ask /users/me. Workspace resets on account changes. No bearer tokens are introduced. The server owns session invalidation, cookie flags, authorization, and timeout.
- API validation: account and dashboard shape/amount checks, explicit missing-data errors, no false zero for unavailable amounts; not an exhaustive schema validator for every business DTO.
- Performance: skip global customer/catalog loading where unused; bounded client-side inventory/purchase/production scans (100 pages max, ask for narrower range or server-side filters at higher scale). Not a measured load/performance benchmark.
- Four policy review drafts in English, Hindi and Marathi: /privacy-policy, /terms, /cookie-policy and /disclaimer. Footer and registration links. Existing About/Contact and landing content retained. Personal-project operator details were not supplied. Drafts must not be represented as final enforceable legal terms. Confirm operator identity, appropriate contact details, processing purposes, retention, data rights, deletion, processors, consent and actual practices with qualified local legal review before offering it publicly. No guarantee against legal claims.
- Password: RC2 NewPasswordPolicy requires at least 8 Unicode code points, max 72 UTF-8 bytes, rejects weak blocked passwords. Frontend aligns minimum and byte limit; authoritative checks remain on backend. Forgot/reset absent from inspected backend: sign-in links to contact support, not a fake reset.
- Favicon, metadata, preview indexing disabled, public environment settings, scripts and CI checks (not deployed to CI by us).

## 4. Verification results
- npm ci: PASS
- npm run lint: PASS
- npm test: PASS (16 tests, including exact retry body, owner/shop scope, uncertain status handling, missing response, incomplete financial totals, bounded search and existing calculations)
- npm run build: PASS, production API compiled in
- npm audit --omit=dev: 0 known vulnerabilities in returned advisory report at time of check; not a security certification.
- Live read-only GET https://api.dukankhata.in/actuator/health: HTTP 200, UP. CORS preflight against https://dukankhata.in: HTTP 200, expected origin, credentials and CSRF/content-type headers allowed. No live login or writes performed.
- Automated Chromium launch: BLOCKED, missing browser binary in execution environment. Mock smoke script included as an optional starting point; its assertions have not been exercised. No claim of full mobile/browser E2E, multi-device concurrency, load or authenticated live integration testing.

## 5. Optional mock smoke test (no real writes)
Install Python and Playwright in a separate environment. Set up Chromium with `python -m playwright install chromium`, then in terminal 1 from lession1:
```powershell
$env:VITE_API_BASE_URL="/api/v1"
npm run build -- --outDir mock-dist
npm run preview -- --outDir mock-dist --host 127.0.0.1 --port 4180
```
In terminal 2:
```powershell
python tests/browser-smoke.py
```
This script intercepts/mock-responds to API calls; no credentials required. It is an unverified scaffold for the retry scenario, cross-tab sign-out and policy viewports. Stop the preview, remove the PowerShell environment override (`Remove-Item Env:VITE_API_BASE_URL`) and rebuild the real production bundle. Do not deploy mock-dist/.

## 6. Host-neutral staging and public launch
1. Pick a static frontend platform and create a non-public or access-protected staging site with HTTPS. Configure the correct API origin, backend CORS and cookie behavior for the staging domain. Staging should ideally use a separate database/test shop. The staging origin must be approved by the backend; do not weaken CORS to wildcard + credentials.
2. Upload the contents of dist/. Set the server's SPA fallback to index.html for client-side routes (/about, /dashboard, /day-entry, /privacy-policy, etc.). Serve the actual assets (and correct MIME types); missing assets must return 404 rather than HTML. For Nginx, use a location for /assets/ with try_files $uri =404; and app route handling with try_files $uri $uri/ /index.html;. Adapt to the selected hosting platform.
3. For the production hostname dukankhata.in, follow the chosen host's DNS/HTTPS instructions. Confirm actual origin and canonical domain match. Verify HTTPS, redirect behavior, security headers, cookies (HttpOnly session, Secure in production, appropriate SameSite and backend CSRF), no mixed content, browser Chrome/Safari/Firefox. Enable HSTS only after verifying HTTPS configuration.
4. Confirm user registration and login, refresh and logout, expired session, password changes, cross-tab user switch/logout, CSRF 403, rate limiting 429, API disconnect/timeout and recovery.
5. Use a dedicated test shop. Test add/edit/cancel day entries, purchase and auto-ledger creation, payment, credit given/received, production, stock openings/adjustments/waste, edit conflict across two tabs, cancellation and data isolation. For every uncertain write, inspect actual record and stock/payment movements before resubmitting. Ensure a replay with the same request ID creates no duplicate. Ensure different request IDs with the same business action obey backend constraints. Check reports against backend records.
6. Check every page in EN/HI/MR and 320/375/430/768/1280px; no duplicated body scroll, horizontal overflow or inaccessible modal controls. Inspect keyboard navigation and focus. Confirm error/empty/loading states and password validation.
7. Confirm backup/restore, security monitoring, operational support and final public policies. Implement email-based recovery safely in the backend before connecting a reset UI. Perform full live integration with test credentials, proper review and staged approval. Only then treat release as production-ready.

## 7. Change paths
See CHANGED-FILES.md for the exact paths; the patch ZIP is relative to lession1. Apply to the same source baseline only, not to unrelated newer local edits. Review changes before overwriting.
