# Engineering Standards — TeeTimeTally

Full sub-project checklists live in [`TeeTimeTally.API/AGENTS.md`](../../TeeTimeTally.API/AGENTS.md) and [`TeeTimeTally.Web/AGENTS.md`](../../TeeTimeTally.Web/AGENTS.md).

## Core vs. Boundary Separation (Logic Sovereignty)
- **Core (Pure Domain Logic — Zero DB/HTTP I/O):**
  - Backend: `TeeTimeTally.API/Services/RoundPayoutCalculator.cs`, `FinancialValidationService.cs`, `YearEndReportBuilder.cs` (tested in `TeeTimeTally.Tests/` with xUnit).
  - Frontend: `TeeTimeTally.Web/src/lib/format.ts` and pure view-model helpers (e.g., future `src/lib/skins.ts`).
- **Boundary (I/O, Persistence, Transport, UI):**
  - Backend: `TeeTimeTally.API/Endpoints/**` (FastEndpoints + FluentValidation + Dapper/Npgsql), `Auth/**`, `Program.cs`, `ReportService.cs`.
  - Frontend: `TeeTimeTally.Web/src/api/*.ts`, `src/lib/api.ts`, `src/stores/currentUser.ts`, `src/views/**`, `src/components/**`.

## Backend Rules (`.NET 10 LTS`)
- Target `net10.0`, `<Nullable>enable</Nullable>`, `<TreatWarningsAsErrors>True</TreatWarningsAsErrors>`.
- Centralize all NuGet versions in `Directory.Packages.props` — never put `Version="..."` in a `.csproj`.
- Strongly typed Dapper records/DTOs only (no `dynamic`).
- Backward-compatible numbered Flyway migrations in `TeeTimeTally.Database/migrations/V<N>__<slug>.sql` (no `DELETE` or seed statements; local dev seed lives in `TeeTimeTally.Database/seeds/R__local_seed.sql`).

## Frontend Rules (`Vue 3` + `TypeScript` + `Bootstrap 5`)
- Use `<script setup lang="ts">`, no `any`, and pass both `npm run lint:oxlint` and `npm run build` (`vue-tsc --build` + `vite build`).
- Route API requests through `apiFetch<T>` in `src/lib/api.ts` and thin modules in `src/api/*.ts`.
- Use shared formatters in `src/lib/format.ts` and `usePagination` + `PaginationFooter.vue`.
- Preserve the **Augusta National Design System** (`src/assets/theme.css`: `--augusta-green`, `--augusta-pine`, `--augusta-sage`, `--masters-gold`, `--clubhouse-cream`, `Playfair Display`, `tabular-nums`).
- Avoid `window.alert`; use inline Bootstrap alerts or modals.
