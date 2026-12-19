import { Hono, type Context } from 'hono';

type WorkerBindings = Env & {
  PROXMOX_WORKER_TOKEN?: string;
};

type AppContext = Context<{ Bindings: WorkerBindings }>;

const app = new Hono<{ Bindings: WorkerBindings }>();

const SESSION_COOKIE_NAME = 'ds_session';
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 60; // 60 days
const PBKDF2_ITERATIONS = 100_000;
const DUMMY_SALT_HEX = '00112233445566778899aabbccddeeff';
const DUMMY_HASH_HEX = '0000000000000000000000000000000000000000000000000000000000000000';

// ─── Global Error Handling & API Security Headers ───────────────────────────

app.use('/api/*', async (c, next) => {
  await next();
  c.header('X-Content-Type-Options', 'nosniff');
  if (!c.res.headers.has('Cache-Control')) {
    c.header('Cache-Control', 'no-store');
  }
});

app.onError((err, c) => {
  console.error('[worker] Unhandled error:', err instanceof Error ? err.message : 'unknown');
  return c.json({ error: 'Internal server error.' }, 500);
});

// ─── Crypto & Cookie Helpers ────────────────────────────────────────────────

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function hexToBytes(hex: string): Uint8Array {
  const clean = hex.length % 2 === 0 ? hex : `0${hex}`;
  const out = new Uint8Array(clean.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = Number.parseInt(clean.slice(i * 2, i * 2 + 2), 16) || 0;
  }
  return out;
}

async function hashPassword(password: string, saltHex?: string): Promise<{ hash: string; salt: string }> {
  const salt = saltHex ? hexToBytes(saltHex) : crypto.getRandomValues(new Uint8Array(16));
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const derived = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations: PBKDF2_ITERATIONS, hash: 'SHA-256' },
    keyMaterial,
    256
  );
  return { hash: bytesToHex(new Uint8Array(derived)), salt: bytesToHex(salt) };
}

async function verifySecret(provided: string | undefined, expected: string | undefined): Promise<boolean> {
  if (!provided || !expected) return false;
  const enc = new TextEncoder();
  const [a, b] = await Promise.all([
    crypto.subtle.digest('SHA-256', enc.encode(provided)),
    crypto.subtle.digest('SHA-256', enc.encode(expected)),
  ]);
  return crypto.subtle.timingSafeEqual(a, b);
}

function generateSessionToken(): string {
  return bytesToHex(crypto.getRandomValues(new Uint8Array(32)));
}

function parseCookie(cookieHeader: string | undefined, name: string): string | null {
  if (!cookieHeader) return null;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    if (key === name) {
      try {
        return decodeURIComponent(part.slice(idx + 1).trim());
      } catch {
        return null;
      }
    }
  }
  return null;
}

function isSecureRequest(c: AppContext): boolean {
  const forwarded = c.req.header('x-forwarded-proto');
  if (forwarded) return forwarded.split(',')[0].trim().toLowerCase() === 'https';
  try {
    return new URL(c.req.url).protocol === 'https:';
  } catch {
    return false;
  }
}

