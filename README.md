# Mental Health Anonymous — Admin Dashboard

Vite + React admin console for the Mental Health Anonymous backend (`../Server`).

## Getting started

1. Use Node 22 (`nvm use 22`).
2. `npm install`
3. Create `.env.local`:
   ```
   VITE_API_BASE_URL=http://localhost:3400
   ```
   `/api/v1` is appended automatically. The value is built into the bundle, so restart `npm run dev` / rebuild after changing it.
4. `npm run dev` (http://localhost:5173)

The Dashboard calls the API directly from the browser, so the Dashboard's origin must be in the Server's CORS list (`Server/src/app.ts`), and an HTTPS Dashboard needs an HTTPS API.

## Data sources

Every routed page reads and writes through RTK Query (`src/redux/api/*`).

- **Dashboard home** uses `GET /message/dashboard?range=7d|30d|90d|1y`, which returns:
  - KPI cards: delivered messages vs the previous period, pending reviews, delivery success rate, users and package revenue.
  - The delivered-messages trend chart: daily for 7d/30d, weekly for 90d, monthly for 1y (UTC).
  - The topic demand ranking: messages per topic, excluding rejected ones.

  The page also has a "Messages awaiting review" card (`GET /message?status=pending`). It refreshes every 30–60 s.
- The Messages page accepts `?status=pending|delivered|failed|rejected` to open with a filter.

## Leftover demo code

These files are not routed and still use local demo data:
- Files: `src/contexts/AdminStore.tsx`, `src/data/*`.
- Pages: `TopicBuilderPage`, `Policies`.
- Components: `HourlyHeatmap`, `ComplianceMonitor`, `HotlineEditor`, `SystemHealth`, `AppearanceCard`, `TopicEditorSheet`, `MobileSimulator`, `WebsitePreviewModal`, `ResourceWebsiteRenderer`.

They are safe to delete. Some constants in `src/data/topics.ts` (`TONE_META`, `TONE_KEYS`, `ICON_CHOICES`) are still imported by live pages, so keep those.
