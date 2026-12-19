import type {
  AuthUser,
  CustomReframe,
  LeaderboardEntry,
  PlayerState,
  ProxmoxSparReply,
  RankInfo,
} from '../types/game';

const LOCAL_STATE_KEY = 'double_speak_state_v2';
const LOCAL_ARSENAL_KEY = 'double_speak_arsenal_v2';

// ─── Date & Streak Helpers ──────────────────────────────────────────────────

function getTodayIsoDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function daysBetweenIsoDates(fromDate: string, toDate: string): number {
  const from = Date.parse(`${fromDate}T00:00:00Z`);
  const to = Date.parse(`${toDate}T00:00:00Z`);
  if (Number.isNaN(from) || Number.isNaN(to)) return 0;
  return Math.round((to - from) / (1000 * 60 * 60 * 24));
}

export function touchDailyStreak(state: PlayerState): PlayerState {
  const today = getTodayIsoDate();
  if (!state.lastActiveDate) {
    return { ...state, lastActiveDate: today, streakDays: Math.max(1, state.streakDays) };
  }
  if (state.lastActiveDate === today) {
    return state;
  }
  const diff = daysBetweenIsoDates(state.lastActiveDate, today);
  if (diff === 1) {
    return { ...state, lastActiveDate: today, streakDays: Math.max(1, state.streakDays) + 1 };
  }
  if (diff > 1) {
    return { ...state, lastActiveDate: today, streakDays: 1 };
  }
  return state;
}

// ─── 9-Tier Rank Progression ────────────────────────────────────────────────

export const RANKS: readonly RankInfo[] = [
  { title: 'Observer', tier: 1, minXp: 0, nextXp: 150, color: 'indigo', badge: 'I' },
  { title: 'Listener', tier: 2, minXp: 150, nextXp: 350, color: 'emerald', badge: 'II' },
  { title: 'Spotter', tier: 3, minXp: 350, nextXp: 650, color: 'emerald', badge: 'III' },
  { title: 'Reframer', tier: 4, minXp: 650, nextXp: 1050, color: 'indigo', badge: 'IV' },
  { title: 'Pivot Artist', tier: 5, minXp: 1050, nextXp: 1550, color: 'violet', badge: 'V' },
  { title: 'Frame Architect', tier: 6, minXp: 1550, nextXp: 2200, color: 'violet', badge: 'VI' },
  { title: 'Mind Tactician', tier: 7, minXp: 2200, nextXp: 3000, color: 'rose', badge: 'VII' },
  { title: 'Master Strategist', tier: 8, minXp: 3000, nextXp: 4000, color: 'gold', badge: 'VIII' },
  { title: 'Sovereign Voice', tier: 9, minXp: 4000, nextXp: null, color: 'gold', badge: 'IX' },
] as const;

export function computeRank(xp: number): RankInfo {
  const safeXp = Number.isFinite(xp) ? Math.max(0, Math.floor(xp)) : 0;
  let current = RANKS[0];
  for (const rank of RANKS) {
    if (safeXp >= rank.minXp) {
      current = rank;
    } else {
      break;
    }
  }
  return current;
}

// ─── Default State & Local Storage Persistence ──────────────────────────────

export function createDefaultState(): PlayerState {
  return {
    xp: 0,
    streakDays: 1,
    lastActiveDate: getTodayIsoDate(),
    soundEnabled: true,
    onboardingCompleted: false,
    activeCourseId: 'frame-craft',
    completedStages: [],
    stageCheckpoints: {},
    moveMastery: {},
    reviewQueue: [],
    bossesDefeated: [],
    totalCorrect: 0,
    totalAnswered: 0,
  };
}

