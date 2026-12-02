# 015 — Remove Legacy `build/Railway/*.railway.json`

## Goal
Clean up the deprecated `build/Railway/api.railway.json` and `build/Railway/web.railway.json` manifests now that both Railway `test` and `prod` environments are cut over to `.railway/railway.ts` (Card `014`).

## Changes
* Deleted `build/Railway/api.railway.json` and `build/Railway/web.railway.json`.
* Removed the obsolete `*.railway.json` entries from `build.watchPatterns` in [`.railway/railway.ts`](../../../../.railway/railway.ts).
* Updated [`build/README.md`](../../../../build/README.md) to point to `.railway/railway.ts` and `.github/workflows/railway-config.yml`.
* Added `.railway/.cac-migration.json` to [`.gitignore`](../../../../.gitignore) so local Railway cutover/undo snapshots remain untracked.
