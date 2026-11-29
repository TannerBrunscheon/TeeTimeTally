-- BUG-4: These materialized views were never queried by ReportService and were refreshed
-- on every round finalization for no benefit. Year-end reports now query the base tables directly.
DROP MATERIALIZED VIEW IF EXISTS mv_round_player_diffs;
DROP MATERIALIZED VIEW IF EXISTS mv_round_team_diffs;
