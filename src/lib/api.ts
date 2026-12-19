export interface AuthUser {
  id: string;
  username: string;
  displayName: string;
  avatarId: string;
  createdAt: string;
}

export interface PlayerState {
  xp: number;
  streakDays: number;
  lastActiveDate: string;
  soundEnabled: boolean;
  completedStages: string[];
  stageCheckpoints: Record<string, number>; // stageId -> saved step index on ✕ exit
  moveMastery: Record<string, number>;
  bossesDefeated: string[];
  totalCorrect: number;
  totalAnswered: number;
}

export interface LeaderboardEntry {
  id: string;
  displayName: string;
  avatarId: string;
  xp: number;
  streakDays: number;
}

export interface CustomReframe {
  id: string;
  belief_a: string;
  connector: string;
  belief_b: string;
  pattern_id: string;
  reframe_text: string;
  notes?: string;
  created_at: string;
}

export interface ProxmoxSparReply {
  bossResponse: string;
  detectedPattern: string;
  frameShiftScore: number;
  critique: string;
  bossDamage: number;
  bossCounterPattern?: string;
}

const STATE_KEY = 'double_speak_player_state_v2';
const REFRAMES_KEY = 'double_speak_arsenal_v2';

export function createDefaultState(): PlayerState {
  return {
    xp: 0,
    streakDays: 1,
    lastActiveDate: new Date().toISOString().slice(0, 10),
    soundEnabled: true,
    completedStages: [],
    stageCheckpoints: {},
    moveMastery: {},
    bossesDefeated: [],
    totalCorrect: 0,
    totalAnswered: 0,
  };
}

export function computeRank(xp: number): {
  level: number;
  title: string;
  league: string;
  nextLevelXp: number;
  currentLevelXp: number;
  pct: number;
} {
  const tiers = [
    { min: 0, title: 'Initiate', league: 'Obsidian Tier' },
    { min: 150, title: 'Frame Scout', league: 'Obsidian Tier' },
    { min: 380, title: 'Word Flipper', league: 'Cobalt Tier' },
    { min: 700, title: 'Lens Shifter', league: 'Cobalt Tier' },
    { min: 1100, title: 'Criteria Tactician', league: 'Amethyst Tier' },
    { min: 1600, title: 'Equation Breaker', league: 'Amethyst Tier' },
    { min: 2200, title: 'Virus Hunter', league: 'Solar Gold Tier' },
    { min: 3000, title: 'Frame Architect', league: 'Solar Gold Tier' },
    { min: 4000, title: 'Sovereign Speaker', league: 'Apex Prism' },
  ];
  let idx = 0;
  for (let i = 0; i < tiers.length; i++) {
    if (xp >= tiers[i].min) idx = i;
  }
  const currentLevelXp = tiers[idx].min;
  const nextLevelXp = idx < tiers.length - 1 ? tiers[idx + 1].min : tiers[idx].min + 1200;
  const pct = Math.min(100, Math.round(((xp - currentLevelXp) / (nextLevelXp - currentLevelXp)) * 100));
  return {
    level: idx + 1,
    title: tiers[idx].title,
    league: tiers[idx].league,
    nextLevelXp,
    currentLevelXp,
    pct,
  };
}

export function loadLocalState(): PlayerState {
  try {
    const raw = localStorage.getItem(STATE_KEY);
    if (!raw) return createDefaultState();
    return { ...createDefaultState(), ...JSON.parse(raw) };
  } catch {
    return createDefaultState();
  }
}