function buildSessionCookie(token: string, isSecure: boolean, maxAgeSeconds = SESSION_TTL_SECONDS): string {
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${maxAgeSeconds}`,
  ];
  if (isSecure) parts.push('Secure');
  return parts.join('; ');
}

function extractBearerToken(c: AppContext): string | undefined {
  const header = c.req.header('authorization');
  if (!header) return undefined;
  const match = header.match(/^Bearer\s+(.+)$/i);
  return match ? match[1].trim() : undefined;
}

// ─── Sanitization & Parsing Helpers ─────────────────────────────────────────

async function readJsonBody<T>(c: AppContext): Promise<T | null> {
  try {
    const data = await c.req.json();
    if (!data || typeof data !== 'object' || Array.isArray(data)) return null;
    return data as T;
  } catch {
    return null;
  }
}

function safeJsonParse<T>(raw: unknown, fallback: T): T {
  if (typeof raw !== 'string' || !raw.trim()) return fallback;
  try {
    const parsed = JSON.parse(raw) as T;
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function sanitizeString(value: unknown, maxLen: number, fallback = ''): string {
  if (typeof value !== 'string') return fallback;
  return value.trim().slice(0, maxLen);
}

function sanitizeIdentifier(value: unknown, maxLen: number, fallback: string): string {
  if (typeof value !== 'string') return fallback;
  const cleaned = value.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, maxLen);
  return cleaned || fallback;
}

function sanitizeStringArray(value: unknown, maxItems: number, maxItemLen: number): string[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of value) {
    if (typeof item !== 'string') continue;
    const cleaned = item.trim().slice(0, maxItemLen);
    if (!cleaned || seen.has(cleaned)) continue;
    seen.add(cleaned);
    out.push(cleaned);
    if (out.length >= maxItems) break;
  }
  return out;
}

function sanitizeNumberRecord(
  value: unknown,
  maxEntries: number,
  minVal: number,
  maxVal: number
): Record<string, number> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  const out: Record<string, number> = {};
  let count = 0;
  for (const [key, rawVal] of Object.entries(value as Record<string, unknown>)) {
    if (count >= maxEntries) break;
    const cleanKey = key.trim().slice(0, 64);
    if (!cleanKey) continue;
    const num = Number(rawVal);
    if (!Number.isFinite(num)) continue;
    out[cleanKey] = Math.max(minVal, Math.min(maxVal, Math.floor(num)));
    count++;
  }
  return out;
}

function sanitizeInt(value: unknown, minVal: number, maxVal: number, fallback: number): number {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(minVal, Math.min(maxVal, Math.floor(num)));
}

// ─── Idempotent Schema Guard (Fresh Local + Live Remote D1 Safe) ────────────

let schemaReadyPromise: Promise<void> | null = null;

async function ensureTables(db: D1Database): Promise<void> {
  if (!schemaReadyPromise) {
    schemaReadyPromise = (async () => {
      await db.batch([
        db.prepare(`CREATE TABLE IF NOT EXISTS users (
          id TEXT PRIMARY KEY,
          username TEXT NOT NULL UNIQUE,
          display_name TEXT NOT NULL,
          avatar_id TEXT NOT NULL DEFAULT 'diamond',
          password_hash TEXT NOT NULL,
          password_salt TEXT NOT NULL,
          created_at TEXT NOT NULL
        )`),
        db.prepare(`CREATE TABLE IF NOT EXISTS sessions (
          token TEXT PRIMARY KEY,
          user_id TEXT NOT NULL,
          expires_at TEXT NOT NULL,
          created_at TEXT NOT NULL
        )`),
        db.prepare(`CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id)`),
        db.prepare(`CREATE TABLE IF NOT EXISTS player_state (
          user_id TEXT PRIMARY KEY,
          xp INTEGER NOT NULL DEFAULT 0,
          streak_days INTEGER NOT NULL DEFAULT 1,
          last_active_date TEXT NOT NULL,
          sound_enabled INTEGER NOT NULL DEFAULT 1,
          onboarding_completed INTEGER NOT NULL DEFAULT 0,
          active_course_id TEXT NOT NULL DEFAULT 'frame-craft',
          completed_stages_json TEXT NOT NULL DEFAULT '[]',
          stage_checkpoints_json TEXT NOT NULL DEFAULT '{}',
          move_mastery_json TEXT NOT NULL DEFAULT '{}',
          review_queue_json TEXT NOT NULL DEFAULT '[]',
          bosses_defeated_json TEXT NOT NULL DEFAULT '[]',
          total_correct INTEGER NOT NULL DEFAULT 0,
          total_answered INTEGER NOT NULL DEFAULT 0,
          updated_at TEXT NOT NULL
        )`),
        db.prepare(`CREATE TABLE IF NOT EXISTS custom_reframes (
          id TEXT PRIMARY KEY,
          profile_id TEXT NOT NULL,
          belief_a TEXT NOT NULL,
          connector TEXT NOT NULL,
          belief_b TEXT NOT NULL,
          pattern_id TEXT NOT NULL,
          reframe_text TEXT NOT NULL,
          notes TEXT DEFAULT '',
          created_at TEXT NOT NULL
        )`),
        db.prepare(
          `CREATE INDEX IF NOT EXISTS idx_custom_reframes_profile ON custom_reframes(profile_id, created_at DESC)`
        ),
        db.prepare(`CREATE TABLE IF NOT EXISTS spar_jobs (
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
        )`),
        db.prepare(`CREATE INDEX IF NOT EXISTS idx_spar_jobs_status ON spar_jobs(status, created_at ASC)`),
      ]);

      // Safe additive column guards for existing remote D1 databases before migration 0003 runs
      const additiveAlters = [
        `ALTER TABLE player_state ADD COLUMN onboarding_completed INTEGER NOT NULL DEFAULT 0`,
        `ALTER TABLE player_state ADD COLUMN active_course_id TEXT NOT NULL DEFAULT 'frame-craft'`,
        `ALTER TABLE player_state ADD COLUMN review_queue_json TEXT NOT NULL DEFAULT '[]'`,
      ];
      for (const sql of additiveAlters) {
        try {
          await db.prepare(sql).run();
        } catch {
          // Column already exists; safe to ignore
        }
      }

      try {
        await db.prepare(`CREATE INDEX IF NOT EXISTS idx_player_state_xp ON player_state(xp DESC)`).run();
      } catch {
        // Non-fatal index guard
      }
    })().catch((err) => {
      schemaReadyPromise = null;
      throw err;
    });
  }
  await schemaReadyPromise;
}

// ─── Auth Session Lookup ────────────────────────────────────────────────────

interface AuthUserRow {
  id: string;
  username: string;
  displayName: string;
  avatarId: string;
  createdAt: string;
}

async function getAuthenticatedUser(db: D1Database, cookieHeader: string | undefined): Promise<AuthUserRow | null> {
  const token = parseCookie(cookieHeader, SESSION_COOKIE_NAME);
  if (!token || token.length < 32 || token.length > 128) return null;

  const now = new Date().toISOString();
  const row = await db
    .prepare(
      `SELECT u.id, u.username, u.display_name, u.avatar_id, u.created_at
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token = ? AND s.expires_at > ?`
    )
    .bind(token, now)
    .first<Record<string, unknown>>();

  if (!row) return null;

  return {
    id: String(row.id),
    username: String(row.username),
    displayName: String(row.display_name),
    avatarId: String(row.avatar_id || 'diamond'),
    createdAt: String(row.created_at),
  };
}

// ─── Health ─────────────────────────────────────────────────────────────────

app.get('/api/health', (c) => {
  return c.json({
    ok: true,
    service: 'double-speak',
    brand: 'Mentis Labs',
    version: '2.0',
    proxmoxBridgeConfigured: Boolean(c.env.PROXMOX_WORKER_TOKEN),
    timestamp: new Date().toISOString(),
  });
});

// ─── Multi-User Auth ────────────────────────────────────────────────────────

app.get('/api/auth/me', async (c) => {
  await ensureTables(c.env.DB);
  const user = await getAuthenticatedUser(c.env.DB, c.req.header('cookie'));
  return c.json({ user });
});

app.post('/api/auth/register', async (c) => {
  await ensureTables(c.env.DB);
  const body = await readJsonBody<{
    username?: unknown;
    displayName?: unknown;
    password?: unknown;
    avatarId?: unknown;
  }>(c);
  if (!body) return c.json({ error: 'Invalid request body.' }, 400);

  const rawUsername = typeof body.username === 'string' ? body.username.trim().toLowerCase() : '';
  const username = rawUsername.replace(/[^a-z0-9_.-]/g, '');
  const displayName = sanitizeString(body.displayName, 32) || username;
  const password = typeof body.password === 'string' ? body.password : '';
  const avatarId = sanitizeIdentifier(body.avatarId, 32, 'diamond');

  if (username.length < 3 || username.length > 24 || username !== rawUsername) {
    return c.json({ error: 'Username must be 3–24 characters using letters, numbers, ".", "_", or "-".' }, 400);
  }
  if (password.length < 4 || password.length > 128) {
    return c.json({ error: 'Password must be between 4 and 128 characters.' }, 400);
  }

  const existing = await c.env.DB.prepare('SELECT id FROM users WHERE username = ?').bind(username).first();
  if (existing) {
    return c.json({ error: 'That username is already taken. Try signing in instead.' }, 409);
  }

  const userId = crypto.randomUUID();
  const now = new Date().toISOString();
  const { hash, salt } = await hashPassword(password);

  await c.env.DB.prepare(
    `INSERT INTO users (id, username, display_name, avatar_id, password_hash, password_salt, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  )
    .bind(userId, username, displayName, avatarId, hash, salt, now)
    .run();

  const token = generateSessionToken();
  const expiresAt = new Date(Date.now() + SESSION_TTL_SECONDS * 1000).toISOString();
  await c.env.DB.prepare('INSERT INTO sessions (token, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)')
    .bind(token, userId, expiresAt, now)
    .run();

  c.header('Set-Cookie', buildSessionCookie(token, isSecureRequest(c)));

  return c.json({
    ok: true,
    user: { id: userId, username, displayName, avatarId, createdAt: now },
  });
});

