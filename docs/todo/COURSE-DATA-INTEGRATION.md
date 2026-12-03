# Course Data Integration TO-DO

## Goal

Let golfers find a course, choose a tee set, and use course-provided par and yardage while scoring. Use GolfCourseAPI as the primary course/tee source and Overpass/OpenStreetMap for hole geometry where usable data exists, showing a simple per-hole layout generated from geographic data.

Course lookup is optional: users must be able to start a round without searching, with no course data auto-filled, and continue entering hole details as they play. If a lookup fails, explain that course data cannot be fetched right now and offer the same manual path. The initial backend only fetches and returns public course data; it does not create user accounts or persist user records, search history, rounds, practice data, or yardage notes. Existing user-created round data continues to be stored locally in the browser. Do not send personal round or practice data to external providers.

## 1. Verify provider fit and data rights

- [x] Identify GolfCourseAPI as the primary provider and review its [API reference](https://api.golfcourseapi.com/docs/api/) and [OpenAPI schema](https://api.golfcourseapi.com/docs/api/openapi.yml).
- [ ] Confirm the free-tier 35-requests-per-day limit supplied by the account owner against current account/pricing information; the API reference does not specify this quota.
- [ ] Confirm the primary provider's caching terms and attribution requirements; these are not established by the API schema alone.
- [ ] Keep Overpass/OpenStreetMap's role distinct: it is the planned geometry source, not a presumed substitute for GolfCourseAPI's tee, par, and yardage data.
- [ ] Check course coverage and identity quality for the regions and courses likely to be used; document how duplicate or similarly named courses are distinguished.
- [ ] Review Overpass API usage policy, rate limits, output formats, attribution requirements, and whether the proposed query volume is appropriate.
- [ ] Inspect representative OpenStreetMap golf-course data to determine how holes and their numbers are tagged and how often hole geometry is available and complete.
- [ ] Decide what to show when GolfCourseAPI lacks a course, tee, hole par, or yardage, or when geometry is unavailable; manual entry must remain available.
- [ ] Write down provider-specific decisions and attribution before implementation; do not assume that data availability implies permission to cache or redistribute it.

## 2. Define course and tee selection

- [x] Define typed provider-neutral course, tee-set, and hole data that map provider responses into the app's domain.
- [x] Map GolfCourseAPI search results (`GET /v1/search`, using `search_query`) to confirmed course records, then fetch full tee/hole data from `GET /v1/courses/{id}`; search results summarize tee counts rather than including full tee data.
- [x] Map each returned tee box's name, ratings, total yardage, hole count, par, yardage, and handicap where available; treat optional fields and 9-hole tee sets correctly.
- [x] Do not rely on GolfCourseAPI's proximity endpoint for the free-tier flow; its API reference says that endpoint requires Pro or Enterprise.
- [ ] Decide how the user searches for and confirms a course, including location or another disambiguator where names are ambiguous.
- [x] Let the user select a tee set and clearly display its name and available rating, slope, par, and hole yardages before starting the round.
- [x] Keep the existing manual course name, rating, and slope entry path available without requiring a course search; leave values blank rather than auto-filling them in manual mode.
- [x] Let users choose to skip lookup and start a round immediately, preserving hole-by-hole par entry and scoring.
- [x] Copy selected course and tee information into the local round as a snapshot so later provider changes cannot alter the saved round's course details.
- [x] Extend the round/hole model only for the selected data the scoring and review flows need; keep new fields optional so existing IndexedDB records remain readable.
- [x] Preserve the current behavior of starting a round and entering par hole-by-hole when no provider data is selected.

## 3. Integrate course data safely

- [x] Add stateless server-side endpoints for course search and course-detail retrieval. Keep the `GOLFCOURSE_API_KEY` credential on the server and return only the course data needed by the client.
- [x] Do not add a user database, account system, search-history storage, or persistent server-side course-response cache in the initial integration.
- [ ] Avoid logging course search terms or request bodies; review hosting/platform log settings and retention so the backend does not inadvertently retain lookup history.
- [x] Send only the course search term or selected public course ID to GolfCourseAPI; never include round, practice, yardage-book, or account data in lookup requests.
- [x] Add a small provider adapter that validates external responses and maps missing, malformed, and unsupported values into explicit errors or unavailable fields.
- [x] Add bounded timeouts and user-visible loading, retry, no-results, and provider-error states without blocking manual round creation.
- [x] When a search or fetch fails, show a clear note such as "Course data can't be fetched right now. You can continue without it and enter hole details as you play." Keep retry optional and preserve any manual form values.
- [x] Let users skip lookup or continue manually after network errors, rate limiting, service errors, or no match; do not require cached data for the fallback.
- [x] Stay within the primary provider's daily request budget by requiring explicit searches and reusing successful results in page memory rather than issuing duplicate lookups.
- [ ] Avoid automatic high-volume or per-hole Overpass requests; determine a permitted query strategy and bound requests to the confirmed course and relevant data.
- [ ] Add attribution wherever provider or OpenStreetMap-derived course data is displayed.
- [ ] Document retention/caching limits and avoid persisting external data beyond what the provider's terms permit.

## 4. Generate and show hole layouts

- [ ] Define the Overpass/OpenStreetMap feature-matching approach for a confirmed course and its numbered holes; do not assume every hole has a mapped polygon or centerline.
- [ ] Obtain GeoJSON or convert the permitted Overpass response into a validated internal geometry representation.
- [ ] Match geometry to hole numbers and reject ambiguous, invalid, empty, or unsupported features with a clear unavailable-layout state.
- [ ] Transform geographic coordinates into a stable, normalized per-hole viewBox while preserving aspect ratio and handling unusual geometry extents.
- [ ] Generate SVG paths from validated coordinates rather than injecting external SVG or markup.
- [ ] Add an accessible hole-layout view with a text fallback and visible attribution.
- [ ] Decide whether layouts are fetched on demand or cached locally, consistent with Overpass policy, storage limits, and offline expectations.

## 5. Integrate with rounds and offline use

- [ ] Add the selected tee's par and yardage to the appropriate scoring and round-review views without making optional course data a scoring prerequisite.
- [x] Keep course lookup optional; when offline, let users start manually or continue using course details already present in an existing locally stored round.
- [ ] Keep API failures and missing external data independent from round persistence and yardage-note save errors.
- [ ] Ensure users can start without searching, score, review, and resume rounds using manual data when offline or when GolfCourseAPI is unavailable.
- [x] Update architecture and user-facing privacy/attribution documentation to describe external requests, stored data, and offline behavior.

## 6. Test and validate

- [x] Add deterministic tests for provider adapters using representative response fixtures; do not call live APIs in unit tests.
- [x] Test malformed and incomplete responses and missing tee/hole data in provider adapters.
- [ ] Test duplicate course matches, provider failures, and primary-provider quota handling.
- [ ] Test the no-search start flow and continuing manually after failed or unavailable lookup without live API calls.
- [ ] Test GeoJSON validation, hole-number matching, coordinate normalization, unsupported geometry, and empty-layout fallback.
- [ ] Test that old rounds without new optional course fields still load and render.
- [ ] Test that the backend does not persist user records or search history and that lookup requests contain no round, practice, yardage-book, or account data.
- [ ] Test manual round creation and scoring when lookup fails, no network is available, or no course geometry exists.
- [ ] Verify API credentials are not exposed in client code or returned unnecessarily to the browser.
- [ ] Validate attribution and caching behavior against the providers' current terms before release.

## Recommended implementation order

1. Verify GolfCourseAPI's current quota and data terms and inspect representative Overpass data.
2. Decide course identity and optional tee selection; the no-search/manual flow and local round snapshot are implemented.
3. Implement and fixture-test Overpass retrieval, geometry matching, and safe SVG generation.
4. Add hole-layout presentation and validate attribution, privacy, and offline behavior.
5. Complete provider/quota edge-case tests and run the full verification suite.
