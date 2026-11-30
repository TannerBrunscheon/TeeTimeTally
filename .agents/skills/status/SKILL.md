---
name: status
description: >-
  Report where TeeTimeTally stands — current git branch and open PRs, local Docker Compose
  containers, Railway test environment deployment status, and open proposals — read-only.
---

# Project Status

Give a concise, accurate status snapshot of TeeTimeTally without modifying any files.

## Workflow

1. **Git & PRs:** Run `git status -s`, `git branch -a`, and `gh pr list --repo TannerBrunscheon/TeeTimeTally --state open`.
2. **Local Docker Stack:** Run `docker compose -f build/docker-compose.yaml ps -a` (if Docker is running).
3. **Railway `test` (strictly read-only, `--environment test` only):** Check `railway deployment list --service API --environment test --limit 2`, `Vue`, and `Flyway`.
4. **Proposals & Docs:** List `docs/proposals/*.md` and note what is implemented vs. proposed.
5. **Report** concisely in under 25 lines with recommended next action.
