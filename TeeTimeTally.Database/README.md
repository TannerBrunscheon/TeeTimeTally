# TeeTimeTally.Database

Database migrations and seeds for TeeTimeTally.

Run with your preferred Flyway or psql command. Migrations live in the `migrations/` folder and seeds in `seeds/`.

Important:
- `V2__year_end_report_views.sql` adds materialized views used by the reporting service. These views need refreshing after new rounds are finalized; the API triggers refreshes asynchronously and a background refresher periodically refreshes them.

## Local seed data (`seeds/seed.sql`)

**Local/test only. It deletes all existing rows first. Never run it against production.**

```bash
docker exec -i teetimetally_db_local psql -U teetimetallyuser -d teetimetallydb -v ON_ERROR_STOP=1 < TeeTimeTally.Database/seeds/seed.sql
```

All golfers are seeded with `auth0_user_id = NULL`; on first login the API links the Auth0 account by email.

| Email | Role in seed |
| :--- | :--- |
| `secritagentman@gmail.com` | System Admin (also Scorer of "Secret Agent's Skins Game") |
| `tannerbrunscheon@gmail.com` | System Admin (Scorer of "Weekend Warriors") |
| `admin@teetimetally.com` | Standard User: non-scorer member of "Weekend Warriors" and "Thursday Skins Crew" only |
