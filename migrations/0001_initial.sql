-- Double Speak (Mentis Labs) · Cloudflare D1 Schema
-- Progression persistence, custom reframes, belief audits, and Proxmox live-sparring job queue

CREATE TABLE IF NOT EXISTS user_progress (
  profile_id TEXT PRIMARY KEY,
  xp INTEGER NOT NULL DEFAULT 0,
  streak_days INTEGER NOT NULL DEFAULT 1,
  last_active_date TEXT NOT NULL,
  sound_enabled INTEGER NOT NULL DEFAULT 1,
  completed_chapters_json TEXT NOT NULL DEFAULT '[]',
  completed_labs_json TEXT NOT NULL DEFAULT '[]',
  pattern_mastery_json TEXT NOT NULL DEFAULT '{}',
  bosses_defeated_json TEXT NOT NULL DEFAULT '[]',
  nlp_modules_json TEXT NOT NULL DEFAULT '{}',
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS custom_reframes (
  id TEXT PRIMARY KEY,
  profile_id TEXT NOT NULL,
  belief_a TEXT NOT NULL,
  connector TEXT NOT NULL,
  belief_b TEXT NOT NULL,
  pattern_id TEXT NOT NULL,
  reframe_text TEXT NOT NULL,
  notes TEXT DEFAULT '',
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_custom_reframes_profile
  ON custom_reframes(profile_id, created_at DESC);

CREATE TABLE IF NOT EXISTS belief_audits (
  id TEXT PRIMARY KEY,
  profile_id TEXT NOT NULL,
  audit_type TEXT NOT NULL,
  subject TEXT NOT NULL,
  payload_json TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_belief_audits_profile
  ON belief_audits(profile_id, created_at DESC);

-- Pull-based secure job queue for Proxmox Linux VM live sparring worker (zero inbound ports!)
CREATE TABLE IF NOT EXISTS spar_jobs (
  id TEXT PRIMARY KEY,
  profile_id TEXT NOT NULL,
  session_id TEXT NOT NULL,
  boss_id TEXT NOT NULL,
  user_message TEXT NOT NULL,
  history_json TEXT NOT NULL,
  context_json TEXT NOT NULL DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'pending',
  reply_json TEXT,
  error_text TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_spar_jobs_status
  ON spar_jobs(status, created_at ASC);
