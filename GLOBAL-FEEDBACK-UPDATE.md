# Dukankhata - Module 07 update

Source archive: Dukankhata-LandingA-Frontend(2).zip

## Installation

Use the full frontend ZIP if you want a fresh copy. Extract it and open the `lession1` folder in VS Code. Copy your existing local `.env` settings if you use a custom API URL. Do not share or commit secrets.

```powershell
npm ci
npm run dev
```

Vite stays on http://localhost:5174. The existing proxy forwards /api to localhost:8080. Start your existing Spring Boot backend first for real login and records. No new packages are needed.

For the patch ZIP, extract it over the **parent** of your current `lession1` directory and accept overwrite for the included paths. If your local project folder has a different name, copy the contents of the patch's `lession1` folder into that folder. Back up your local changes first. Choose either the full archive or the patch.

## What changed

- Shared Royal Blue session loader and delayed, non-blocking API progress strip. Concurrent requests and canceled requests are accounted for by the transport request tracker.
- English, Hindi and Marathi feedback strings.
- Dismissible offline, unavailable server, timeout and network notices. Validation and permissions retain screen-specific handling. Existing session expiry behavior remains in the session provider.
- Shared route crash recovery panel, translated 404 screen, and read-only Retry actions for dashboard, credit customers and account/business restoration. A page reload after a render crash can discard unsaved input. No automatic write retries have been added.
- Consistent skeletons for route loading, data cards, recipes, inventory and production/expense records. Existing form validation, disabled/pending buttons and write guards remain.
- Document scroll is the main vertical scroll area. The sidebar and mobile header remain sticky. Long sidebar menus, horizontal tables and modal dialogs may still scroll independently when needed. An open native modal locks background document scrolling.
- Landing, About Us and Contact Us remain byte-for-byte unchanged. Business calculations, API URLs, HTTP payloads, cookies, CSRF checks and dependencies remain unchanged.

## Changed source files

- `src/App.jsx`
- `src/components/feedback/ErrorBoundary.jsx`
- `src/components/feedback/FeedbackPanel.jsx`
- `src/components/feedback/GlobalFeedback.jsx`
- `src/components/feedback/ScreenLoader.jsx`
- `src/context/RequireSession.jsx`
- `src/i18n/feedbackMessages.js`
- `src/index.css`
- `src/lib/axiosInstance.js`
- `src/lib/requestFeedback.js`
- `src/pages/auth/AccountAccess.jsx`
- `src/pages/public/NotFoundPage.jsx`
- `src/routes/AppRoutes.jsx`
- `src/workspace/components/DataCard.jsx`
- `src/workspace/components/PageLoader.jsx`
- `src/workspace/components/layout/WorkspaceLayout.jsx`
- `src/workspace/components/sidebar/Sidebar.jsx`
- `src/workspace/context/WorkspaceProvider.jsx`
- `src/workspace/features/inventory/InventoryUI.jsx`
- `src/workspace/lib/useRecords.js`
- `src/workspace/pages/CreditCustomers.jsx`
- `src/workspace/pages/Dashboard.jsx`
- `src/workspace/pages/OperationsPage.jsx`
- `src/workspace/pages/ProductionPage.jsx`
- `src/workspace/pages/Recipes.jsx`
- `tests/requestFeedback.test.js`


## Verification

- Production build: PASS
- ESLint: PASS
- Node tests: 9 passed (5 existing calculation tests and 4 request tracker tests)
- Chromium smoke testing with mocked APIs: 13 views at 1280, 390 and 320 pixels, all 39 checks passed with no main horizontal overflow or nested vertical content scrollbars in the tested states.
- Mocked UI checks: delayed request indicator, HTTP 503 recovery via dashboard and credit-customer Retry, browser offline notice and dismiss, protected-route expiry, CSRF/login request flow, mobile drawer and modal background scroll lock.
- Translated Hindi and Marathi 404 and populated dashboard checks with sticky mobile header passed.
- Simulated lazy route chunk failure displays the recovery panel, and loading the route after restoring the asset succeeds.

These tests used synthetic responses, not your real Spring Boot server. Test real authentication, writes, data-heavy tables and all device/browser combinations before production deployment. An offline browser check does not establish whether an interrupted write was committed.

## Run checks yourself

```powershell
npm run build
npm run lint
node --test tests/*.test.js
```
