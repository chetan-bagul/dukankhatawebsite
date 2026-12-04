# Dukankhata

Dukankhata is a React workspace for daily sales, customer credit, and expenses. Visitors start on the public landing page at `/` and open `/dashboard` after signing in. The item catalogue supplies prices for daily sales and item-wise customer credit.

## Run locally

```sh
npm install
npm run dev
```

Use `npm run lint` for static checks and `npm run build` for a production build.

The public pages are at `/`, `/about`, and `/contact`. Set `VITE_CONTACT_EMAIL` in `.env.local` or your build environment to publish a support address on the Contact Us page.

The language selector supports English, Marathi, and Hindi across public, account, and workspace pages. The browser remembers the selection. Keep translated interface messages in `src/i18n/messages.js` and pass saved names, notes, and numeric records through as entered.

## Source structure

| Location | Responsibility |
| --- | --- |
| `src/App.jsx` | Routes, signed-in access, and account redirects |
| `src/context/` | Session and workspace records shared through React Context |
| `src/pages/` | Route-level composition, filters, and page actions |
| `src/features/` | Feature-specific forms, tables, charts, and calculation functions |
| `src/components/` | Shared layout, navigation, form styles, report filters, and loading cards |
| `src/lib/` | Storage, record loading, local account handling, dates, currency, and CSV |

Keep transient state such as form values, selected rows, and report filters in the relevant page or feature. Use `useSession()` for account actions and `useWorkspace()` for shared records. Workspace edits go through each collection's `commit(update)` method. It reads the latest stored records, applies the update, and publishes the saved result to Context. This keeps pages in sync without changing the existing storage keys.

## Data and future API integration

The current app uses one browser-local account per workspace. Account data and business records remain in the browser. Sign-in requires localhost or HTTPS.

The record-loading hook in `src/lib/useRecords.js` accepts an optional async loader that receives an `AbortSignal` and returns an array of records. It exposes records, loading, and errors to the workspace layer. The data cards use those states to show skeletons during pending requests. When adding a backend, connect collection readers and writers at the workspace boundary so feature components can keep using the same state and calculation models.

Amounts in saved daily entries and catalogue prices are in rupees. Customer transactions and detailed expenses store amounts in paise. Report calculations convert values to integer paise before adding them.