function normalizePlayerState(raw: Partial<PlayerState> | null | undefined): PlayerState {
  const base = createDefaultState();
  if (!raw || typeof raw !== 'object') return base;

  return {
    xp: typeof raw.xp === 'number' && Number.isFinite(raw.xp) ? Math.max(0, Math.floor(raw.xp)) : base.xp,
    streakDays:
      typeof raw.streakDays === 'number' && Number.isFinite(raw.streakDays)
        ? Math.max(1, Math.floor(raw.streakDays))
        : base.streakDays,
    lastActiveDate:
      typeof raw.lastActiveDate === 'string' && raw.lastActiveDate.trim() ? raw.lastActiveDate : base.lastActiveDate,
    soundEnabled: typeof raw.soundEnabled === 'boolean' ? raw.soundEnabled : base.soundEnabled,
    onboardingCompleted:
      typeof raw.onboardingCompleted === 'boolean' ? raw.onboardingCompleted : base.onboardingCompleted,
    activeCourseId:
      typeof raw.activeCourseId === 'string' && raw.activeCourseId.trim() ? raw.activeCourseId : base.activeCourseId,
    completedStages: Array.isArray(raw.completedStages)
      ? raw.completedStages.filter((s): s is string => typeof s === 'string')
      : base.completedStages,
    stageCheckpoints:
      raw.stageCheckpoints && typeof raw.stageCheckpoints === 'object' && !Array.isArray(raw.stageCheckpoints)
        ? raw.stageCheckpoints
        : base.stageCheckpoints,
    moveMastery:
      raw.moveMastery && typeof raw.moveMastery === 'object' && !Array.isArray(raw.moveMastery)
        ? raw.moveMastery
        : base.moveMastery,
    reviewQueue: Array.isArray(raw.reviewQueue)
      ? raw.reviewQueue.filter((s): s is string => typeof s === 'string')
      : base.reviewQueue,
    bossesDefeated: Array.isArray(raw.bossesDefeated)
      ? raw.bossesDefeated.filter((s): s is string => typeof s === 'string')
      : base.bossesDefeated,
    totalCorrect:
      typeof raw.totalCorrect === 'number' && Number.isFinite(raw.totalCorrect)
        ? Math.max(0, Math.floor(raw.totalCorrect))
        : base.totalCorrect,
    totalAnswered:
      typeof raw.totalAnswered === 'number' && Number.isFinite(raw.totalAnswered)
        ? Math.max(0, Math.floor(raw.totalAnswered))
        : base.totalAnswered,
  };
}

export function loadLocalState(): PlayerState {
  try {
    const raw = window.localStorage.getItem(LOCAL_STATE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw) as Partial<PlayerState>;
    return normalizePlayerState(parsed);
  } catch {
    return createDefaultState();
  }
}