app.post('/api/auth/login', async (c) => {
  await ensureTables(c.env.DB);
  const body = await readJsonBody<{ username?: unknown; password?: unknown }>(c);
  if (!body) return c.json({ error: 'Invalid request body.' }, 400);

  const username = sanitizeString(body.username, 64).toLowerCase();
  const password = typeof body.password === 'string' ? body.password : '';

  if (!username || !password || password.length > 128) {
    return c.json({ error: 'Invalid username or password.' }, 401);
  }

  const row = await c.env.DB.prepare('SELECT * FROM users WHERE username = ?')
    .bind(username)
    .first<Record<string, unknown>>();

  if (!row) {
    // Perform dummy PBKDF2 derivation to mitigate timing-based username enumeration
    const { hash } = await hashPassword(password, DUMMY_SALT_HEX);
    await verifySecret(hash, DUMMY_HASH_HEX);
    return c.json({ error: 'Invalid username or password.' }, 401);
  }

  const { hash } = await hashPassword(password, String(row.password_salt));
  const ok = await verifySecret(hash, String(row.password_hash));
  if (!ok) {
    return c.json({ error: 'Invalid username or password.' }, 401);
  }

  const userId = String(row.id);
  const token = generateSessionToken();
  const now = new Date().toISOString();
  const expiresAt = new Date(Date.now() + SESSION_TTL_SECONDS * 1000).toISOString();

  await c.env.DB.batch([
    c.env.DB.prepare('DELETE FROM sessions WHERE user_id = ? AND expires_at <= ?').bind(userId, now),
    c.env.DB.prepare('INSERT INTO sessions (token, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)').bind(
      token,
      userId,
      expiresAt,
      now
    ),
  ]);

  c.header('Set-Cookie', buildSessionCookie(token, isSecureRequest(c)));

  return c.json({
    ok: true,
    user: {
      id: userId,
      username: String(row.username),
      displayName: String(row.display_name),
      avatarId: String(row.avatar_id || 'diamond'),
      createdAt: String(row.created_at),
    },
  });
});

