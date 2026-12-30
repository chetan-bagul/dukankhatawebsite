# Dukankhata frontend

For the deployment release candidate, read [DEPLOYMENT-GUIDE.md](DEPLOYMENT-GUIDE.md) first. Exact updated file paths are in [CHANGED-FILES.md](CHANGED-FILES.md).

## Run a separate copy first

1. Extract the ZIP into a new folder. Open the inner `lession1` folder in VS Code. It contains `package.json`.
2. Stop the old Vite dev server. Start your existing Spring Boot backend on port 8080.
3. In the VS Code terminal use Node.js 24 and run the commands below.

```sh
npm ci
npm run dev
```

Open http://localhost:5174. Vite proxies /api to http://localhost:8080. The client defaults to /api/v1. Login adds /auth/login, so avoid adding /auth to the base URL. For a custom backend, review vite.config.js and your own .env.local. Keep your local configuration private.

The frontend contains no database or backend. Both copies can reach the same live shop. Use a test business for trial entries. Older browser records depend on the browser profile and site address. Keep the same origin to see them.

## Read the app in this order

| Start here | What to follow |
| --- | --- |
| src/main.jsx and src/App.jsx | The root loads Tailwind once, then the router, language and session providers make shared state available. |
| src/routes/AppRoutes.jsx | Public pages use PublicLayout. RequireSession checks the session before showing the workspace. |
| src/workspace/workspaceRoutes.jsx | Match a URL to its page. A lazy import loads that screen when needed. |
| src/workspace/components/layout/WorkspaceLayout.jsx | The sidebar stays in place when the current page changes. |
| src/workspace/context/BusinessProvider.jsx | Follow the selected business ID into page requests. |
| src/lib/axiosInstance.js | See how the client attaches session cookies and requests a CSRF token for writes. |
| src/workspace/features/operations/operationsApi.js | The operation helper builds paths under the current business and unwraps response data. |
| src/i18n and src/workspace/i18n | Change labels in the relevant dictionaries for English, Hindi and Marathi. |

## Follow one day entry

Open src/workspace/pages/DayEntry.jsx. Search for the names below in VS Code.

1. **entryRow** renders a product. **quantity** updates the draft in React state.
2. **quickSummary** in src/workspace/features/day-entry/quickDay.js calculates the numbers shown while typing. A ₹50 credit sale increases sales. A ₹20 repayment of old credit increases collections.
3. **entryPayload** in unifiedDay.js prepares the request. The operations money helper turns ₹15.50 into 1550 paise.
4. **submit** requests a fresh preview. A stock shortage or a changed daily revision can stop the save.
5. **persist** keeps the pending request in session storage. **retry** reuses that request after a connection problem.
6. **post** receives the saved entry. EntrySummaryDialog.jsx displays the receipt. A successful save can close automatically after eight seconds. Manual previews stay open.

The form uses DayReconciliation.jsx for its live summary and SavedEntries.jsx for the history tab. The Entry no. column shows the server record ID. The CSV still includes the revision separately. The Overview links use ?saved=1 for history, ?entry=ID for details and ?entry=ID&mode=edit for active records. Discard changes asks for confirmation and keeps the original record.

## Where to change the design

- **Brand colours, fonts and animation tokens** live in src/index.css. This is the only CSS file. It imports Tailwind v4, defines the theme and Devanagari variant, and keeps landscape paper settings for printing.
- **Global defaults** are Tailwind classes on html, body and the root in index.html.
- **Shared fields and buttons** use src/workspace/components/formStyles.js. Page-specific classes live in the JSX. Long utility groups have names near the imports.
- **Customer cards** use src/workspace/features/credit-customers/CustomerLedger.jsx. The max-md prefix affects narrow screens. The selector [&_tr] targets rows inside the container.
- **Day Entry** uses @container/entry. A class with @[680px]/entry responds to the form's available width after the sidebar takes its space.
- **Charts and pickers** pass runtime numbers and colours into custom properties. For example, w-(--share) uses the percentage calculated for that payment method. Keep complete utility names in the source so Tailwind can find them.
- **Overview** starts in src/workspace/pages/Dashboard.jsx. Financial reports remain disabled in src/featureFlags.js.
- **Inventory** starts in src/workspace/pages/InventoryPage.jsx. Stock operations are in features/inventory/StockEditor.jsx under src/workspace. ProductionPage.jsx uses the shared useResource hook to ignore superseded requests. An unknown ingredient cost remains unknown.
- **Recipes** start in src/workspace/pages/Recipes.jsx. Edit the dialog under src/workspace/features/items/RecipeConfigurationDialog.jsx.
- **Purchases and expenses** start in src/workspace/pages/PurchasePage.jsx and Expenses.jsx. ExpenseDetailsDialog.jsx under src/workspace/features/expenses displays linked purchase information.

## Updating an existing checkout

Back up your local edits first. Prefer the full folder above. If using Git, compare the new src directory, index.html, vite.config.js, eslint.config.js, .env.example, tests and README.md with your working tree. Copying over src alone leaves obsolete files. The following stylesheets and their imports were removed.

- src/workspace/workspace.css
- src/workspace/pages/dayEntry.css
- src/workspace/pages/finance.css
- src/workspace/features/credit-customers/creditMobile.css

Package versions and the lockfile are unchanged. Dependencies and generated build output are excluded from the ZIP.

## Check your changes

```sh
node --test
npm run lint
npm run build
```

The five examples in tests/shop.test.js exercise local calculations. To check integration with your Spring Boot service, sign in to a test shop, verify the correct business, preview a day, save it once, reopen its receipt and compare stock movements with the expected quantities.
