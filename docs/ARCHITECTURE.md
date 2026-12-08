# ChipAway Architecture

This is a concise guide to the current implementation. The code is the source of truth; update this document when the data flow or offline behavior changes.

## Application structure

- `app/layout.tsx` provides global styles, metadata, site header, analytics, and the route-aware footer.
- `app/(toolkit)/layout.tsx` provides `RoundProvider` for the toolkit routes.
- Toolkit pages live under `app/(toolkit)/toolkit/`: round setup, scoring, review, history, stats, practice, and yardage books.
- The scoring page uses `?hole=1..18` to select the current hole in `/toolkit/round/[id]/score`.
- `app/components/RouteAwareFooter.tsx` hides the global footer on active scoring routes; `app/components/Footer.tsx` remains visible elsewhere.

## State and persistence

- `app/(toolkit)/toolkit/context/RoundContext.tsx` holds the active round in React state and writes round snapshots through `lib/db.ts`.
- Scoring edits update the in-memory round. The scoring flow saves on Previous, Next, and Complete actions; do not describe individual field edits as continuously auto-saved.
- `lib/db.ts` owns IndexedDB initialization and persistence helpers. The database is `chipaway-golf`, currently at schema version 3, with `rounds`, `practiceSessions`, and `yardageBooks` object stores.
- Rounds and practice sessions use their `id` as the key. Yardage books use a normalized course name as `courseKey`; notes are stored per hole.
- `lib/types.ts` contains shared data structures. `lib/scoring.ts` contains pure scoring-input and hole-completion rules; `lib/round.ts` contains round creation and totals; `lib/stats.ts` contains handicap and scoring-stat calculations; `lib/performance.ts` maps stat values to display tones.
- Golf records are stored in the user's browser and are not synced to an app backend. They are browser/device-specific and can be lost when browser storage is cleared.

## Offline and PWA behavior

- `app/sw.ts` is the Serwist service-worker source; `next.config.ts` configures the generated output at `public/sw.js`. Edit the source/configuration rather than generated output.
- The service worker precaches selected routes, applies runtime caching, and uses `/toolkit/~offline` as the document fallback.
- Scoring-page requests use stale-while-revalidate caching with the `hole` query removed from the cache key, so cached HTML is shared across hole query values.
- `lib/service-worker.ts` exposes the `cacheUrls` helper for warming selected routes from the client.
- Offline support does not imply server synchronization or backup of IndexedDB records.

## External services and future course data

- The root layout includes Vercel Analytics and Speed Insights. Newsletter signup is handled through Buttondown.
- Optional course search uses server-side `app/api/courses/search` and `app/api/courses/[id]` routes, with shared provider transport and response helpers in `app/api/courses/_lib.ts`, to fetch public course and tee information from GolfCourseAPI. The `GOLFCOURSE_API_KEY` environment variable is server-only; responses are not persisted by the app backend.
- A selected course ID, tee name, course ratings, hole pars, and yardages are saved as part of the user's local round in IndexedDB. Search terms and selected course details are not sent alongside round, practice, or yardage-book data.
- Course lookup can be skipped. If it is unavailable, users can continue with manual course details and hole-by-hole scoring. OpenStreetMap/Overpass hole geometry is planned but not yet integrated.
- Before release, confirm provider terms, attribution, request quotas, and hosting log retention. Offline course lookup is unavailable unless course details are already part of a locally saved round.

## Project checks

Run the relevant checks before sharing a change:

```bash
npm run lint
npm test
npm run typecheck
npm run build
```

The unit-test baseline is small; see [TESTING.md](./todo/TESTING.md) for coverage still planned.