export function saveLocalState(state: PlayerState): void {
  try {
    localStorage.setItem(STATE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage limits
  }
}

// ─── Auth API ───────────────────────────────────────────────────────────────

export async function fetchCurrentUser(): Promise<AuthUser | null> {
  try {
    const res = await fetch('/api/auth/me', { credentials: 'include' });
    if (!res.ok) return null;
    const data = (await res.json()) as { user: AuthUser | null };
    return data.user;
  } catch {
    return null;
  }
}

export async function registerAccount(payload: {
  username: string;
  displayName: string;
  password: string;
  avatarId: string;
}): Promise<{ user?: AuthUser; error?: string }> {
  try {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = (await res.json()) as { user?: AuthUser; error?: string };
    return data;
  } catch {
    return { error: 'Network error. Please try again.' };
  }
}

export async function loginAccount(payload: {
  username: string;
  password: string;
}): Promise<{ user?: AuthUser; error?: string }> {
  try {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = (await res.json()) as { user?: AuthUser; error?: string };
    return data;
  } catch {
    return { error: 'Network error. Please try again.' };
  }
}

export async function updateAccountProfile(payload: {
  displayName: string;
  avatarId: string;
}): Promise<{ user?: AuthUser; error?: string }> {
  try {
    const res = await fetch('/api/auth/profile', {
      method: 'PATCH',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return (await res.json()) as { user?: AuthUser; error?: string };
  } catch {
    return { error: 'Could not update profile.' };
  }
}

export async function logoutAccount(): Promise<void> {
  try {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
  } catch {
    // ignore
  }
}

export async function fetchLeaderboard(): Promise<LeaderboardEntry[]> {
  try {
    const res = await fetch('/api/leaderboard');
    if (!res.ok) return [];
    const data = (await res.json()) as { players: LeaderboardEntry[] };
    return data.players ?? [];
  } catch {
    return [];
  }
}

// ─── Player State Sync ──────────────────────────────────────────────────────

export async function syncLoadState(isAuthenticated: boolean): Promise<{ state: PlayerState; synced: boolean }> {
  const local = loadLocalState();
  if (!isAuthenticated) return { state: local, synced: false };

  try {
    const res = await fetch('/api/state', { credentials: 'include' });
    if (!res.ok) return { state: local, synced: false };
    const data = (await res.json()) as { authenticated: boolean; state: PlayerState | null };
    if (data.authenticated && data.state) {
      // Cloud state wins for signed-in user (prevents family member cross-contamination on shared devices)
      saveLocalState(data.state);
      return { state: data.state, synced: true };
    }
    if (data.authenticated && !data.state) {
      // Seed brand-new account with any guest XP earned before signing up
      await syncSaveState(local, true);
      return { state: local, synced: true };
    }
    return { state: local, synced: false };
  } catch {
    return { state: local, synced: false };
  }
}

export async function syncSaveState(state: PlayerState, isAuthenticated: boolean): Promise<boolean> {
  saveLocalState(state);
  if (!isAuthenticated) return false;
  try {
    const res = await fetch('/api/state', {
      method: 'PUT',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(state),
    });
    return res.ok;
  } catch {
    return false;
  }
}

// ─── Arsenal Reframes ───────────────────────────────────────────────────────

export async function loadCustomReframes(isAuthenticated: boolean): Promise<CustomReframe[]> {
  let local: CustomReframe[] = [];
  try {
    local = JSON.parse(localStorage.getItem(REFRAMES_KEY) || '[]');
  } catch {
    local = [];
  }
  if (!isAuthenticated) return local;

  try {
    const res = await fetch('/api/reframes', { credentials: 'include' });
    if (!res.ok) return local;
    const data = (await res.json()) as { reframes: CustomReframe[] };
    localStorage.setItem(REFRAMES_KEY, JSON.stringify(data.reframes || []));
    return data.reframes || [];
  } catch {
    return local;
  }
}

export async function saveCustomReframe(
  entry: {
    beliefA: string;
    connector: string;
    beliefB: string;
    patternId: string;
    reframeText: string;
    notes?: string;
  },
  isAuthenticated: boolean
): Promise<CustomReframe> {
  const item: CustomReframe = {
    id: crypto.randomUUID(),
    belief_a: entry.beliefA,
    connector: entry.connector,
    belief_b: entry.beliefB,
    pattern_id: entry.patternId,
    reframe_text: entry.reframeText,
    notes: entry.notes || '',
    created_at: new Date().toISOString(),
  };
  if (isAuthenticated) {
    try {
      const res = await fetch('/api/reframes', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(entry),
      });
      if (res.ok) {
        const data = (await res.json()) as { id: string; createdAt: string };
        item.id = data.id;
        item.created_at = data.createdAt;
      }
    } catch {
      // offline fallback
    }
  }
  const prev: CustomReframe[] = JSON.parse(localStorage.getItem(REFRAMES_KEY) || '[]');
  localStorage.setItem(REFRAMES_KEY, JSON.stringify([item, ...prev]));
  return item;
}

export async function deleteCustomReframe(id: string, isAuthenticated: boolean): Promise<void> {
  const prev: CustomReframe[] = JSON.parse(localStorage.getItem(REFRAMES_KEY) || '[]');
  localStorage.setItem(REFRAMES_KEY, JSON.stringify(prev.filter((r) => r.id !== id)));
  if (isAuthenticated) {
    try {
      await fetch(`/api/reframes/${id}`, { method: 'DELETE', credentials: 'include' });
    } catch {
      // offline fallback
    }
  }
}

// ─── Health & Proxmox Live Sparring ─────────────────────────────────────────

export async function checkCloudHealth(): Promise<{ ok: boolean; proxmoxBridgeConfigured: boolean }> {
  try {
    const res = await fetch('/api/health');
    if (!res.ok) return { ok: false, proxmoxBridgeConfigured: false };
    return (await res.json()) as { ok: boolean; proxmoxBridgeConfigured: boolean };
  } catch {
    return { ok: false, proxmoxBridgeConfigured: false };
  }
}

export async function enqueueProxmoxSpar(payload: {
  sessionId: string;
  bossId: string;
  userMessage: string;
  history: Array<{ role: string; text: string; pattern?: string }>;
}): Promise<{ jobId: string; proxmoxBridgeConfigured: boolean } | null> {
  try {
    const res = await fetch('/api/spar/enqueue', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) return null;
    return (await res.json()) as { jobId: string; proxmoxBridgeConfigured: boolean };
  } catch {
    return null;
  }
}

export async function pollProxmoxSparStatus(jobId: string): Promise<{
  status: 'pending' | 'claimed' | 'completed' | 'failed';
  reply: ProxmoxSparReply | null;
  error: string | null;
} | null> {
  try {
    const res = await fetch(`/api/spar/status/${jobId}`, { credentials: 'include' });
    if (!res.ok) return null;
    return (await res.json()) as {
      status: 'pending' | 'claimed' | 'completed' | 'failed';
      reply: ProxmoxSparReply | null;
      error: string | null;
    };
  } catch {
    return null;
  }
}
