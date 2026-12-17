# Cap Court v6 — Playtest handoff

Baseline: GitHub main v5.1, index.html blob 0b4587613a146f259ffd45fba0ff40a7e6bd953b. The v6 branch changes interface and auction transactions only, not the simulation engine or player ratings.

## Changes
- Custom full franchise name (city/location and nickname) at setup, unique across the 30 franchises. Conference and original color remain tied to the selected franchise.
- One-step auction undo restores the prior entire game state, including RNG, signings and CPU responses. Valid for last nomination, raise, pass, or auto-auction; survives reload and expires after the first simulated game or a successful waiver swap. No multi-step history.
- Pass and automatic auction confirmation.
- 11 available-player sorting options; displayed scouting metrics include PTS, REB, AST, STL, BLK, TS%, 3PM and GP. Opening price sorting uses actual current asking prices.
- Existing 526-player provisional dataset extracted unchanged into player-data-v1.js. Keep this file together with index.html; v5 storage key/schema and baseline identifier preserved.

## Data-maintenance boundary
Dot should propose a validated new dataset in a PR, not overwrite player-data-v1.js. Row schema: [stable player ID, name, G/F/C, points, rebounds, assists, steals, blocks, true shooting percent, 3PM, games played, NBA source team, provisional-prior flag]. Existing source data and its licensing caveats are unchanged. Before selecting a newer dataset, implement explicit dataset provenance per career, old-save compatibility, data rights review and validation. This branch does not set up recurring updates or change ratings formulas.

## Tests
Run from repository root: node tests/v6-regression.cjs. Tests use Node VM with mocked DOM and storage, exercise UI actions and rendered HTML, verify all sorts, custom names, undo across reload, CPU on/off, cap and 240 unique players, and undo expiry. During development a complete seeded season and playoffs had byte-identical game results versus v5.1 (provide baseline.html from the original main revision to repeat). Real browser visual testing was not completed because the local Chromium runtime could not launch. Manual browser playtesting remains required.

No change to live main or deployment is intended until review. Simulation calibration is a separate workstream.
