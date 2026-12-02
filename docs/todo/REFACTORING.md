# Refactoring and Reliability TO-DO

## Goals

- Keep the app local-first and usable offline.
- Make scoring behavior easier to understand, change, and test.
- Improve data safety before adding pre-round AI functionality.
- Avoid abstractions, caching, or memoization without a clear need.

## 1. Establish a safe baseline

- [ ] Record the current round, scoring, practice, yardage-book, resume, and offline flows before changing them.
- [ ] Add behavior tests for the scoring rules before moving them; see [TESTING.md](./TESTING.md).
- [x] Add unit/component/storage test scripts and a small executable test baseline. Vitest and a focused scoring-rule suite are now configured.
- [ ] Fix data safety issues from review first; do not treat behavior-preserving cleanup as lower risk when it precedes an autosave or persistence fix.
- [ ] Keep refactors behavior-preserving unless a task explicitly calls out a bug fix.
- [ ] Keep user-facing changes and unrelated cleanup out of each refactor.
- [ ] Run lint, test, typecheck, and build checks after each completed refactor.

## 2. Stop losing or corrupting round data

- [ ] Implement the round persistence policy in `RoundContext` and document it: short-debounce field changes, persist on explicit navigation, and use `pagehide`/visibility-change cleanup for suspension or reload recovery.
- [ ] Add save status and save-error state to round context. Failed saves must retain unsaved in-memory edits and show a visible retry/error state rather than silently clearing or replacing them.
- [ ] Fix stale-state saves in `saveToDatabase`: navigation handlers must not build snapshots from an outdated React render or complete out of order. Serialize saves or pass an atomic in-memory update and compare save completions.
- [ ] Make `updateRoundHole` atomic: perform the read and hole mutation inside one IndexedDB read/write transaction rather than using separate `getRound`/`saveRound` read-modify-write calls.
- [ ] Serialize overlapping whole-round and hole-level writes for the same round, or merge updates transactionally, so a slower save cannot overwrite a newer hole update.
- [ ] Replace the navigation-path `saveToDatabase({ holeIndex, holeData })` pattern with a single persistence API that applies the latest context state plus the navigation's completion flag deterministically.
- [ ] Add an explicit in-flight save guard for Previous, Next, and Complete so rapid repeated navigation cannot create duplicate or out-of-order writes.
- [ ] Verify reload, browser back/forward, direct URL access, app suspension, repeated navigation, and save-failure recovery for in-progress rounds.

## 3. Fix scoring input correctness

- [x] Replace `parseInt`/`Number` coercion in the scoring page with a shared integer parser that distinguishes empty input, fractional input, negative input, and out-of-range input.
- [x] Set explicit boundaries for score and putts input and surface an inline validation error; do not silently store a fractional value as an integer.
- [x] Add boundary tests for par 3/4/5, score 1 and above, putts 0 and above, and negative/fractional penalty and putt values.

## 4. Extract scoring rules from the scoring page

- [ ] Create or extend a focused scoring-domain module for pure rules currently embedded in the scoring page and `lib/utils.ts`.
- [x] Put GIR and missed-GIR calculations in one shared implementation.
- [x] Put hole-completion validation, running totals, and score-relative-to-par calculations in reusable pure helpers where appropriate.
- [x] Centralize dependent-field rules, such as clearing FIR on par 3 and clearing GIR miss direction when a hole becomes a GIR.
- [ ] Keep optional tee club, FIR, GIR direction, penalties, and yardage notes from becoming prerequisites for completing a hole.
- [ ] Keep input parsing and validation explicit; do not silently coerce invalid values into valid-looking scoring data.
- [ ] Consolidate repeated GIR logic currently in `calculateScoringStats`, `updateScoringFields`, and the missed-Green calculation into one pure helper.
- [ ] Return only pure, typed helper results and test each helper independently from React and IndexedDB.

## 5. Decompose the hole-scoring page

- [ ] Keep the route page responsible for route parameters, loading/resuming the round, and composing the scoring experience.
- [x] Extract a focused hole-scoring form for par, score, putts, tee club, FIR, GIR miss direction, and penalties.
- [x] Extract the yardage-note editor, including loading, editing, saving, retry, and status feedback.
- [x] Extract the running-score summary if it meaningfully simplifies the route page.
- [x] Keep previous/next/complete navigation behavior together and preserve its save/error behavior.
- [ ] Avoid creating a component for every individual input; extract by meaningful UI responsibility.
- [ ] Add stale-load guards to yardage-note requests so changing holes or courses cannot allow an older request to overwrite the currently selected hole note.
- [ ] Verify direct URL access, reload, resume, and hole-to-hole navigation after the refactor.
- [ ] Extract a reusable nine-hole scorecard component for both front-nine and back-nine views in the round review page.
- [ ] Reuse score-marker and relative-to-par formatting helpers instead of keeping repeated branch markup in the scorecard.

