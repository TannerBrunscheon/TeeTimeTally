# TeeTimeTally Feature Proposals

Architectural and UX proposals for upcoming enhancements following the .NET 10 / Vue 3 modernization:

1. **[Proposal 01 — Optional Hole-by-Hole Live Scoring View](./01-hole-by-hole-scoring.md)**
   * Keeps the existing **Spreadsheet Scorecard** as the default view while adding a manual toggle to a touch-friendly **Hole-by-Hole** scoring mode (`−` / `+` steppers, CTH hole reminder, and `Save & Next Hole`).
2. **[Proposal 02 — Live Skins Preview & Carryover Tracker](./02-live-skins-preview.md)**
   * Highlights outright hole winners and tracks carryover skin pots in real time while a round is `InProgress` or `Completed`, matching the backend finalization algorithm in `CompleteRoundEndpoint.cs`.
3. **[Proposal 03 — Course Par (`course_par`) & Relative-to-Par (`+/-`) Scoring](./03-course-par-and-to-par-scoring.md)**
   * Adds `course_par SMALLINT NOT NULL DEFAULT 72` to `courses` so scorecards and year-end reports display both raw strokes and relative-to-par (`62 (-10)`, `E`, `+2`).
4. **[Proposal 04 — Miscellaneous Quick-Win UX & Database Improvements](./04-misc-ux-and-db-improvements.md)**
   * Pre-selects the group when launching `/rounds/new?groupId=<id>`, adds `Select All` / `Clear` player buttons, enables 1-tap `Randomize Teams` (auto-prepare + Fisher–Yates shuffle), paginates the `Group Members` and `Round History` cards (10 per page), and adds missing foreign-key B-tree indexes in PostgreSQL.
5. **[Proposal 05 — Personal Lifetime & Yearly Stats in Golfer Profile](./05-profile-lifetime-and-yearly-stats.md)**
   * Adds `GET /api/golfers/me/stats` and a Career & Season Statistics dashboard to `ProfileView.vue` with `Lifetime` vs. year-by-year breakdowns, group filtering, a Personal Best Round trophy card, and Partner Chemistry stats.