app.patch('/api/auth/profile', async (c) => {
  await ensureTables(c.env.DB);
  const user = await getAuthenticatedUser(c.env.DB, c.req.header('cookie'));
  if (!user) return c.json({ error: 'Not signed in.' }, 401);

  const body = await readJsonBody<{ displayName?: unknown; avatarId?: unknown }>(c);
  if (!body) return c.json({ error: 'Invalid request body.' }, 400);

  const displayName = sanitizeString(body.displayName, 32) || user.displayName;
  const avatarId = body.avatarId !== undefined ? sanitizeIdentifier(body.avatarId, 32, user.avatarId) : user.avatarId;

  await c.env.DB.prepare('UPDATE users SET display_name = ?, avatar_id = ? WHERE id = ?')
    .bind(displayName, avatarId, user.id)
    .run();

  return c.json({ ok: true, user: { ...user, displayName, avatarId } });
});

app.post('/api/auth/logout', async (c) => {
  await ensureTables(c.env.DB);
  const token = parseCookie(c.req.header('cookie'), SESSION_COOKIE_NAME);
  if (token) {
    await c.env.DB.prepare('DELETE FROM sessions WHERE token = ?').bind(token).run();
  }
  c.header('Set-Cookie', buildSessionCookie('', isSecureRequest(c), 0));
  return c.json({ ok: true });
});

