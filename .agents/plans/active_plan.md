---
phase: architect
step: 4_active_plan
status: complete
timestamp: 2027-01-01T17:02:00-06:00
source: .agents/plans/03_slices.md
issue: 115
slice: 4
---

## Problem Statement
`TeeTimeTally.Web/src/models/*.ts` currently contains hand-maintained TypeScript copies of backend `.NET 10` DTOs. Renaming, removing, or retyping a backend response field silently breaks the SPA at runtime instead of failing `npm run build`.

## Proposed Solution
1. **Build-Time OpenAPI Export (`.NET 10`):**
   - Add `Microsoft.Extensions.ApiDescription.Server` (centralized in `Directory.Packages.props`, `PrivateAssets="all"` in `TeeTimeTally.API.csproj`).
   - Configure opt-in OpenAPI document generation (`OpenApiGenerateDocumentsOnBuild` enabled when `-p:GenerateOpenApi=true`, outputting `TeeTimeTally.Web/openapi.json`) so normal builds and Docker image builds stay fast while `scripts/export-openapi.mjs` (or `.sh`) exports the live document deterministically using a dummy `DBConnectionString` (never connects to Postgres).
2. **`openapi-typescript` Type Generation:**
   - Install `openapi-typescript` as a `devDependency` in `TeeTimeTally.Web/package.json`.
   - Add `generate:types` (`openapi-typescript openapi.json -o src/models/generated/api-schema.d.ts`) and `check:types` (regenerates to a temp file and diffs against the committed `src/models/generated/api-schema.d.ts`).
3. **Thin Model Re-Exports/Aliases (`TeeTimeTally.Web/src/models/*.ts`):**
   - Update `course.ts`, `financials.ts`, `golfer.ts`, `group.ts`, `reports.ts`, and `round.ts` to alias emitted `components['schemas'][...]` types from `./generated/api-schema` wherever the OpenAPI document emits them, preserving all existing exported TypeScript type names so Vue components need zero churn.
4. **CI Drift Check:**
   - Run `npm run check:types` inside the `web` job of `.github/workflows/build.yml` so schema/typegen drift fails CI immediately.

## Affected Documents
- None in Slice 4 (docs sync runs in Slice 5 per `03_slices.md`).

## Affected Code Files
- Modify:
  - `Directory.Packages.props`
  - `TeeTimeTally.API/TeeTimeTally.API.csproj`
  - `TeeTimeTally.Web/package.json` & `TeeTimeTally.Web/package-lock.json`
  - `TeeTimeTally.Web/src/models/course.ts`
  - `TeeTimeTally.Web/src/models/financials.ts`
  - `TeeTimeTally.Web/src/models/golfer.ts`
  - `TeeTimeTally.Web/src/models/group.ts`
  - `TeeTimeTally.Web/src/models/reports.ts`
  - `TeeTimeTally.Web/src/models/round.ts`
  - `.github/workflows/build.yml`
- Add:
  - `scripts/export-openapi.mjs`
  - `TeeTimeTally.Web/openapi.json`
  - `TeeTimeTally.Web/src/models/generated/api-schema.d.ts`

## Step-by-Step Implementation
1. Cut branch `refactor/115-s4-openapi-typegen` (already checked out, stacked on Slice 3 PR `#134`).
2. Add `Microsoft.Extensions.ApiDescription.Server` to `Directory.Packages.props` and `TeeTimeTally.API.csproj` with opt-in `GenerateOpenApi` MSBuild condition.
3. Add `scripts/export-openapi.mjs` and run it to generate `TeeTimeTally.Web/openapi.json`.
4. Install `openapi-typescript` in `TeeTimeTally.Web`, add `generate:types` and `check:types` scripts, and generate `src/models/generated/api-schema.d.ts`.
5. Convert `src/models/*.ts` to thin aliases over `components['schemas']` for all emitted schemas (preserving exported names for zero component churn).
6. Wire `npm run check:types` into `.github/workflows/build.yml`.
7. Verify `dotnet build TeeTimeTally.sln --no-restore`, `dotnet test TeeTimeTally.sln --no-build`, `npm --prefix TeeTimeTally.Web run check:types`, `lint:oxlint`, and `build`.

## Verification Strategy
- `TeeTimeTally.Web/openapi.json` exists and contains TeeTimeTally API paths and component schemas.
- `TeeTimeTally.Web/src/models/generated/api-schema.d.ts` exists and `npm --prefix TeeTimeTally.Web run check:types` exits `0`.
- `npm --prefix TeeTimeTally.Web run lint:oxlint && npm --prefix TeeTimeTally.Web run build` passes with zero errors.
- `dotnet build TeeTimeTally.sln --no-restore && dotnet test TeeTimeTally.sln --no-build` passes with zero warnings.
