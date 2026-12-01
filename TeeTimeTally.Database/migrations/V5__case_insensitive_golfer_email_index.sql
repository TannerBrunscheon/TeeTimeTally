-- Fail early with a clear error if active case-insensitive email duplicates already exist
DO $$
BEGIN
    IF EXISTS (
        SELECT 1
        FROM golfers
        WHERE is_deleted = FALSE AND email IS NOT NULL
        GROUP BY LOWER(email)
        HAVING COUNT(*) > 1
    ) THEN
        RAISE EXCEPTION 'Cannot create case-insensitive idx_golfers_unique_active_email: duplicate active emails exist ignoring case.';
    END IF;
END $$;

-- Replace case-sensitive active golfer email index with case-insensitive partial unique index
DROP INDEX IF EXISTS idx_golfers_unique_active_email;
CREATE UNIQUE INDEX IF NOT EXISTS idx_golfers_unique_active_email
    ON golfers (LOWER(email))
    WHERE is_deleted = FALSE AND email IS NOT NULL;