// ─── Player Progression, Checkpoints & Review Queue ─────────────────────────

app.get('/api/state', async (c) => {
  await ensureTables(c.env.DB);
  const user = await getAuthenticatedUser(c.env.DB, c.req.header('cookie'));
  if (!user) return c.json({ authenticated: false, state: null });

  const row = await c.env.DB.prepare('SELECT * FROM player_state WHERE user_id = ?')
    .bind(user.id)
    .first<Record<string, unknown>>();

  if (!row) {
    return c.json({ authenticated: true, state: null });
  }

  return c.json({
    authenticated: true,
    state: {
      xp: Number(row.xp ?? 0),
      streakDays: Number(row.streak_days ?? 1),
      lastActiveDate: String(row.last_active_date ?? ''),
      soundEnabled: Boolean(row.sound_enabled ?? 1),
      onboardingCompleted: Boolean(row.onboarding_completed ?? 0),
      activeCourseId: String(row.active_course_id || 'frame-craft'),
      completedStages: safeJsonParse<string[]>(row.completed_stages_json, []),
      stageCheckpoints: safeJsonParse<Record<string, number>>(row.stage_checkpoints_json, {}),
      moveMastery: safeJsonParse<Record<string, number>>(row.move_mastery_json, {}),
      reviewQueue: safeJsonParse<string[]>(row.review_queue_json, []),
      bossesDefeated: safeJsonParse<string[]>(row.bosses_defeated_json, []),
      totalCorrect: Number(row.total_correct ?? 0),
      totalAnswered: Number(row.total_answered ?? 0),
      updatedAt: String(row.updated_at ?? ''),
    },
  });
});

app.put('/api/state', async (c) => {
  await ensureTables(c.env.DB);
  const user = await getAuthenticatedUser(c.env.DB, c.req.header('cookie'));
  if (!user) return c.json({ error: 'Not authenticated.' }, 401);

  const body = await readJsonBody<Record<string, unknown>>(c);
  if (!body) return c.json({ error: 'Invalid request body.' }, 400);

  const now = new Date().toISOString();
  const xp = sanitizeInt(body.xp, 0, 10_000_000, 0);
  const streakDays = sanitizeInt(body.streakDays, 1, 100_000, 1);
  const lastActiveDate = sanitizeString(body.lastActiveDate, 32) || now.slice(0, 10);
  const soundEnabled = body.soundEnabled === false ? 0 : 1;
  const onboardingCompleted = body.onboardingCompleted ? 1 : 0;
  const activeCourseId = sanitizeIdentifier(body.activeCourseId, 64, 'frame-craft');
  const completedStages = sanitizeStringArray(body.completedStages, 200, 64);
  const stageCheckpoints = sanitizeNumberRecord(body.stageCheckpoints, 200, 0, 1000);
  const moveMastery = sanitizeNumberRecord(body.moveMastery, 100, 0, 1000);
  const reviewQueue = sanitizeStringArray(body.reviewQueue, 100, 64);
  const bossesDefeated = sanitizeStringArray(body.bossesDefeated, 50, 64);
  const totalCorrect = sanitizeInt(body.totalCorrect, 0, 1_000_000, 0);
  const totalAnswered = Math.max(totalCorrect, sanitizeInt(body.totalAnswered, 0, 1_000_000, 0));

  await c.env.DB.prepare(
    `INSERT INTO player_state (
      user_id, xp, streak_days, last_active_date, sound_enabled,
      onboarding_completed, active_course_id,
      completed_stages_json, stage_checkpoints_json, move_mastery_json,
      review_queue_json, bosses_defeated_json, total_correct, total_answered, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(user_id) DO UPDATE SET
      xp = excluded.xp,
      streak_days = excluded.streak_days,
      last_active_date = excluded.last_active_date,
      sound_enabled = excluded.sound_enabled,
      onboarding_completed = excluded.onboarding_completed,
      active_course_id = excluded.active_course_id,
      completed_stages_json = excluded.completed_stages_json,
      stage_checkpoints_json = excluded.stage_checkpoints_json,
      move_mastery_json = excluded.move_mastery_json,
      review_queue_json = excluded.review_queue_json,
      bosses_defeated_json = excluded.bosses_defeated_json,
      total_correct = excluded.total_correct,
      total_answered = excluded.total_answered,
      updated_at = excluded.updated_at`
  )
    .bind(
      user.id,
      xp,
      streakDays,
      lastActiveDate,
      soundEnabled,
      onboardingCompleted,
      activeCourseId,
      JSON.stringify(completedStages),
      JSON.stringify(stageCheckpoints),
      JSON.stringify(moveMastery),
      JSON.stringify(reviewQueue),
      JSON.stringify(bossesDefeated),
      totalCorrect,
      totalAnswered,
      now
    )
    .run();

  return c.json({ ok: true, updatedAt: now });
});

