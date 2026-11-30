# TeeTimeTally Feature Proposals

Architectural and UX proposals for upcoming enhancements following the .NET 10 / Vue 3 modernization:

1. **[Proposal 01 — Optional Hole-by-Hole Live Scoring View](./01-hole-by-hole-scoring.md)**
   * Keeps the existing **Spreadsheet Scorecard** as the default view while adding a manual toggle to a touch-friendly **Hole-by-Hole** scoring mode (`−` / `+` steppers, CTH hole reminder, and `Save & Next Hole`).
2. **[Proposal 02 — Live Skins Preview & Carryover Tracker](./02-live-skins-preview.md)**
   * Highlights outright hole winners and tracks carryover skin pots in real time while a round is `InProgress` or `Completed`, matching the backend finalization algorithm in `CompleteRoundEndpoint.cs`.
3. **[Proposal 03 — Comprehensive Course Management: Per-Hole Pars, Overall Par, Editing & Course Analytics](./03-course-par-and-to-par-scoring.md)**
   * Upgrades `courses` with `hole_pars SMALLINT[18]`, derived `course_par`, optional `location`, and Admin course editing (`PUT /api/courses/{id}`); adds a 1-tap `3 | 4 | 5` hole-par builder, Par-3 CTH recommendations, a `PAR` row + Birdie/Eagle markers + live mid-round `+/-` on the scorecard, and Course Record stats on the course overview page.
4. **[Proposal 04 — Miscellaneous Quick-Win UX & Database Improvements](./04-misc-ux-and-db-improvements.md)**
   * Pre-selects the group when launching `/rounds/new?groupId=<id>`, adds `Select All` / `Clear` player buttons, enables 1-tap `Randomize Teams` (auto-prepare + Fisher–Yates shuffle), paginates the `Group Members` and `Round History` cards (10 per page), uses `/favicon.svg` as the navbar brand icon, and adds missing foreign-key B-tree indexes in PostgreSQL.
5. **[Proposal 05 — Personal Lifetime & Yearly Stats + Individual vs. Partner Scramble Analytics](./05-profile-lifetime-and-yearly-stats.md)**
   * 100% backward-compatible with existing rounds: adds `GET /api/golfers/me/stats` and a Career & Season Statistics dashboard to `ProfileView.vue` with `Lifetime` vs. year-by-year breakdowns, **Strokes vs. Same-Day Field**, **Partner Lift / WOWY (With Or Without You)** comparing how your partners score *with* you vs. *without* you, Front 9 / Back 9 splits, and a Personal Best Round trophy card.
6. **[Proposal 06 — Admin Account Management: Edit Profiles & Merge Duplicate Golfers](./06-admin-account-management-and-merging.md)**
   * Adds System Admin profile editing (`fullName` for any golfer; `email` for unlinked golfers only) and transactional account merging (`Unlinked -> Unlinked` and `Unlinked -> Linked`, deleting the merged source while blocking any merge of a `Linked` source account).
