# Proposal 03 — Course Par (`course_par`) & Relative-to-Par (`+/-`) Scoring

> **Status:** Proposed  
> **Scope:** `TeeTimeTally.Database` (`V4` or `V5` migration), `TeeTimeTally.API` (Courses, Rounds, Reports), `TeeTimeTally.Web` (Courses, Scorecard, Reports)  
> **Goal:** Add a single `course_par SMALLINT NOT NULL DEFAULT 72` column to `courses` so scorecards, round histories, and year-end reports can display both raw strokes and `+/-` relative to par (e.g., `68 (-4)`, `72 (E)`, `75 (+3)`).

---

## 1. Problem & Opportunity

Right now, the `courses` table in [V1__init.sql](../../TeeTimeTally.Database/migrations/V1__init.sql#L51-L60) only stores:
* `name` (`TEXT`)
* `cth_hole_number` (`SMALLINT 1..18`)

Because no course par is stored:
1. Year-end report fields named `AvgVsParPerRound`, `MedianVsParPerRound`, `AvgGroupVsPar`, and `MedianGroupVsPar` actually return **raw 18-hole stroke totals** (e.g., `69.50`) rather than strokes relative to par (`-2.50`).
2. When a group plays two different courses in the same season (e.g., a Par 70 course and a Par 72 course), raw stroke totals can't be compared apples-to-apples relative to par.
3. On the Scorecard and **Best Score of the Year** trophy card, showing `62 (-10)` is much more expressive to golfers than `62` alone.

### Why a Single `course_par` Column Is the Right Fit
Entering all 18 individual hole pars for every course adds setup friction without changing 18-hole team scramble totals. Adding a single **`course_par SMALLINT NOT NULL DEFAULT 72`** (validated between `54` and `90`) takes 2 seconds when creating a course, defaults safely to `72` for every existing course in production, and unlocks relative-to-par display across the entire app.

---

## 2. Database Migration

New Flyway migration (`TeeTimeTally.Database/migrations/V4__add_course_par.sql`):

```sql
ALTER TABLE courses
    ADD COLUMN IF NOT EXISTS course_par SMALLINT NOT NULL DEFAULT 72
    CONSTRAINT chk_courses_course_par CHECK (course_par BETWEEN 54 AND 90);
```

* **Zero downtime / backward-compatible:** Every existing course row in `test` and `prod` automatically receives `course_par = 72`.
* In local dev seed (`R__local_seed.sql`), we can seed realistic pars (e.g., `72` for Augusta National and Pebble Beach, `71` or `70` for a third course) to exercise mixed-par season reports.

---

## 3. Backend (`TeeTimeTally.API`) Changes

### 3.1 Courses Endpoints (`Endpoints/Courses/`)
* **`CreateCourseEndpoint.cs`:**
  * Accept `short CoursePar = 72` on `CreateCourseRequest` with FluentValidation `.InclusiveBetween((short)54, (short)90)`.
  * Insert `course_par` and return `CoursePar` on `CreateCourseResponse`.
* **`GetCourseByIdEndpoint.cs` & `SearchCoursesEndpoint.cs`:**
  * Include `c.course_par AS CoursePar` in `SELECT` and response DTOs.
* *(Optional)* **`UpdateCourseEndpoint.cs` (`PUT /api/courses/{CourseId:guid}`, Admin-only):**
  * Allow System Admins to update an existing course's `name`, `cthHoleNumber`, or `coursePar` (so you can adjust any existing production course from the default `72` to `70` or `71` in the UI without touching SQL).

### 3.2 Round Endpoints (`Endpoints/Rounds/`)
* **`GetRoundByIdEndpoint.cs`:**
  * Include `c.course_par AS CoursePar` on `GetRoundByIdResponse` (right alongside `CourseCthHoleNumber`).

### 3.3 Year-End Report (`Services/ReportService.cs` & `YearEndReportBuilder.cs`)
* Include `c.course_par AS CoursePar` in `ReportRoundRow`.
* **Best Score of the Year (`BestSingleRoundDto`):**
  * Add `short CoursePar` and `int ScoreVsPar` (`Score - CoursePar`) so the trophy card can render **`62 (-10)`** and break or rank cross-course scores accurately.
* **Player & Group Averages:**
  * Keep raw stroke average (`AvgScorePerRound`, e.g., `68.50`) **and** provide real relative-to-par diff (`AvgVsParPerRound = Score - CoursePar`, e.g., `-3.50`) so the table can display **`68.50 (-3.50)`**.

---

## 4. Frontend (`TeeTimeTally.Web`) Changes

1. **Shared Formatter in `src/lib/format.ts`:**
   ```ts
   export function formatVsPar(diff: number | null | undefined, digits = 0): string {
     if (diff === null || diff === undefined || Number.isNaN(diff)) return '—';
     if (Math.abs(diff) < 0.005) return 'E';
     const formatted = digits > 0 ? Math.abs(diff).toFixed(digits) : String(Math.round(Math.abs(diff)));
     return diff > 0 ? `+${formatted}` : `-${formatted}`;
   }
   ```
2. **Courses Views (`CoursesIndexView.vue`, `CourseOverviewView.vue`, `CreateCourseView.vue`):**
   * Show `Par 72` column in the courses table and overview card.
   * Add a `Course Par` numeric input (defaulting to `72`, range `54–90`) on `CreateCourseView.vue` (and edit support on `CourseOverviewView.vue` for Admins).
3. **Scorecard (`Scorecard.vue` & `RoundOverviewView.vue`):**
   * Show `Par {{ round.coursePar }} · CTH Hole {{ round.courseCthHoleNumber }}` in the round summary bar.
   * In the Scorecard `Total` column, once a team has completed all 18 holes, display **`66 (-6)`** (or `72 (E)`).
4. **Year-End Report (`GroupYearEndReport.vue`):**
   * **Best Score Trophy Card:** Display **`61 (-11)`** in Masters Gold next to the winning partners.
   * **Group Summary & Player Standings:** Display **`68.40 (-3.60)`** for average round score.

---

## 5. Acceptance Criteria
- [ ] Migration adds `course_par SMALLINT NOT NULL DEFAULT 72` to `courses` without affecting existing rows.
- [ ] Admins can set `coursePar` when creating (or editing) a course.
- [ ] Completed 18-hole team totals on the Scorecard show both raw strokes and `(+/-)` relative to `coursePar`.
- [ ] The Year-End Report trophy card and player standings show both raw score and relative-to-par (`E`, `-4`, `+2`).
- [ ] xUnit tests in `YearEndReportBuilderTests.cs` cover mixed-par (`Par 70` vs `Par 72`) rounds in the same season.