// ─── Leaderboard (Top 20 by XP) ─────────────────────────────────────────────

app.get('/api/leaderboard', async (c) => {
  await ensureTables(c.env.DB);
  const { results } = await c.env.DB.prepare(
    `SELECT
       u.id,
       u.display_name,
       u.avatar_id,
       COALESCE(p.xp, 0) AS xp,
       COALESCE(p.streak_days, 1) AS streak_days,
       COALESCE(p.completed_stages_json, '[]') AS completed_stages_json
     FROM users u
     LEFT JOIN player_state p ON p.user_id = u.id
     ORDER BY COALESCE(p.xp, 0) DESC, u.created_at ASC
     LIMIT 20`
  ).all<Record<string, unknown>>();

  return c.json({
    players: (results ?? []).map((row) => ({
      id: String(row.id),
      displayName: String(row.display_name),
      avatarId: String(row.avatar_id || 'diamond'),
      xp: Number(row.xp ?? 0),
      streakDays: Number(row.streak_days ?? 1),
      stagesCount: safeJsonParse<unknown[]>(row.completed_stages_json, []).length,
    })),
  });
});

// ─── Personal Arsenal (Custom Reframes, Strictly User-Scoped) ───────────────

function mapReframeRow(row: Record<string, unknown>) {
  const parts = [row.belief_a, row.connector, row.belief_b]
    .map((v) => (typeof v === 'string' ? v.trim() : ''))
    .filter(Boolean);
  const notes = typeof row.notes === 'string' && row.notes.trim() ? row.notes.trim() : undefined;

  return {
    id: String(row.id),
    belief: parts.join(' '),
    patternId: String(row.pattern_id || ''),
    reframe: String(row.reframe_text || ''),
    notes,
    createdAt: String(row.created_at || ''),
  };
}

app.get('/api/reframes', async (c) => {
  await ensureTables(c.env.DB);
  const user = await getAuthenticatedUser(c.env.DB, c.req.header('cookie'));
  if (!user) return c.json({ reframes: [] });

  const { results } = await c.env.DB.prepare(
    'SELECT * FROM custom_reframes WHERE profile_id = ? ORDER BY created_at DESC LIMIT 100'
  )
    .bind(user.id)
    .all<Record<string, unknown>>();

  return c.json({
    reframes: (results ?? []).map(mapReframeRow),
  });
});

