# Proposal 03 — Comprehensive Course Management: Per-Hole Pars, Overall Par, Editing & Course Analytics

> **Status:** Proposed  
> **Scope:** `TeeTimeTally.Database` (Flyway migration), `TeeTimeTally.API` (`Endpoints/Courses/*`, `Endpoints/Rounds/*`, `Services/ReportService.cs`), `TeeTimeTally.Web` (`Courses/*`, `Scorecard.vue`, `GroupYearEndReport.vue`)  
> **Goal:** Upgrade Courses from a 2-field stub (`name`, `cth_hole_number`) into a full 18-hole course model with per-hole pars (`3`/`4`/`5`), derived Front/Back/Overall Par, Admin course editing, mid-round `Thru N (+/-)` to-par scoring, traditional Birdie/Eagle scorecard markers, and Course Record analytics.

---

## 1. Current Limitations

Today, the `courses` table in [V1__init.sql](../../../../TeeTimeTally.Database/migrations/V1__init.sql#L51-L60) only stores `name` and `cth_hole_number`, and the API only supports `POST /api/courses`, `GET /api/courses`, `GET /api/courses/{id}`, and `DELETE /api/courses/{id}`:

1. **No Course Editing:** There is no `PUT /api/courses/{id}` endpoint. If an admin wants to fix a typo in a course name, change the CTH contest hole, or update par values on an existing course, they cannot edit it without deleting and recreating the course (which is blocked once rounds reference it).
2. **No Overall or Per-Hole Par:**
   * The scorecard has no `PAR` row, so players can't see whether Hole 7 is a Par 3, Par 4, or Par 5.
   * You cannot compute a team's live **`+/-` relative to par mid-round** (e.g., `-4 Thru 11`) without knowing the par of the specific holes completed so far.
   * In Hole-by-Hole scoring (Proposal 01), the score stepper has to guess `4` on every hole instead of initializing to `3` on a Par 3 and `5` on a Par 5.
   * Year-End Report `AvgVsParPerRound` shows raw strokes (`68.50`) instead of `68.50 (-3.50)`.
3. **Empty Course Overview Page:** [CourseOverviewView.vue](../../../../TeeTimeTally.Web/src/views/Courses/CourseOverviewView.vue) only displays the course name, CTH hole number, and created date—with no course scorecard, no course record, and no round history at that course.

---

## 2. Database Schema Design

### Flyway Migration (`V4__enhance_courses_with_hole_pars.sql`)
In PostgreSQL, storing the 18 hole pars as a constrained `SMALLINT[]` array alongside `course_par SMALLINT` keeps queries fast, avoids an extra 18-row join on every round query, and guarantees every existing course in `test` and `prod` migrates cleanly with zero downtime:

```sql
ALTER TABLE courses
    ADD COLUMN IF NOT EXISTS hole_pars SMALLINT[] NOT NULL
        DEFAULT ARRAY[4,4,4,4,4,4,4,4,4, 4,4,4,4,4,4,4,4,4]::SMALLINT[],
    ADD COLUMN IF NOT EXISTS course_par SMALLINT NOT NULL
        DEFAULT 72,
    ADD COLUMN IF NOT EXISTS location TEXT;

ALTER TABLE courses
    ADD CONSTRAINT chk_courses_hole_pars_length
        CHECK (array_length(hole_pars, 1) = 18),
    ADD CONSTRAINT chk_courses_course_par_range
        CHECK (course_par BETWEEN 54 AND 90);
```

* **`hole_pars` (`SMALLINT[18]`):** 1-indexed 18-element array where each element is `3`, `4`, or `5` (validated in FluentValidation and SQL). Defaults to eighteen `4`s (`Par 72`).
* **`course_par` (`SMALLINT`):** Always stored as the sum of `hole_pars[1..18]` (`54..90`) for fast SQL indexing and report aggregation.
* **`location` (`TEXT`, optional):** Optional city/state or notes (e.g., `"Augusta, GA"` or `"Blue Tees"`).

---

## 3. Fast, Low-Friction Course Setup & Editing UX

Entering 18 hole pars should take **under 10 seconds**—never 18 dropdowns or text inputs.

### 3.1 One-Tap `3 | 4 | 5` Hole Par Matrix (`CreateCourseView.vue` & `CourseOverviewView.vue`)
Every hole defaults to **`4`**. The admin simply taps **`3`** on the Par-3 holes and **`5`** on the Par-5 holes:

```text
┌────────────────────────────────────────────────────────────────────────────┐
│ Course Details                                                             │
│ Name: [ Augusta National Golf Club          ]  Location: [ Augusta, GA   ] │
│                                                                            │
│ Hole-by-Hole Par (Tap 3, 4, or 5 — Front: 36 · Back: 36 · Total Par: 72)   │
│                                                                            │
│ Front 9   H1    H2    H3    H4    H5    H6    H7    H8    H9     OUT       │
│          [4]   [5]   [4]   [3]   [4]   [3]   [4]   [5]   [4]     36        │
│                                                                            │
│ Back 9   H10   H11   H12   H13   H14   H15   H16   H17   H18     IN   TOT  │
│          [4]   [4]   [3]   [5]   [4]   [5]   [3]   [4]   [4]     36    72  │
│                                                                            │
│ Closest to the Hole (CTH) Contest Hole:                                    │
│ [ Hole 16 (Par 3) ★                                                    ▼ ] │
│   (Par-3 holes: Hole 4, Hole 6, Hole 12, Hole 16 are highlighted with ★)   │
└────────────────────────────────────────────────────────────────────────────┘
```

* **Smart CTH Hole Picker:** Since Closest to the Hole is almost always played on a **Par 3**, the CTH dropdown automatically badges all Par-3 holes with `★ Par 3` at the top (while still permitting any hole `1..18`).

---

## 4. What Per-Hole Pars Unlock Across the App

### 4.1 Spreadsheet Scorecard (`Scorecard.vue`)
1. **`PAR` Reference Row:** Directly beneath the `Hole 1..9 | Out | 10..18 | In | Total` header, display the course's hole pars (`4 5 4 3 4 3 4 5 4 | 36 | ... | 36 | 72`).
2. **Live Mid-Round `+/-` Relative to Par:**
   * For any team, sum the course's `hole_pars[h]` for only the holes `h` where that team has a score entered (`parThruCompletedHoles`), and compare against their strokes on those holes:
   * Displays **`64 (-8)`** when finished, or **`26 (-2)`** mid-round!
3. **Classic Golf Scorecard Notation (Read-Only & Live Cells):**
   * **Eagle or better (`score <= holePar - 2`):** Double circle / Masters Gold pill.
   * **Birdie (`score === holePar - 1`):** Single green circle around the score.
   * **Par (`score === holePar`):** Clean plain number.
   * **Bogey+ (`score > holePar`):** Subtle square border.

### 4.2 Hole-by-Hole Live Scoring (Synergy with Proposal 01)
* The Hole-by-Hole header displays **`HOLE 16 · PAR 3 · CTH 🎯`**.
* When tapping `+` or `−` on an un-scored team, the stepper initializes directly to **`round.courseHolePars[activeHole - 1]`** (`3` on a Par 3, `4` on a Par 4, `5` on a Par 5).

### 4.3 Rich `CourseOverviewView.vue` Page (Course Scorecard + Course Records)
Upgrade `/courses/:courseId` from a 3-line stub into a rich clubhouse course page:
1. **18-Hole Course Scorecard Strip:** Shows `Front 9 (36)`, `Back 9 (36)`, `Total Par (72)`, count of Par 3s / Par 4s / Par 5s, and the highlighted `CTH Contest Hole`.
2. **Inline Admin Edit Mode:** System Admins can click **Edit Course** to update the course name, location, CTH hole, or any of the 18 hole pars via `PUT /api/courses/{courseId}`.
3. **Course Stats & Course Record (`GET /api/courses/{courseId}/stats` or included in `GET /api/courses/{courseId}`):**
   * **Rounds Played at Course:** Total finalized rounds across the user's visible groups.
   * **Course Record (Lowest Team Round):** Score (`61 (-11)`), winning partners, group name, date, and link to the round scorecard.
   * **Historical Scoring Average & Toughest / Easiest Hole:** Average team score vs. par on each hole `1..18` (showing which hole yields the most birdies/skins and which plays toughest).

---

## 5. Backend (`TeeTimeTally.API`) Changes

1. **`Endpoints/Courses/CreateCourseEndpoint.cs`:**
   * Add `short[]? HolePars` (defaults to eighteen `4`s if omitted) and `string? Location`.
   * Validate `HolePars.Length == 18` and every element `h is >= 3 and <= 5`.
   * Compute `short coursePar = (short)holePars.Sum(h => h)` automatically so `course_par` and `hole_pars` can never drift out of sync.
2. **`Endpoints/Courses/UpdateCourseEndpoint.cs` (`PUT /api/courses/{Id:guid}`, `[Authorize(Policy = AuthPolicies.AdminOnly)]`):**
   * Allows updating `Name`, `Location`, `CthHoleNumber`, and `HolePars` (re-computing `course_par`).
3. **`Endpoints/Courses/GetCourseByIdEndpoint.cs` & `SearchCoursesEndpoint.cs`:**
   * Return `CoursePar`, `HolePars` (`short[]`), and `Location` on `Course` DTOs.
   * On `GetCourseByIdEndpoint`, optionally include `CourseStats` (`RoundsPlayedCount`, `AvgScore`, `AvgVsPar`, and `CourseRecord` team/round).
4. **`Endpoints/Rounds/GetRoundByIdEndpoint.cs`:**
   * Include `c.course_par AS CoursePar` and `c.hole_pars AS CourseHolePars` on `GetRoundByIdResponse`.
5. **`Services/ReportService.cs` & `YearEndReportBuilder.cs`:**
   * Include `c.course_par AS CoursePar` on `ReportRoundRow` so `BestSingleRoundDto` and player/group averages report true `+/-` vs. par alongside raw strokes.

---

## 6. Acceptance Criteria
- [ ] Flyway migration adds `hole_pars SMALLINT[18]`, `course_par SMALLINT`, and `location TEXT` to `courses` with sensible defaults (`18 x Par 4 = Par 72`).
- [ ] Admins can create and **edit** courses (`PUT /api/courses/{id}`) using a fast 1-tap `3 | 4 | 5` per-hole par selector that auto-sums Front 9, Back 9, and Total Par.
- [ ] CTH Hole selector highlights Par-3 holes with `★ Par 3`.
- [ ] `Scorecard.vue` displays the `PAR` row (`1–9`, `Out`, `10–18`, `In`, `Total`), circles birdies/eagles, and shows live `+/-` relative to completed holes' par.
- [ ] `CourseOverviewView.vue` renders the full 18-hole course par strip, Admin edit controls, and Course Record stats.
- [ ] Year-End Report displays both raw score and relative-to-par (`61 (-11)`, `68.40 (-3.60)`).
