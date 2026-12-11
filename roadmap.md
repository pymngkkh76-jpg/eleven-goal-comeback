# Roadmap

9. [done] Selected UCL-only 1.40× after two 180,000-match paired benchmark runs; 23 tests pass, 2,000 Classic outputs unchanged, 2,000 baseline UCL outputs unchanged, automatic build OK. Report: docs/ucl-scoring-calibration.md. Production runtime and two-player browser persistence/rematch not exercised; no publishing.

8. [verification deferred] Prior trait/rematch repair and database checks completed; full two-player browser rematch and production runtime remain unverified. Outside the current scoring-only calibration; no publishing.

7. [done] Bundled surgical update: UCL share crests, opportunity xG, room-screen Hall link, represented-core draft pitches and candidate connection presentation; 600 seeded pre/post simulations identical, ten regression tests passing, automatic build successful.

1. [done] Hall of Rivals button beneath Home on the Temporary Game Name screen (Play vs Friend).
2. [done] Keep Temporary Game Name between matches (no auto-reset to Permanent).
3. [done] Integrate UCL Mode package: crests to public/assets/clubs, supplied data/chemistry module, Classic/UCL mode selection in multiplayer, UCL draft UI (crest cards, connection hints, hidden chemistry), mode through rooms, existing simulator/stats.
4. [done] Consolidated UCL update: card connection badges (×N, ×0 hidden), XI + Club Cores panel in draft, reveal crest lookup, UCL-aware penalties, stale copy removed, obsolete 3-arg mp_create_room dropped (migration, 4-arg kept), lint/typecheck clean.
5. [done] Validation pass: two-player UCL draft simulated end to end in preview (join, 11 rounds, reveal crests, live match, no console errors); name-taken validation observed.
6. [done] Routine security package update (tanstack) at the end.

10. [in progress — paused again, credits ran out] Interactive penalties. Server side written this run (see commit message for whether typecheck passed; no tests written or run, nothing tried in a browser): shootout accepts an 11-player order and only starts from the settled match score; presence is a heartbeat on every penalty call, read at response time, 20s window; in-match and shootout settlement are compare-and-set with self-heal; match recording takes score and winner from the server's settled result, not the browser. Still NOT built: the shared goal/keeper screen with animation, pausing playback at a penalty and resuming, the order screen with Confirm Order, wiring into src/routes/versus.tsx (nothing calls the new server functions yet), all tests, lint, two-browser check. Known limitation to decide: a match made level at 90 minutes by a penalty outcome has no simulated extra time, so it would go straight to the shootout.
