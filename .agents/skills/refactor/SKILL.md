---
name: refactor
description: >-
  Carry out a behaviour-preserving refactor across TeeTimeTally.API, TeeTimeTally.Tests,
  and TeeTimeTally.Web (renames, moving components, extracting shared helpers, typing
  Dapper queries, updating API contracts) safely and in verified batches.
---

# Refactor

A refactor changes structure, not behaviour. Never mix a feature addition or bug fix into the same change.

## Workflow

1. **Scope it:** Search across `TeeTimeTally.API`, `TeeTimeTally.Tests`, `TeeTimeTally.Web/src`, and `docs/` for all references: FastEndpoints routes, Dapper SQL aliases, DTO property names (JSON camelCase in TS models vs. PascalCase in C#), Pinia stores, router names, and tests.
2. **Confirm behaviour preservation:** Verify API JSON contracts and UI behavior remain identical unless explicitly part of the refactor.
3. **Apply in batches:** Group related changes (e.g., API contract extraction first, then Web consumers).
4. **Verify after each batch:**
   * `dotnet test TeeTimeTally.sln` (0 warnings, 0 errors)
   * `npm --prefix TeeTimeTally.Web run lint:oxlint && npm --prefix TeeTimeTally.Web run build`
5. **Report:** Summarize what changed, file/site counts, and exact verification results.
