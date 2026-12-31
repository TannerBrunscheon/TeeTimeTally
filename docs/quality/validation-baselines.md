# Validation Baselines — TeeTimeTally

> Updated after verification runs with exact observed command outputs.

## Commands
| Check | Command |
| :--- | :--- |
| Backend build | `dotnet build TeeTimeTally.sln` |
| Backend tests | `dotnet test TeeTimeTally.sln` |
| Frontend lint | `npm --prefix TeeTimeTally.Web run lint:oxlint` |
| Frontend typecheck + build | `npm --prefix TeeTimeTally.Web run build` |

## Latest Baseline (2026-12-31)
| Check | Command | Result |
| :--- | :--- | :--- |
| Backend tests (prebuilt `net10.0`) | `dotnet test TeeTimeTally.Tests/TeeTimeTally.Tests.csproj --no-build` | Passed: 32, Failed: 0, Skipped: 0 (67 ms) |
| Backend build | `dotnet build TeeTimeTally.sln` | Not verified in sandbox (`NuGet.Config` read-only; default SDK `11.0.100` lacks restored `net10.0` targeting pack without restore; SDK `10.0.116` is installed) |
| Frontend lint | `npm --prefix TeeTimeTally.Web run lint:oxlint` | 0 warnings, 0 errors (50 files, 96 rules, 54 ms) |
| Frontend typecheck + build | `npm --prefix TeeTimeTally.Web run build` | `vue-tsc --build` + `vite build` passed (1.76 s, 109 modules) |
