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
| Backend restore + build | `dotnet restore TeeTimeTally.sln && dotnet build TeeTimeTally.sln --no-restore` | Build succeeded: 0 warnings, 0 errors (3.29 s; `NU1903` fixed via `Microsoft.Bcl.Cryptography` `10.0.16`) |
| Backend tests | `dotnet test TeeTimeTally.sln --no-build` | Passed: 34, Failed: 0, Skipped: 0 (71 ms) |
| Frontend lint | `npm --prefix TeeTimeTally.Web run lint:oxlint` | 0 warnings, 0 errors (50 files, 96 rules, 19 ms) |
| Frontend typecheck + build | `npm --prefix TeeTimeTally.Web run build` | `vue-tsc --build` + `vite build` (`vite v8.4.6`) passed (582 ms, 100 modules) |