app.post('/api/reframes', async (c) => {
  await ensureTables(c.env.DB);
  const user = await getAuthenticatedUser(c.env.DB, c.req.header('cookie'));
  if (!user) return c.json({ error: 'Sign in to save to your cloud Arsenal.' }, 401);

  const body = await readJsonBody<{
    belief?: unknown;
    beliefA?: unknown;
    connector?: unknown;
    beliefB?: unknown;
    patternId?: unknown;
    reframe?: unknown;
    reframeText?: unknown;
    notes?: unknown;
  }>(c);
  if (!body) return c.json({ error: 'Invalid request body.' }, 400);

  const beliefSingle = sanitizeString(body.belief, 500);
  const beliefA = sanitizeString(body.beliefA, 300) || beliefSingle;
  const connector = sanitizeString(body.connector, 40);
  const beliefB = sanitizeString(body.beliefB, 300);
  const patternId = sanitizeIdentifier(body.patternId, 60, 'redefining');
  const reframeText = sanitizeString(body.reframe, 1000) || sanitizeString(body.reframeText, 1000);
  const notes = sanitizeString(body.notes, 500);

  if (!beliefA || !reframeText) {
    return c.json({ error: 'Both a claim and a reframe are required.' }, 400);
  }

  const id = crypto.randomUUID();
  const now = new Date().toISOString();

  await c.env.DB.prepare(
    `INSERT INTO custom_reframes (id, profile_id, belief_a, connector, belief_b, pattern_id, reframe_text, notes, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  )
    .bind(id, user.id, beliefA, connector, beliefB, patternId, reframeText, notes, now)
    .run();

  const combinedBelief = [beliefA, connector, beliefB].filter(Boolean).join(' ');

  return c.json({
    ok: true,
    id,
    createdAt: now,
    reframe: {
      id,
      belief: combinedBelief,
      patternId,
      reframe: reframeText,
      notes: notes || undefined,
      createdAt: now,
    },
  });
});

app.delete('/api/reframes/:id', async (c) => {
  await ensureTables(c.env.DB);
  const user = await getAuthenticatedUser(c.env.DB, c.req.header('cookie'));
  if (!user) return c.json({ error: 'Not authenticated.' }, 401);

  const id = sanitizeString(c.req.param('id'), 80);
  if (!id) return c.json({ error: 'Missing reframe ID.' }, 400);

  const result = await c.env.DB.prepare('DELETE FROM custom_reframes WHERE id = ? AND profile_id = ?')
    .bind(id, user.id)
    .run();

  return c.json({ ok: true, deleted: (result.meta?.changes ?? 0) > 0 });
});

// ─── Pull-Based Proxmox Live-Sparring Bridge (Zero Inbound Ports) ───────────

app.post('/api/spar/enqueue', async (c) => {
  await ensureTables(c.env.DB);
  const user = await getAuthenticatedUser(c.env.DB, c.req.header('cookie'));
  const body = await readJsonBody<{
    sessionId?: unknown;
    bossId?: unknown;
    userMessage?: unknown;
    history?: unknown;
    context?: unknown;
  }>(c);
  if (!body) return c.json({ error: 'Invalid request body.' }, 400);

  const sessionId = sanitizeString(body.sessionId, 80) || crypto.randomUUID();
  const bossId = sanitizeIdentifier(body.bossId, 80, 'sovereign-adversary');
  const userMessage = sanitizeString(body.userMessage, 1500);

  if (!userMessage) {
    return c.json({ error: 'A sparring message is required.' }, 400);
  }

  const rawHistory = Array.isArray(body.history) ? body.history.slice(-30) : [];
  const history = rawHistory
    .filter((entry): entry is Record<string, unknown> => Boolean(entry && typeof entry === 'object'))
    .map((entry) => ({
      role: sanitizeString(entry.role, 24) || 'user',
      text: sanitizeString(entry.text, 1000),
      ...(typeof entry.pattern === 'string' ? { pattern: sanitizeString(entry.pattern, 64) } : {}),
    }))
    .filter((entry) => entry.text.length > 0);

  const contextObj =
    body.context && typeof body.context === 'object' && !Array.isArray(body.context) ? body.context : {};

  const id = crypto.randomUUID();
  const now = new Date().toISOString();

  await c.env.DB.prepare(
    `INSERT INTO spar_jobs (id, profile_id, session_id, boss_id, user_message, history_json, context_json, status, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?)`
  )
    .bind(
      id,
      user?.id || 'guest',
      sessionId,
      bossId,
      userMessage,
      JSON.stringify(history),
      JSON.stringify(contextObj),
      now,
      now
    )
    .run();

  return c.json({
    ok: true,
    jobId: id,
    status: 'pending',
    proxmoxBridgeConfigured: Boolean(c.env.PROXMOX_WORKER_TOKEN),
  });
});

app.get('/api/spar/status/:jobId', async (c) => {
  await ensureTables(c.env.DB);
  const user = await getAuthenticatedUser(c.env.DB, c.req.header('cookie'));
  const jobId = sanitizeString(c.req.param('jobId'), 80);
  if (!jobId) return c.json({ error: 'Job not found.' }, 404);

  const row = await c.env.DB.prepare('SELECT * FROM spar_jobs WHERE id = ?')
    .bind(jobId)
    .first<Record<string, unknown>>();

  if (!row) return c.json({ error: 'Job not found.' }, 404);

  // Enforce ownership for jobs created by authenticated accounts
  const ownerId = String(row.profile_id || 'guest');
  if (ownerId !== 'guest' && (!user || user.id !== ownerId)) {
    return c.json({ error: 'Job not found.' }, 404);
  }

  return c.json({
    jobId: String(row.id),
    status: String(row.status),
    reply: row.reply_json ? safeJsonParse<Record<string, unknown> | null>(row.reply_json, null) : null,
    error: row.error_text ? String(row.error_text) : null,
    updatedAt: String(row.updated_at),
  });
});

app.get('/api/proxmox/next', async (c) => {
  const token = extractBearerToken(c);
  const valid = await verifySecret(token, c.env.PROXMOX_WORKER_TOKEN);
  if (!valid) return c.json({ error: 'Unauthorized Proxmox worker token.' }, 401);

  await ensureTables(c.env.DB);
  const job = await c.env.DB.prepare(
    `SELECT * FROM spar_jobs WHERE status = 'pending' ORDER BY created_at ASC LIMIT 1`
  ).first<Record<string, unknown>>();

  if (!job) return c.json({ job: null });

  const now = new Date().toISOString();
  const claim = await c.env.DB.prepare(
    `UPDATE spar_jobs SET status = 'claimed', updated_at = ? WHERE id = ? AND status = 'pending'`
  )
    .bind(now, String(job.id))
    .run();

  if ((claim.meta?.changes ?? 0) === 0) {
    return c.json({ job: null });
  }

  return c.json({
    job: {
      id: String(job.id),
      sessionId: String(job.session_id),
      bossId: String(job.boss_id),
      userMessage: String(job.user_message),
      history: safeJsonParse<Array<Record<string, unknown>>>(job.history_json, []),
      context: safeJsonParse<Record<string, unknown>>(job.context_json, {}),
      createdAt: String(job.created_at),
    },
  });
});

app.post('/api/proxmox/complete/:jobId', async (c) => {
  const token = extractBearerToken(c);
  const valid = await verifySecret(token, c.env.PROXMOX_WORKER_TOKEN);
  if (!valid) return c.json({ error: 'Unauthorized Proxmox worker token.' }, 401);

  await ensureTables(c.env.DB);
  const jobId = sanitizeString(c.req.param('jobId'), 80);
  if (!jobId) return c.json({ error: 'Missing jobId.' }, 400);

  const body = await readJsonBody<{
    status?: unknown;
    reply?: Record<string, unknown>;
    error?: unknown;
  }>(c);
  if (!body) return c.json({ error: 'Invalid request body.' }, 400);

  const status = body.status === 'failed' ? 'failed' : 'completed';
  const replyPayload =
    body.reply && typeof body.reply === 'object' && !Array.isArray(body.reply) ? JSON.stringify(body.reply) : null;
  const errorText = sanitizeString(body.error, 500) || null;
  const now = new Date().toISOString();

  await c.env.DB.prepare(
    `UPDATE spar_jobs SET status = ?, reply_json = ?, error_text = ?, updated_at = ? WHERE id = ?`
  )
    .bind(status, replyPayload, errorText, now, jobId)
    .run();

  return c.json({ ok: true });
});

// ─── Unknown API 404 + Static SPA Asset Fallback ────────────────────────────

app.all('/api/*', (c) => c.json({ error: 'API endpoint not found.' }, 404));

app.all('*', (c) => c.env.ASSETS.fetch(c.req.raw));

export default app;