export function saveLocalState(state: PlayerState): void {
  try {
    window.localStorage.setItem(LOCAL_STATE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

export function clearLocalState(): void {
  try {
    window.localStorage.removeItem(LOCAL_STATE_KEY);
    window.localStorage.removeItem(LOCAL_ARSENAL_KEY);
  } catch {
    // Ignore storage errors
  }
}

function readLocalArsenal(): CustomReframe[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_ARSENAL_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as CustomReframe[]) : [];
  } catch {
    return [];
  }
}

function writeLocalArsenal(reframes: CustomReframe[]): void {
  try {
    window.localStorage.setItem(LOCAL_ARSENAL_KEY, JSON.stringify(reframes));
  } catch {
    // Ignore storage errors
  }
}

// ─── Internal Fetch Helper ──────────────────────────────────────────────────

async function apiJson<T>(
  path: string,
  init: RequestInit = {}
): Promise<{ ok: boolean; status: number; data: T | null; error?: string }> {
  try {
    const headers = new Headers(init.headers);
    if (init.body && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }
    const response = await fetch(path, {
      ...init,
      headers,
      credentials: 'include',
    });

    const contentType = response.headers.get('content-type') || '';
    const payload = contentType.includes('application/json') ? ((await response.json()) as Record<string, unknown>) : null;

    if (!response.ok) {
      const message =
        payload && typeof payload.error === 'string' ? payload.error : `Request failed (${response.status})`;
      return { ok: false, status: response.status, data: null, error: message };
    }

    return { ok: true, status: response.status, data: payload as T };
  } catch {
    return { ok: false, status: 0, data: null, error: 'Network error. Please check your connection.' };
  }
}

// ─── Multi-User Auth API ────────────────────────────────────────────────────

export async function fetchCurrentUser(): Promise<AuthUser | null> {
  const res = await apiJson<{ user: AuthUser | null }>('/api/auth/me');
  return res.ok && res.data ? res.data.user : null;
}

export async function registerAccount(input: {
  username: string;
  displayName?: string;
  password: string;
  avatarId?: string;
}): Promise<{ ok: true; user: AuthUser } | { ok: false; error: string }> {
  const res = await apiJson<{ ok: boolean; user: AuthUser }>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  if (res.ok && res.data?.user) {
    return { ok: true, user: res.data.user };
  }
  return { ok: false, error: res.error || 'Could not create account.' };
}

export async function loginAccount(input: {
  username: string;
  password: string;
}): Promise<{ ok: true; user: AuthUser } | { ok: false; error: string }> {
  const res = await apiJson<{ ok: boolean; user: AuthUser }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  if (res.ok && res.data?.user) {
    return { ok: true, user: res.data.user };
  }
  return { ok: false, error: res.error || 'Invalid username or password.' };
}

export async function updateAccountProfile(input: {
  displayName?: string;
  avatarId?: string;
}): Promise<{ ok: true; user: AuthUser } | { ok: false; error: string }> {
  const res = await apiJson<{ ok: boolean; user: AuthUser }>('/api/auth/profile', {
    method: 'PATCH',
    body: JSON.stringify(input),
  });
  if (res.ok && res.data?.user) {
    return { ok: true, user: res.data.user };
  }
  return { ok: false, error: res.error || 'Could not update profile.' };
}

export async function logoutAccount(): Promise<void> {
  await apiJson('/api/auth/logout', { method: 'POST' });
  clearLocalState();
}

// ─── State Sync & Seamless Guest-to-Account Migration ───────────────────────

export async function syncLoadState(isAuthenticated: boolean): Promise<PlayerState> {
  const local = touchDailyStreak(loadLocalState());

  if (!isAuthenticated) {
    saveLocalState(local);
    return local;
  }

  const res = await apiJson<{ authenticated: boolean; state: Partial<PlayerState> | null }>('/api/state');
  if (!res.ok || !res.data || !res.data.authenticated) {
    saveLocalState(local);
    return local;
  }

  // Brand-new account: immediately migrate guest local progress & Arsenal to D1
  if (!res.data.state) {
    saveLocalState(local);
    await syncSaveState(local, true);
    void migrateLocalArsenalToCloud();
    return local;
  }

  const normalized = normalizePlayerState(res.data.state);
  const hydrated = touchDailyStreak(normalized);
  saveLocalState(hydrated);

  if (hydrated.lastActiveDate !== normalized.lastActiveDate || hydrated.streakDays !== normalized.streakDays) {
    void syncSaveState(hydrated, true);
  }

  return hydrated;
}

export async function syncSaveState(state: PlayerState, isAuthenticated: boolean): Promise<boolean> {
  saveLocalState(state);
  if (!isAuthenticated) return true;

  const res = await apiJson<{ ok: boolean }>('/api/state', {
    method: 'PUT',
    body: JSON.stringify(state),
  });
  return res.ok;
}

async function migrateLocalArsenalToCloud(): Promise<void> {
  const localItems = readLocalArsenal().filter((item) => item.id.startsWith('local-'));
  if (localItems.length === 0) return;

  for (const item of localItems.slice(0, 25)) {
    await apiJson('/api/reframes', {
      method: 'POST',
      body: JSON.stringify({
        belief: item.belief,
        patternId: item.patternId,
        reframe: item.reframe,
        notes: item.notes,
      }),
    });
  }
}

// ─── Leaderboard ────────────────────────────────────────────────────────────

export async function fetchLeaderboard(currentUserId?: string): Promise<LeaderboardEntry[]> {
  const res = await apiJson<{ players: LeaderboardEntry[] }>('/api/leaderboard');
  if (!res.ok || !res.data || !Array.isArray(res.data.players)) {
    return [];
  }
  return res.data.players.map((entry) => ({
    ...entry,
    stagesCount: typeof entry.stagesCount === 'number' ? entry.stagesCount : 0,
    isCurrentUser: Boolean(currentUserId && entry.id === currentUserId),
  }));
}

// ─── Personal Arsenal (Custom Reframes CRUD) ────────────────────────────────

export async function loadCustomReframes(isAuthenticated?: boolean): Promise<CustomReframe[]> {
  if (isAuthenticated === false) {
    return readLocalArsenal();
  }

  const res = await apiJson<{ reframes: CustomReframe[] }>('/api/reframes');
  if (res.ok && res.data && Array.isArray(res.data.reframes)) {
    writeLocalArsenal(res.data.reframes);
    return res.data.reframes;
  }
  return readLocalArsenal();
}

export async function saveCustomReframe(
  input: {
    belief: string;
    patternId: string;
    reframe: string;
    notes?: string;
  },
  isAuthenticated?: boolean
): Promise<CustomReframe | null> {
  const trimmedBelief = input.belief.trim();
  const trimmedReframe = input.reframe.trim();
  if (!trimmedBelief || !trimmedReframe) return null;

  if (isAuthenticated !== false) {
    const res = await apiJson<{ ok: boolean; id: string; createdAt: string; reframe?: CustomReframe }>('/api/reframes', {
      method: 'POST',
      body: JSON.stringify({
        belief: trimmedBelief,
        patternId: input.patternId,
        reframe: trimmedReframe,
        notes: input.notes?.trim() || undefined,
      }),
    });

    if (res.ok && res.data) {
      const created: CustomReframe = res.data.reframe ?? {
        id: res.data.id,
        belief: trimmedBelief,
        patternId: input.patternId,
        reframe: trimmedReframe,
        notes: input.notes?.trim() || undefined,
        createdAt: res.data.createdAt,
      };
      const existing = readLocalArsenal().filter((r) => r.id !== created.id);
      writeLocalArsenal([created, ...existing].slice(0, 100));
      return created;
    }
  }

  // Guest or offline fallback
  const localItem: CustomReframe = {
    id: `local-${crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36)}`,
    belief: trimmedBelief,
    patternId: input.patternId,
    reframe: trimmedReframe,
    notes: input.notes?.trim() || undefined,
    createdAt: new Date().toISOString(),
  };
  writeLocalArsenal([localItem, ...readLocalArsenal()].slice(0, 100));
  return localItem;
}

export async function deleteCustomReframe(id: string, isAuthenticated?: boolean): Promise<boolean> {
  const remaining = readLocalArsenal().filter((item) => item.id !== id);
  writeLocalArsenal(remaining);

  if (isAuthenticated === false || id.startsWith('local-')) {
    return true;
  }

  const res = await apiJson<{ ok: boolean }>(`/api/reframes/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  return res.ok;
}

// ─── Cloud Health & Proxmox Live-Sparring Bridge ────────────────────────────

export async function checkCloudHealth(): Promise<{
  ok: boolean;
  proxmoxBridgeConfigured: boolean;
  version?: string;
}> {
  const res = await apiJson<{ ok: boolean; proxmoxBridgeConfigured?: boolean; version?: string }>('/api/health');
  if (!res.ok || !res.data) {
    return { ok: false, proxmoxBridgeConfigured: false };
  }
  return {
    ok: Boolean(res.data.ok),
    proxmoxBridgeConfigured: Boolean(res.data.proxmoxBridgeConfigured),
    version: res.data.version,
  };
}

export async function enqueueProxmoxSpar(payload: {
  sessionId: string;
  bossId: string;
  userMessage: string;
  history: Array<{ role: string; text: string; pattern?: string }>;
  context?: Record<string, unknown>;
}): Promise<{ ok: boolean; jobId?: string; proxmoxBridgeConfigured?: boolean; error?: string }> {
  const res = await apiJson<{ ok: boolean; jobId: string; proxmoxBridgeConfigured?: boolean }>('/api/spar/enqueue', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  if (!res.ok || !res.data) {
    return { ok: false, error: res.error || 'Could not enqueue sparring turn.' };
  }
  return {
    ok: true,
    jobId: res.data.jobId,
    proxmoxBridgeConfigured: Boolean(res.data.proxmoxBridgeConfigured),
  };
}

interface RawSparStatusResponse {
  jobId: string;
  status: 'pending' | 'claimed' | 'completed' | 'failed';
  reply?: {
    adversaryReply?: string;
    bossResponse?: string;
    detectedMove?: string;
    detectedPattern?: string;
    frameScore?: number;
    frameShiftScore?: number;
    coachingTip?: string;
    critique?: string;
  } | null;
  error?: string | null;
}

export async function pollProxmoxSparStatus(jobId: string): Promise<ProxmoxSparReply> {
  const res = await apiJson<RawSparStatusResponse>(`/api/spar/status/${encodeURIComponent(jobId)}`);
  if (!res.ok || !res.data) {
    return {
      jobId,
      status: 'failed',
      source: 'proxmox',
    };
  }

  const rawStatus = res.data.status;
  const mappedStatus: ProxmoxSparReply['status'] =
    rawStatus === 'pending'
      ? 'queued'
      : rawStatus === 'claimed'
        ? 'processing'
        : rawStatus === 'completed'
          ? 'completed'
          : 'failed';

  const reply = res.data.reply;
  return {
    jobId: res.data.jobId || jobId,
    status: mappedStatus,
    adversaryReply: reply?.adversaryReply ?? reply?.bossResponse,
    detectedMove: reply?.detectedMove ?? reply?.detectedPattern,
    frameScore: reply?.frameScore ?? reply?.frameShiftScore,
    coachingTip: reply?.coachingTip ?? reply?.critique,
    source: 'proxmox',
  };
}
