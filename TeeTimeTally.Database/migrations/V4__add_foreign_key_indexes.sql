-- Add B-tree indexes for frequently queried foreign-key columns.
CREATE INDEX IF NOT EXISTS idx_group_members_golfer_id
    ON group_members (golfer_id);

CREATE INDEX IF NOT EXISTS idx_rounds_group_status_date
    ON rounds (group_id, status, round_date DESC)
    WHERE is_deleted = FALSE;

CREATE INDEX IF NOT EXISTS idx_round_teams_round_id
    ON round_teams (round_id)
    WHERE is_deleted = FALSE;

CREATE INDEX IF NOT EXISTS idx_round_participants_round_id
    ON round_participants (round_id);

CREATE INDEX IF NOT EXISTS idx_round_participants_golfer_id
    ON round_participants (golfer_id);

CREATE INDEX IF NOT EXISTS idx_round_scores_round_id
    ON round_scores (round_id);