## 6. Clarify state and persistence boundaries

- [ ] Define when round edits are persisted: on field change, a short debounce, explicit navigation, or another deliberate policy.
- [ ] Prevent refresh, accidental navigation, or app suspension from silently losing the current hole's edits.
- [ ] Keep course yardage notes as course-level data; never duplicate them into a round record.
- [ ] Keep yardage-note load/save errors independent from round-scoring errors so a note failure does not block scoring.
- [ ] Handle stale async loads when the user changes holes or courses before a request completes.
- [ ] Ensure in-memory round state and IndexedDB stay consistent when saves fail or navigation happens quickly.
- [ ] Keep IndexedDB read-modify-write operations atomic where concurrent updates could otherwise overwrite each other.
- [ ] Fix resume behavior in `ScoresPage`: catch lookup failures, verify the returned round exists and belongs to the requested ID, and surface a retryable error instead of navigating to `/undefined`.
- [ ] Add a missing-round and storage-error state for direct round URL access; return to scores/home with a meaningful message instead of redirecting immediately or leaving a stale page.
- [ ] Protect round deletion/resume actions from stale list state and repeated clicks.

## 7. Organize shared domain and storage code

- [ ] Review `lib/utils.ts`; separate round calculations, handicap/stat calculations, and unrelated general utilities when this improves discoverability.
- [ ] Move practice-stat aggregation out of the practice/stats UI if it is reused or difficult to test there.
- [ ] Keep IndexedDB initialization, schema versioning, and object-store names centralized.
- [ ] Split storage helpers by domain only if `lib/db.ts` becomes harder to navigate; avoid a repository abstraction that only forwards calls.
- [ ] Keep data types near the existing shared type definitions unless a domain grows enough to justify its own module.
- [ ] Extract practice breakdown/tendency aggregation into pure helpers and test empty sessions, mixed clubs, and equal-tie categories.
- [ ] Review `getRoundTotals` and remove duplicated score/par calculations in the scoring, review, stats, and handicap paths if a shared helper will make them easier to verify.

## 8. Review correctness and performance

- [ ] Confirm the intended handicap-index rules before changing the implementation; the comments/UI describe 20 recent rounds, but `calculateHandicap` currently slices 19 and always averages up to eight differentials with an unclear fewer-than-eight-round rule.
- [ ] Define and test the exact recent-round selection, minimum eligible rounds, differential count, tie behavior, and rounding rules before implementation.
- [ ] Align `calculateHandicap`, its comments, and the stats copy. Do not leave a UI message claiming the "best rounds" count that differs from the implemented selection.
- [ ] Confirm course-name normalization and same-name course behavior remain acceptable; consider a stable course identifier only if real use requires it.
- [ ] Measure slow rendering, database access, or large-list behavior before optimizing.
- [ ] Avoid adding database indexes, caching, or `useMemo`/`useCallback` without a measured bottleneck.
- [ ] Check that the scoring page remains usable on mobile and offline after each structural change.
- [ ] Profile only after correctness tests exist if a measured issue appears in large score history, stats, or practice aggregation.

## 9. Establish automated coverage

- [x] Add Vitest and the initial scoring-rule test baseline, with `test`, `test:watch`, and `typecheck` scripts.
- [ ] Add React Testing Library, `user-event`, `jest-dom`, `jsdom`, fake IndexedDB, and the setup needed for component and storage tests.
- [ ] Test pure round totals, GIR/scrambling/fairway calculations, performance thresholds, handicap rules, and dependent-field clearing.
- [ ] Test round create/read/update/delete, atomic hole updates, missing-round errors, invalid hole indexes, and yardage-book transactions.
- [ ] Test `RoundContext` updates immutably, marks completion correctly, rejects stale/out-of-order saves, and preserves unsaved state after failures.
- [ ] Test the extracted scoring form and yardage editor for accessible labels, required fields, fractional input rejection, error/retry states, and stale request protection.
- [ ] Add a Playwright baseline for create round, score holes, reload/resume, complete round, yardage-note reuse, and essential offline scoring once unit/component coverage is established.
- [ ] Add CI checks for lint, tests, typecheck, and production build after the test baseline is stable.

## Recommended order

1. Establish behavior tests and capture the current flows.
2. Fix autosave, stale-save, atomic hole-update, and numeric-input correctness risks.
3. Confirm and test handicap rules and dependent scoring rules.
4. Extract and test shared scoring helpers.
5. Extract the scoring form, yardage-note editor, running summary, and reusable scorecard.
6. Fix resume/missing-round error states and stale async loads.
7. Organize utility/storage/practice modules only where boundaries improve clarity.
8. Add Playwright/offline coverage and CI checks.

