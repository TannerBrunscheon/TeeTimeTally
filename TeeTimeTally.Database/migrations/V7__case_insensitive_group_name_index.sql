-- V7__case_insensitive_group_name_index.sql
-- Makes active group name uniqueness case-insensitive so duplicate detection in Postgres
-- matches the pre-existing LOWER(name) behavior after removing DB queries from FluentValidation (#115).

DROP INDEX IF EXISTS idx_groups_unique_active_name;

CREATE UNIQUE INDEX idx_groups_unique_active_name
    ON groups (LOWER(name))
    WHERE is_deleted = FALSE;
