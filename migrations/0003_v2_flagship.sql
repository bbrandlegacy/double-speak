-- Double Speak (Mentis Labs) · Migration 0003: Flagship v2 Player State Extensions
-- Additive-only migration safe for existing live Cloudflare D1 databases.
-- Preserves all users, sessions, player_state, custom_reframes, belief_audits, and spar_jobs rows.

ALTER TABLE player_state ADD COLUMN onboarding_completed INTEGER NOT NULL DEFAULT 0;
ALTER TABLE player_state ADD COLUMN active_course_id TEXT NOT NULL DEFAULT 'frame-craft';
ALTER TABLE player_state ADD COLUMN review_queue_json TEXT NOT NULL DEFAULT '[]';

CREATE INDEX IF NOT EXISTS idx_player_state_xp
  ON player_state(xp DESC);
