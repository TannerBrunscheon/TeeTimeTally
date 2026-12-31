# AGENTS.md — Compatibility Pointer

> **LFE Repository:** Canonical AI-agent rules live in [`.agents/GUIDE.md`](.agents/GUIDE.md) and live session state lives in [`.agents/pipeline_status.md`](.agents/pipeline_status.md). Run `/lfe-boot` at session start before making edits.

## Quick Verification & Dev Commands

| Task | Command |
| :--- | :--- |
| Backend build | `dotnet build TeeTimeTally.sln` |
| Backend tests | `dotnet test TeeTimeTally.sln` |
| Frontend lint | `npm --prefix TeeTimeTally.Web run lint:oxlint` |
| Frontend typecheck + build | `npm --prefix TeeTimeTally.Web run build` |
| GitHub Issue Board | `python3 .agents/scripts/gh_project.py board` |
| Local DB + Flyway seed | `docker compose -f build/docker-compose.yaml up -d db flyway` |
| Full local stack | `docker compose -f build/docker-compose.yaml up --build` |

## Sub-Project Rules & Documentation Hub
- **Library Floor Map:** [docs/README.md](docs/README.md) · **Canonical Glossary:** [docs/glossary.md](docs/glossary.md)
- **Backend `.NET 10` rules:** [TeeTimeTally.API/AGENTS.md](TeeTimeTally.API/AGENTS.md)
- **Frontend `Vue 3` rules:** [TeeTimeTally.Web/AGENTS.md](TeeTimeTally.Web/AGENTS.md)
- **Database migrations:** [TeeTimeTally.Database/README.md](TeeTimeTally.Database/README.md)
