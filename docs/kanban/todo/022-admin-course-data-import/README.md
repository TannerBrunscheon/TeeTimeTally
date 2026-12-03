# Proposal 12 — Admin Course Data Import & External Golf Course API Integration

> **Status:** Proposed  
> **Depends On / Synergizes With:** Card `008` (Per-Hole Pars & Course Editing — extends `courses` with hole arrays & `PUT /api/courses/{id}`), Card `011` (Admin Dashboard enhancements), Card `017` (Net Skins stroke indexes), and Card `018` (Flighted Tournaments)  
> **Scope:** `TeeTimeTally.Database` (Flyway migration), `TeeTimeTally.API` (`Services/CourseData/*`, `Endpoints/Admin/Courses/*`, `Endpoints/Courses/*`), `TeeTimeTally.Web` (`AdminDashboardView.vue`, `CourseImportModal.vue`, `src/api/admin.ts`)  
> **Goal:** Expand `/admin` ([AdminDashboardView.vue](../../../../TeeTimeTally.Web/src/views/Admin/AdminDashboardView.vue)) with a **Courses & Data Import** tab that lets System Admins search external golf course databases, preview full hole-by-hole data (pars, stroke indexes/handicaps, tee boxes, yardages, USGA course rating, slope, and GPS coordinates), and either **import a new course** or **enrich an existing course** (e.g., `Maple Hills`) in seconds—with full manual review before saving.

---

## 1. Data Source Evaluation (Verified Public & Developer APIs)

Because TeeTimeTally only needs course lookups **rarely** (Admin-only import/refresh, persisted forever in PostgreSQL), free-tier rate limits are more than sufficient—as long as responses are proxied and cached server-side.

