# TeeTimeTally.Database

Database migrations and seeds for TeeTimeTally.

Run with your preferred Flyway or psql command. Migrations live in the `migrations/` folder and seeds in `seeds/`.

Important:
- `V2__year_end_report_views.sql` adds materialized views used by the reporting service. These views need refreshing after new rounds are finalized; the API triggers refreshes asynchronously and a background refresher periodically refreshes them.

## Local seed data (`seeds/R__local_seed.sql`)

Applied **automatically** by the local `docker compose` Flyway service as a *repeatable* migration, right after the schema migrations:

```bash
docker compose -f build/docker-compose.yaml up -d db flyway
```

- Only the local compose file mounts `seeds/` (`FLYWAY_LOCATIONS=filesystem:/flyway/sql,filesystem:/flyway/seeds`). The Railway Flyway image copies `migrations/` only, so `test` and production never see it.
- The script `DELETE`s all rows and has a guard that aborts unless the database is `teetimetallydb`.
- It re-runs only when the file's checksum changes. To force a fresh local reset: `docker compose -f build/docker-compose.yaml down -v` then `up -d db flyway`.
- All golfers are seeded with `auth0_user_id = NULL`; on first login the API links the Auth0 account by email.

| Email | Role in seed |
| :--- | :--- |
| `secritagentman@gmail.com` | System Admin (also Scorer of "Secret Agent's Skins Game") |
| `tannerbrunscheon@gmail.com` | System Admin (Scorer of "Weekend Warriors") |
| `admin@teetimetally.com` | Standard User: non-scorer member of "Weekend Warriors" and "Thursday Skins Crew" only |
