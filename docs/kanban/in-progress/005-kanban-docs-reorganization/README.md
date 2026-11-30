# 005 — Kanban Docs Reorganization

> **Status:** In Progress (`develop` / Dev)

## Summary
Reorganized `docs/` into a numbered folder-based Kanban board under `docs/kanban/{todo,in-progress,done}/` and codified card-movement rules across `AGENTS.md`, `.agents/skills/`, `.agents/agents/pr-reviewer.md`, and `README.md`:
- Moved `modernization-plan.md` and `deployment-plan.md` into `docs/kanban/done/001-platform-modernization-and-deployment/`.
- Added completed (`002`) and active `develop` (`003`–`005`) cards.
- Migrated proposals `01`–`06` into `docs/kanban/todo/006-*` through `011-*`.
- Required every PR to move its card (`todo` $\rightarrow$ `in-progress` for `develop`; `in-progress` $\rightarrow$ `done` for `main`).
