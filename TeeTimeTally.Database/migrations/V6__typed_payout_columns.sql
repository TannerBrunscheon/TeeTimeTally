-- V6__typed_payout_columns.sql
-- Adds first-class DECIMAL(10, 2) payout columns to round_payout_summary so reporting and
-- round-detail queries no longer cast JSONB text. Retains `breakdown` JSONB in sync for
-- expand/contract rollout safety and extensible future metadata.

ALTER TABLE round_payout_summary
    ADD COLUMN IF NOT EXISTS skins_winnings DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    ADD COLUMN IF NOT EXISTS cth_winnings DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    ADD COLUMN IF NOT EXISTS overall_winnings DECIMAL(10, 2) NOT NULL DEFAULT 0.00;

UPDATE round_payout_summary
SET skins_winnings = ROUND(COALESCE((breakdown ->> 'SkinsWinnings')::numeric, 0), 2),
    cth_winnings = ROUND(COALESCE((breakdown ->> 'CthWinnings')::numeric, 0), 2),
    overall_winnings = ROUND(COALESCE((breakdown ->> 'OverallWinnings')::numeric, 0), 2)
WHERE breakdown IS NOT NULL;