| Provider | Coverage | Free Tier / Pricing | Auth | Key Fields Returned | Best Role |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **[GolfCourseAPI](https://golfcourseapi.com)** (`api.golfcourseapi.com/v1`) | **30,000+ global courses** | **$0/mo** (`35 req/day`); Pro `$9.99/mo` (`10k/day`) | `Authorization: Bearer <KEY>` | `club_name`, `course_name`, `location` (`address`, `city`, `state`, `latitude`, `longitude`), `tees.male`/`female` (`tee_name`, `course_rating`, `slope_rating`, `bogey_rating`), per-hole `par`, `yardage`, `meters`, `handicap` | **Recommended Primary** (richest scorecard + ratings + GPS on free tier) |
| **[GolfCore](https://golfcore.org)** (`api.golfcore.org/v1`) | Global + strong US/UK coverage | **$0/mo** (`500 req/mo`, `10 req/min`); Starter `$10/mo` (`10k/mo`) | `Authorization: Bearer gc_live_...` | `GET /v1/courses?q=&region=&city=` + `GET /v1/courses/{slug}`: metadata, tee yardages, `course_rating`, `slope`, per-hole `position`, `par`, `stroke_index`, `yards` | **Recommended Secondary** (clean slug/region filtering & quota endpoint `/v1/usage`) |
| **[OpenGolfAPI](https://opengolfapi.org)** (`api.opengolfapi.org/v1`) | **16,800+ US courses** (ODbL open data) | **Free & open forever** (REST + bulk GeoJSON/CSV releases) | **No API key required** | Course search (`?q=`), state filter (`/courses/state/IA`), address, GPS, community scorecards & tee sets *(some small courses may have partial hole data)* | **Zero-Config Fallback** (works out-of-the-box in local dev/CI with zero secrets) |
| **[USGA NCRDB](https://ncrdb.usga.org)** | Official USGA rated courses | Free web lookup; official GPA API requires affiliate approval | Web only (public) | Official USGA `Course Rating`, `Bogey Rating`, `Slope`, Front/Back-9 ratings per tee | **Manual Verification Link** (deep link from Admin modal to verify official ratings) |

### Why a Provider-Adapter Interface (`ICourseDataProvider`) Is Essential
* External free-tier golf APIs evolve, change rate limits, or miss occasional small-town 9-hole courses.
* By putting a thin **`ICourseDataProvider`** abstraction in `TeeTimeTally.API/Services/CourseData/`, TeeTimeTally can:
  1. Run **`GolfCourseAPIProvider`** (or **`GolfCoreProvider`**) in `test`/`prod` when `CourseData:ApiKey` is configured in Railway env vars.
  2. Automatically fall back to **`OpenGolfApiProvider`** (keyless) when no API key is configured locally, or let an Admin switch provider in the search dropdown if a rural course isn't found in the primary index.
  3. Keep API keys **100% server-side** (never bundled into `TeeTimeTally.Web`).

---

## 2. Critical Edge Case: 9-Hole Courses Played Twice (e.g., Maple Hills)

Small-town courses are very often **9-hole facilities played twice for an 18-hole round**. For example, **Maple Hills Country Club (Tripoli, IA)** is a 9-hole Par 36 course (`5-4-3-4-4-3-4-5-4`, White Tees `3,161` yds, Course Rating `~35.4`, Slope `116`) played as an 18-hole Par 72 loop.

The importer **must** handle 9-hole API responses natively:
* Detect `holes.Count == 9` during import preview and flag the course with `hole_count = 9` (`is_nine_hole_loop = TRUE`).
* Provide a 1-click **"Mirror Front 9 $\rightarrow$ Back 9 (18-Hole Round)"** action that:
  * Copies `hole_pars[1..9]` into `hole_pars[10..18]` (`course_par = 2 * sum(1..9)`).
  * Copies `hole_yardages[1..9]` into `hole_yardages[10..18]` (editable if the course uses separate back-9 tee markers!).
  * Expands 9-hole stroke indexes `1..9` into standard 18-hole odd/even pairs (`2*h - 1` on Front 9, `2*h` on Back 9) while allowing manual tweaks before saving.
* If the API returns incomplete holes (e.g., missing `handicap` / `stroke_index`), leave those cells blank/highlighted in yellow so the Admin fills or confirms them rather than silently writing corrupt data.

---

## 3. What Pulling Course Data Unlocks Across TeeTimeTally

1. **Zero-Friction Per-Hole Pars (Card `008`):** Eliminates manual 18-hole par entry and immediately enables live `Thru N (+/-)`, Eagle/Birdie/Bogey markers, and team Birdie/Par/Bogey counts.
2. **Stroke Indexes & USGA Slope/Rating (Cards `017` & `018`):** Populates `hole_handicaps[18]` for **Net Skins** stroke pops on the hardest holes and stores `course_rating` / `slope_rating` for USGA handicap calculations and Flighted Tournaments.
3. **GPS Coordinates (`latitude`, `longitude`) for Automatic Weather Analytics:** With coordinates saved per course, any future round weather enrichment (e.g., Open-Meteo ERA5 reanalysis, which proved 7-day prior rain & extreme gusts drive Maple Hills' toughest days) works automatically for **every** course in the database—zero hardcoded coordinates!

---

## 4. Database Schema Design (Extends Card `008`)

Building on Card `008`'s `hole_pars SMALLINT[18]`, `course_par SMALLINT`, and `location TEXT` on `courses`, store rich course metadata, default tee data, and provider provenance cleanly:

```sql
ALTER TABLE courses
    ADD COLUMN IF NOT EXISTS hole_pars SMALLINT[] NOT NULL
        DEFAULT ARRAY[4,4,4,4,4,4,4,4,4, 4,4,4,4,4,4,4,4,4]::SMALLINT[],
    ADD COLUMN IF NOT EXISTS course_par SMALLINT NOT NULL DEFAULT 72,
    ADD COLUMN IF NOT EXISTS hole_handicaps SMALLINT[],  -- Stroke Index 1..18 (nullable if unrated)
    ADD COLUMN IF NOT EXISTS hole_yardages SMALLINT[],   -- 18-element array for active/default tee
    ADD COLUMN IF NOT EXISTS hole_count SMALLINT NOT NULL DEFAULT 18
        CHECK (hole_count IN (9, 18)),
    ADD COLUMN IF NOT EXISTS default_tee_name TEXT,      -- e.g. 'White', 'Blue'
    ADD COLUMN IF NOT EXISTS course_rating DECIMAL(4, 1),
    ADD COLUMN IF NOT EXISTS slope_rating SMALLINT CHECK (slope_rating BETWEEN 55 AND 155),
    ADD COLUMN IF NOT EXISTS total_yardage INT,
    ADD COLUMN IF NOT EXISTS city TEXT,
    ADD COLUMN IF NOT EXISTS state TEXT,
    ADD COLUMN IF NOT EXISTS country TEXT DEFAULT 'US',
    ADD COLUMN IF NOT EXISTS latitude DECIMAL(9, 6),
    ADD COLUMN IF NOT EXISTS longitude DECIMAL(9, 6),
    ADD COLUMN IF NOT EXISTS external_provider TEXT,     -- 'GolfCourseAPI' | 'GolfCore' | 'OpenGolfAPI' | NULL
    ADD COLUMN IF NOT EXISTS external_course_id TEXT,    -- Provider-specific ID/slug for re-sync
    ADD COLUMN IF NOT EXISTS tees_json JSONB,            -- Full imported tee sets (Blue/White/Red/etc.)
    ADD COLUMN IF NOT EXISTS last_synced_at TIMESTAMPTZ;

CREATE UNIQUE INDEX IF NOT EXISTS idx_courses_external_ref
    ON courses (external_provider, external_course_id)
    WHERE external_provider IS NOT NULL AND external_course_id IS NOT NULL AND is_deleted = FALSE;
```

* **`tees_json JSONB`:** Preserves *all* imported tee sets (e.g., Blue, White, Gold, Red — male & female ratings/slopes/yardages) so the Admin can switch the course's default tee later without making another external API call, while keeping `hole_pars`, `hole_handicaps`, and `hole_yardages` flattened on `courses` for fast scorecard queries!

---

## 5. Backend (`TeeTimeTally.API`) Design

### 5.1 Provider Abstraction (`TeeTimeTally.API/Services/CourseData/`)
```csharp
public sealed record ExternalCourseSearchResult(
    string Provider,
    string ExternalId,
    string ClubName,
    string CourseName,
    string? City,
    string? State,
    string? Country,
    int TeeCount
);

public sealed record ExternalHoleData(
    short HoleNumber,
    short? Par,
    short? Yardage,
    short? StrokeIndex
);

public sealed record ExternalTeeSet(
    string TeeName,
    string Gender,          // "Male" | "Female" | "Mixed"
    decimal? CourseRating,
    short? SlopeRating,
    int? TotalYardage,
    short? TotalPar,
    List<ExternalHoleData> Holes
);

public sealed record ExternalCourseDetail(
    string Provider,
    string ExternalId,
    string ClubName,
    string CourseName,
    string? Address,
    string? City,
    string? State,
    string? Country,
    decimal? Latitude,
    decimal? Longitude,
    List<ExternalTeeSet> Tees
);

public interface ICourseDataProvider
{
    string ProviderName { get; }
    Task<List<ExternalCourseSearchResult>> SearchAsync(string query, string? state, CancellationToken ct);
    Task<ExternalCourseDetail?> GetByIdAsync(string externalId, CancellationToken ct);
}
```

### 5.2 Server-Side Caching & Quota Guardrails
* Register typed `HttpClient`s with a `10s` timeout and `IMemoryCache` (`24h` sliding cache on search queries and course details) so an Admin previewing multiple tee boxes never burns extra free-tier requests (`35/day` on GolfCourseAPI / `500/mo` on GolfCore).
* Configuration via standard ASP.NET Core options (`CourseDataSettings` in `appsettings.json` + Railway secret `CourseData__ApiKey`):
  ```json
  "CourseData": {
    "PrimaryProvider": "GolfCourseAPI",
    "ApiKey": "",
    "FallbackProvider": "OpenGolfAPI"
  }
  ```
* If `PrimaryProvider` returns `429 Too Many Requests`, `401`, or lacks a key, automatically fall back to `OpenGolfAPI` and surface a non-blocking banner indicating which provider answered.

### 5.3 Admin Endpoints (`[Authorize(Policy = AuthPolicies.AdminOnly)]`)
1. **`GET /api/admin/courses/external/search?q={query}&state={state}&provider={optional}`:**
   * Searches the external course provider (cached) and flags any results already linked in local `courses` (`ExistingCourseId`).
2. **`GET /api/admin/courses/external/{provider}/{externalId}`:**
   * Fetches full tee sets, hole pars/yardages/stroke indexes, ratings, and coordinates for preview inside the Admin import modal.
3. **`POST /api/admin/courses/import`:**
   * Accepts the Admin-reviewed payload (including chosen tee set, optional 9-hole loop mirroring, `CthHoleNumber`, and any manual hole overrides):
     * If `TargetCourseId` is `null` $\rightarrow$ **creates** a new `courses` record.
     * If `TargetCourseId` is provided $\rightarrow$ **enriches / updates** that existing course in place (preserving `id` and all historical `rounds` FKs!) and sets `external_provider`, `external_course_id`, `tees_json`, and `last_synced_at = NOW()`.

---

## 6. Frontend UX — Expanding `/admin` (`AdminDashboardView.vue`)

Upgrade [AdminDashboardView.vue](../../../../TeeTimeTally.Web/src/views/Admin/AdminDashboardView.vue) with clean Bootstrap nav tabs: **`👥 Golfers`** (existing) | **`⛳ Courses & Data Import`** (new).

```text
┌────────────────────────────────────────────────────────────────────────────┐
│ Admin Dashboard                                                            │
│ [ 👥 Golfers (32) ]   [ ⛳ Courses & Data Import (3) ]                     │
├────────────────────────────────────────────────────────────────────────────┤
│ Local Courses                                 [ ☁️ Import Course from API ] │
│ ────────────────────────────────────────────────────────────────────────── │
│ Course             │ Par │ Holes │ Rating / Slope │ Source        │ Action │
│ Maple Hills        │  72 │  9×2  │  35.4 / 116    │ Not Linked    │ [Sync] │
│ Waverly Municipal  │  72 │  18   │  70.8 / 124    │ GolfCourseAPI │ [Edit] │
└────────────────────────────────────────────────────────────────────────────┘

┌─ Import / Enrich Course Modal ─────────────────────────────────────────────┐
│ Search External Catalog: [ Maple Hills             ] State: [IA] [Search]  │
│ Provider: [ GolfCourseAPI (Primary) ▼ ]     [ ↗ Verify on USGA NCRDB ]     │
│                                                                            │
│ Selected: Maple Hills Country Club — Tripoli, IA (42.8069, -92.2574)       │
│ Tee Set:  [ White (Men · 3,161 yds · 35.4 / 116) ▼ ]  [✓] Loop 9×2 → 18    │
│ Action:   (●) Enrich Existing: [ Maple Hills ▼ ]   ( ) Create New Course   │
│                                                                            │
│ Preview & Edit Holes (CTH Hole: [ Hole 3 (Par 3 ★) ▼ ])                    │
│ Hole │  1   2   3★  4   5   6★  7   8   9 │ OUT │ 10..18 │ IN │ TOT        │
│ Par  │ [5] [4] [3] [4] [4] [3] [4] [5] [4]│  36 │  ...   │ 36 │  72        │
│ Yds  │ 527 336 184 330 428 138 320 474 424│3161 │  ...   │3161│6322        │
│ HCP  │ [1] [7] [15][11][3] [17][13][5] [9]│     │  ...   │    │            │
│                                                                            │
│                                     [ Cancel ]  [ 💾 Save & Link Course ]  │
└────────────────────────────────────────────────────────────────────────────┘
```

### UX Safety Guardrails
* **Always Preview Before Save:** External data populates editable inputs—Admins can fix any missing or inaccurate hole par/handicap/yardage and choose the `CTH Hole` (with Par-3s badged `★`) before writing to Postgres.
* **Enrich Without Breaking History:** Clicking **`Sync`** on an existing course like `Maple Hills` opens the modal pre-filled with that course name and `Enrich Existing` selected, updating pars, ratings, and GPS coordinates in place while keeping every historical round intact.
* **Graceful Empty/Missing States:** If a rural course isn't in any external API, a 1-click **"Switch to Manual Entry"** button drops directly into the editable 18-hole matrix (`Card 008`)—never dead-ending the Admin.

---

## 7. Acceptance Criteria
- [ ] `ICourseDataProvider` abstraction ships with `GolfCourseAPIProvider` (primary, `Bearer` key from server config) and `OpenGolfApiProvider` (keyless fallback), both using typed `HttpClient` + `24h` `IMemoryCache`.
- [ ] API keys remain strictly server-side (`CourseData__ApiKey` env var); zero external API keys are exposed to `TeeTimeTally.Web`.
- [ ] `/admin` adds a **Courses & Data Import** tab (`AdminOnly`) where System Admins can search external courses, pick a tee box, preview/edit all 18 holes (including automatic `9×2` looping for 9-hole courses like Maple Hills), and either create a new course or enrich an existing course without breaking historical `rounds` references.
- [ ] Flyway migration stores `hole_pars`, `hole_handicaps`, `hole_yardages`, `hole_count`, `course_rating`, `slope_rating`, `city`/`state`, `latitude`/`longitude`, `tees_json`, and `(external_provider, external_course_id)` cleanly with backward-compatible defaults.
- [ ] Unit tests in `TeeTimeTally.Tests/` cover JSON deserialization for both 18-hole and 9-hole courses (including missing stroke indexes / ratings), 9-hole-to-18-hole mirroring, cache hits, and automatic provider fallback on `429` or missing API key.
