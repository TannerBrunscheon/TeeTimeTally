---
phase: builder
step: builder
status: complete
timestamp: 2027-01-01T17:07:00-06:00
source: .agents/plans/active_plan.md
slice: 4
---

## Files Touched
- Modified `Directory.Packages.props` & `TeeTimeTally.API/TeeTimeTally.API.csproj`: Added `Microsoft.Extensions.ApiDescription.Server` (`10.0.16`, `PrivateAssets="all"`) with opt-in `GenerateOpenApi=true` MSBuild export writing `TeeTimeTally.Web/openapi.json`.
- Modified `TeeTimeTally.API/Program.cs`: Added OpenAPI schema transformer stripping `JsonSchemaType.String` from numeric schemas (`integer`/`number`) so emitted OpenAPI types match JSON output instead of `number | string`.
- Added `scripts/export-openapi.mjs`: Exports `TeeTimeTally.Web/openapi.json` and runs `generate:types`.
- Modified `TeeTimeTally.Web/package.json` & `package-lock.json`: Added `openapi-typescript`, `generate:types`, and `check:types`.
- Added `TeeTimeTally.Web/openapi.json` (24 paths, 74 schemas across 31 FastEndpoints) & `TeeTimeTally.Web/src/models/generated/api-schema.d.ts`.
- Converted `TeeTimeTally.Web/src/models/{course,financials,golfer,group,reports,round}.ts` to thin aliases over `components['schemas']`. Zero Vue component files modified.
- Modified `.github/workflows/build.yml`: Added `npm run check:types` drift gate to the `web` job.

## Plan Adherence
- All `active_plan.md` items implemented? Yes.
