import { Hono } from 'hono';

type WorkerBindings = Env & {
  PROXMOX_WORKER_TOKEN?: string;
};

const app = new Hono<{ Bindings: WorkerBindings }>();

// ─── Crypto Helpers (Web Crypto PBKDF2 + Constant-Time Compare) ─────────────

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function hexToBytes(hex: string): Uint8Array {
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

async function hashPassword(password: string, saltHex?: string): Promise<{ hash: string; salt: string }> {
  const salt = saltHex ? hexToBytes(saltHex) : crypto.getRandomValues(new Uint8Array(16));
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const derived = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations: 100_000, hash: 'SHA-256' },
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
    const [k, ...v] = part.trim().split('=');
    if (k === name) return decodeURIComponent(v.join('='));
  }
  return null;
}

async function ensureTables(db: D1Database): Promise<void> {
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
    db.prepare(`CREATE TABLE IF NOT EXISTS player_state (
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
  ]);
}

interface AuthUser {
  id: string;
  username: string;
  displayName: string;
  avatarId: string;
  createdAt: string;
}

async function getAuthenticatedUser(db: D1Database, cookieHeader: string | undefined): Promise<AuthUser | null> {
  const token = parseCookie(cookieHeader, 'ds_session');
  if (!token) return null;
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

function setSessionCookie(token: string, isSecure: boolean): string {
  const parts = [
    `ds_session=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${60 * 60 * 24 * 60}`, // 60 days
  ];
  if (isSecure) parts.push('Secure');
  return parts.join('; ');
}

// ─── Health ─────────────────────────────────────────────────────────────────

app.get('/api/health', (c) => {
  return c.json({
    ok: true,
    service: 'double-speak',
    brand: 'Mentis Labs',
    proxmoxBridgeConfigured: Boolean(c.env.PROXMOX_WORKER_TOKEN),
    timestamp: new Date().toISOString(),
  });
});

// ─── Multi-User Auth (Sign Up, Sign In, Profile Update, Sign Out) ───────────

app.get('/api/auth/me', async (c) => {
  await ensureTables(c.env.DB);
  const user = await getAuthenticatedUser(c.env.DB, c.req.header('cookie'));
  return c.json({ user });
});

app.post('/api/auth/register', async (c) => {
  await ensureTables(c.env.DB);
  const body = await c.req.json<{
    username: string;
    displayName?: string;
    password: string;
    avatarId?: string;
  }>();

  const username = (body.username || '').trim().toLowerCase().replace(/[^a-z0-9_.-]/g, '');
  const displayName = (body.displayName || body.username || '').trim().slice(0, 32);
  const password = body.password || '';
  const avatarId = (body.avatarId || 'diamond').slice(0, 32);

  if (username.length < 3 || username.length > 24) {
    return c.json({ error: 'Username must be 3–24 letters, numbers, or underscores.' }, 400);
  }
  if (password.length < 4) {
    return c.json({ error: 'Password must be at least 4 characters.' }, 400);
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
    .bind(userId, username, displayName || username, avatarId, hash, salt, now)
    .run();

  const token = generateSessionToken();
  const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 60).toISOString();
  await c.env.DB.prepare('INSERT INTO sessions (token, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)')
    .bind(token, userId, expiresAt, now)
    .run();

  const isSecure = new URL(c.req.url).protocol === 'https:';
  c.header('Set-Cookie', setSessionCookie(token, isSecure));

  return c.json({
    ok: true,
    user: { id: userId, username, displayName: displayName || username, avatarId, createdAt: now },
  });
});

app.post('/api/auth/login', async (c) => {
  await ensureTables(c.env.DB);
  const body = await c.req.json<{ username: string; password: string }>();
  const username = (body.username || '').trim().toLowerCase();
  const password = body.password || '';

  const row = await c.env.DB.prepare('SELECT * FROM users WHERE username = ?')
    .bind(username)
    .first<Record<string, unknown>>();

  if (!row) {
    return c.json({ error: 'Invalid username or password.' }, 401);
  }

  const { hash } = await hashPassword(password, String(row.password_salt));
  const ok = await verifySecret(hash, String(row.password_hash));
  if (!ok) {
    return c.json({ error: 'Invalid username or password.' }, 401);
  }

  const token = generateSessionToken();
  const now = new Date().toISOString();
  const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 60).toISOString();
  await c.env.DB.prepare('INSERT INTO sessions (token, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)')
    .bind(token, String(row.id), expiresAt, now)
    .run();

  const isSecure = new URL(c.req.url).protocol === 'https:';
  c.header('Set-Cookie', setSessionCookie(token, isSecure));

  return c.json({
    ok: true,
    user: {
      id: String(row.id),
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
  if (!user) return c.json({ error: 'Not signed in' }, 401);

  const body = await c.req.json<{ displayName?: string; avatarId?: string }>();
  const displayName = (body.displayName || user.displayName).trim().slice(0, 32) || user.username;
  const avatarId = (body.avatarId || user.avatarId).slice(0, 32);

  await c.env.DB.prepare('UPDATE users SET display_name = ?, avatar_id = ? WHERE id = ?')
    .bind(displayName, avatarId, user.id)
    .run();

  return c.json({ ok: true, user: { ...user, displayName, avatarId } });
});

app.post('/api/auth/logout', async (c) => {
  await ensureTables(c.env.DB);
  const token = parseCookie(c.req.header('cookie'), 'ds_session');
  if (token) {
    await c.env.DB.prepare('DELETE FROM sessions WHERE token = ?').bind(token).run();
  }
  c.header('Set-Cookie', 'ds_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0');
  return c.json({ ok: true });
});

// ─── Leaderboard (Family & Friends Friendly Standings) ──────────────────────

app.get('/api/leaderboard', async (c) => {
  await ensureTables(c.env.DB);
  const { results } = await c.env.DB.prepare(
    `SELECT u.id, u.display_name, u.avatar_id, COALESCE(p.xp, 0) as xp, COALESCE(p.streak_days, 1) as streak_days
     FROM users u
     LEFT JOIN player_state p ON p.user_id = u.id
     ORDER BY xp DESC
     LIMIT 20`
  ).all();

  return c.json({
    players: (results ?? []).map((r) => ({
      id: String(r.id),
      displayName: String(r.display_name),
      avatarId: String(r.avatar_id || 'diamond'),
      xp: Number(r.xp ?? 0),
      streakDays: Number(r.streak_days ?? 1),
    })),
  });
});

// ─── Player Progression & Lesson Checkpoints ────────────────────────────────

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
      completedStages: JSON.parse(String(row.completed_stages_json ?? '[]')),
      stageCheckpoints: JSON.parse(String(row.stage_checkpoints_json ?? '{}')),
      moveMastery: JSON.parse(String(row.move_mastery_json ?? '{}')),
      bossesDefeated: JSON.parse(String(row.bosses_defeated_json ?? '[]')),
      totalCorrect: Number(row.total_correct ?? 0),
      totalAnswered: Number(row.total_answered ?? 0),
      updatedAt: String(row.updated_at ?? ''),
    },
  });
});

app.put('/api/state', async (c) => {
  await ensureTables(c.env.DB);
  const user = await getAuthenticatedUser(c.env.DB, c.req.header('cookie'));
  if (!user) return c.json({ error: 'Not authenticated' }, 401);

  const body = await c.req.json<{
    xp: number;
    streakDays: number;
    lastActiveDate: string;
    soundEnabled: boolean;
    completedStages: string[];
    stageCheckpoints: Record<string, number>;
    moveMastery: Record<string, number>;
    bossesDefeated: string[];
    totalCorrect: number;
    totalAnswered: number;
  }>();

  const now = new Date().toISOString();
  await c.env.DB.prepare(
    `INSERT INTO player_state (
      user_id, xp, streak_days, last_active_date, sound_enabled,
      completed_stages_json, stage_checkpoints_json, move_mastery_json,
      bosses_defeated_json, total_correct, total_answered, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(user_id) DO UPDATE SET
      xp = excluded.xp,
      streak_days = excluded.streak_days,
      last_active_date = excluded.last_active_date,
      sound_enabled = excluded.sound_enabled,
      completed_stages_json = excluded.completed_stages_json,
      stage_checkpoints_json = excluded.stage_checkpoints_json,
      move_mastery_json = excluded.move_mastery_json,
      bosses_defeated_json = excluded.bosses_defeated_json,
      total_correct = excluded.total_correct,
      total_answered = excluded.total_answered,
      updated_at = excluded.updated_at`
  )
    .bind(
      user.id,
      Math.max(0, Math.floor(body.xp || 0)),
      Math.max(1, Math.floor(body.streakDays || 1)),
      body.lastActiveDate || now.slice(0, 10),
      body.soundEnabled ? 1 : 0,
      JSON.stringify(body.completedStages ?? []),
      JSON.stringify(body.stageCheckpoints ?? {}),
      JSON.stringify(body.moveMastery ?? {}),
      JSON.stringify(body.bossesDefeated ?? []),
      Math.max(0, Math.floor(body.totalCorrect || 0)),
      Math.max(0, Math.floor(body.totalAnswered || 0)),
      now
    )
    .run();

  return c.json({ ok: true, updatedAt: now });
});

// ─── Personal Arsenal (Custom Reframes) ─────────────────────────────────────

app.get('/api/reframes', async (c) => {
  await ensureTables(c.env.DB);
  const user = await getAuthenticatedUser(c.env.DB, c.req.header('cookie'));
  if (!user) return c.json({ reframes: [] });

  const { results } = await c.env.DB.prepare(
    'SELECT * FROM custom_reframes WHERE profile_id = ? ORDER BY created_at DESC LIMIT 100'
  )
    .bind(user.id)
    .all();

  return c.json({ reframes: results ?? [] });
});

app.post('/api/reframes', async (c) => {
  await ensureTables(c.env.DB);
  const user = await getAuthenticatedUser(c.env.DB, c.req.header('cookie'));
  if (!user) return c.json({ error: 'Sign in to save to your cloud Arsenal' }, 401);

  const body = await c.req.json<{
    beliefA: string;
    connector: string;
    beliefB: string;
    patternId: string;
    reframeText: string;
    notes?: string;
  }>();

  const id = crypto.randomUUID();
  const now = new Date().toISOString();

  await c.env.DB.prepare(
    `INSERT INTO custom_reframes (id, profile_id, belief_a, connector, belief_b, pattern_id, reframe_text, notes, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  )
    .bind(
      id,
      user.id,
      body.beliefA.slice(0, 300),
      body.connector.slice(0, 40),
      body.beliefB.slice(0, 300),
      body.patternId.slice(0, 60),
      body.reframeText.slice(0, 1000),
      (body.notes || '').slice(0, 500),
      now
    )
    .run();

  return c.json({ ok: true, id, createdAt: now });
});

app.delete('/api/reframes/:id', async (c) => {
  await ensureTables(c.env.DB);
  const user = await getAuthenticatedUser(c.env.DB, c.req.header('cookie'));
  if (!user) return c.json({ error: 'Not authenticated' }, 401);
  const id = c.req.param('id');
  await c.env.DB.prepare('DELETE FROM custom_reframes WHERE id = ? AND profile_id = ?')
    .bind(id, user.id)
    .run();
  return c.json({ ok: true });
});

// ─── Pull-Based Proxmox Linux VM Live Sparring Bridge (Zero Inbound Ports) ──

app.post('/api/spar/enqueue', async (c) => {
  await ensureTables(c.env.DB);
  const user = await getAuthenticatedUser(c.env.DB, c.req.header('cookie'));
  const body = await c.req.json<{
    sessionId: string;
    bossId: string;
    userMessage: string;
    history: Array<{ role: string; text: string; pattern?: string }>;
    context?: Record<string, unknown>;
  }>();

  const id = crypto.randomUUID();
  const now = new Date().toISOString();

  await c.env.DB.prepare(
    `INSERT INTO spar_jobs (id, profile_id, session_id, boss_id, user_message, history_json, context_json, status, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?)`
  )
    .bind(
      id,
      user?.id || 'guest',
      body.sessionId.slice(0, 80),
      body.bossId.slice(0, 80),
      body.userMessage.slice(0, 1500),
      JSON.stringify(body.history ?? []),
      JSON.stringify(body.context ?? {}),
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

app.get('/api/spar/status/:id', async (c) => {
  await ensureTables(c.env.DB);
  const id = c.req.param('id');
  const row = await c.env.DB.prepare('SELECT * FROM spar_jobs WHERE id = ?')
    .bind(id)
    .first<Record<string, unknown>>();

  if (!row) return c.json({ error: 'Job not found' }, 404);

  return c.json({
    jobId: row.id,
    status: row.status,
    reply: row.reply_json ? JSON.parse(String(row.reply_json)) : null,
    error: row.error_text ?? null,
    updatedAt: row.updated_at,
  });
});

app.get('/api/proxmox/next', async (c) => {
  const auth = c.req.header('authorization')?.replace(/^Bearer\s+/i, '');
  const valid = await verifySecret(auth, c.env.PROXMOX_WORKER_TOKEN);
  if (!valid) return c.json({ error: 'Unauthorized Proxmox worker token' }, 401);

  await ensureTables(c.env.DB);
  const job = await c.env.DB.prepare(
    `SELECT * FROM spar_jobs WHERE status = 'pending' ORDER BY created_at ASC LIMIT 1`
  ).first<Record<string, unknown>>();

  if (!job) return c.json({ job: null });

  const now = new Date().toISOString();
  await c.env.DB.prepare(
    `UPDATE spar_jobs SET status = 'claimed', updated_at = ? WHERE id = ? AND status = 'pending'`
  )
    .bind(now, job.id)
    .run();

  return c.json({
    job: {
      id: job.id,
      sessionId: job.session_id,
      bossId: job.boss_id,
      userMessage: job.user_message,
      history: JSON.parse(String(job.history_json ?? '[]')),
      context: JSON.parse(String(job.context_json ?? '{}')),
      createdAt: job.created_at,
    },
  });
});

app.post('/api/proxmox/complete/:id', async (c) => {
  const auth = c.req.header('authorization')?.replace(/^Bearer\s+/i, '');
  const valid = await verifySecret(auth, c.env.PROXMOX_WORKER_TOKEN);
  if (!valid) return c.json({ error: 'Unauthorized Proxmox worker token' }, 401);

  await ensureTables(c.env.DB);
  const id = c.req.param('id');
  const body = await c.req.json<{
    status?: 'completed' | 'failed';
    reply?: {
      bossResponse: string;
      detectedPattern: string;
      frameShiftScore: number;
      critique: string;
      bossDamage: number;
      bossCounterPattern?: string;
    };
    error?: string;
  }>();

  const now = new Date().toISOString();
  await c.env.DB.prepare(
    `UPDATE spar_jobs SET status = ?, reply_json = ?, error_text = ?, updated_at = ? WHERE id = ?`
  )
    .bind(
      body.status ?? 'completed',
      body.reply ? JSON.stringify(body.reply) : null,
      body.error ?? null,
      now,
      id
    )
    .run();

  return c.json({ ok: true });
});

app.all('*', (c) => c.env.ASSETS.fetch(c.req.raw));

export default app;
