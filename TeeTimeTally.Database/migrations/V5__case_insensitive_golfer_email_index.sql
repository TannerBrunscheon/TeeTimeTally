-- Replace case-sensitive active golfer email index with case-insensitive partial unique index
DROP INDEX IF EXISTS idx_golfers_unique_active_email;
CREATE UNIQUE INDEX IF NOT EXISTS idx_golfers_unique_active_email
    ON golfers (LOWER(email))
    WHERE is_deleted = FALSE AND email IS NOT NULL;
