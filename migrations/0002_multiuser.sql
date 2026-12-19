-- Double Speak (Mentis Labs) · Migration 0002: Multi-user accounts, sessions, and lesson exit-resume checkpoints

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  avatar_id TEXT NOT NULL DEFAULT 'diamond',
  password_hash TEXT NOT NULL,
  password_salt TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS sessions (
  token TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);

CREATE TABLE IF NOT EXISTS player_state (
  user_id TEXT PRIMARY KEY,
  xp INTEGER NOT NULL DEFAULT 0,
  streak_days INTEGER NOT NULL DEFAULT 1,
  last_active_date TEXT NOT NULL,
  sound_enabled INTEGER NOT NULL DEFAULT 1,
  completed_stages_json TEXT NOT NULL DEFAULT '[]',
  stage_checkpoints_json TEXT NOT NULL DEFAULT '{}',
  move_mastery_json TEXT NOT NULL DEFAULT '{}',
  bosses_defeated_json TEXT NOT NULL DEFAULT '[]',
  total_correct INTEGER NOT NULL DEFAULT 0,
  total_answered INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL
);
