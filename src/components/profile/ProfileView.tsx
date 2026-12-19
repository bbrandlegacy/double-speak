import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  Check,
  ChevronDown,
  ChevronUp,
  Cloud,
  Cpu,
  Crown,
  Edit3,
  Flame,
  HelpCircle,
  LogIn,
  LogOut,
  Moon,
  RefreshCw,
  Shield,
  Sparkles,
  Sun,
  Swords,
  Target,
  Trophy,
  Volume2,
  VolumeX,
  ArrowUpRight,
} from 'lucide-react';
import type { AuthUser, LeaderboardEntry, PlayerState } from '../../types/game';
import { ALL_STAGES, COURSES } from '../../data/courses';
import { FRAME_MOVES } from '../../data/moves';
import {
  computeRank,
  fetchLeaderboard,
  updateAccountProfile,
} from '../../lib/api';
import {
  ACCENT_STYLES,
  AVATAR_OPTIONS,
  AtelierCard,
  Button3D,
  PlayerAvatar,
  SectionPill,
} from '../ui/Primitives';
import { PatternGlyph } from '../ui/PatternGlyph';
import { sound } from '../../lib/sound';

export interface ProfileViewProps {
  user: AuthUser | null;
  state: PlayerState;
  theme: 'light' | 'dark';
  proxmoxConnected: boolean;
  syncTick?: number;
  onToggleTheme: () => void;
  onToggleSound: () => void;
  onOpenAuth: (mode?: 'signup' | 'signin') => void;
  onSignOut: () => void;
  onUserUpdated: (user: AuthUser) => void;
  onPracticeMoveInForge: (moveId: string) => void;
  onOpenWelcome: () => void;
  onOpenCrucible: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  user,
  state,
  theme,
  proxmoxConnected,
  syncTick = 0,
  onToggleTheme,
  onToggleSound,
  onOpenAuth,
  onSignOut,
  onUserUpdated,
  onPracticeMoveInForge,
  onOpenWelcome,
  onOpenCrucible,
}) => {
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState(user?.displayName ?? '');
  const [editAvatar, setEditAvatar] = useState(user?.avatarId ?? AVATAR_OPTIONS[0].id);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);

  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loadingBoard, setLoadingBoard] = useState(true);
  const [showRoadmapDrawer, setShowRoadmapDrawer] = useState(false);

  const emblemChoices = AVATAR_OPTIONS.slice(0, 6);
  const rank = useMemo(() => computeRank(state.xp), [state.xp]);
  const rankAccent = ACCENT_STYLES[rank.color];

  const rankProgressPct = useMemo(() => {
    if (rank.nextXp === null) return 100;
    const span = Math.max(1, rank.nextXp - rank.minXp);
    const earned = Math.max(0, state.xp - rank.minXp);
    return Math.min(100, Math.round((earned / span) * 100));
  }, [rank, state.xp]);

  const accuracyPct =
    state.totalAnswered > 0
      ? Math.round((state.totalCorrect / state.totalAnswered) * 100)
      : 100;

  const trainedMoveCount = useMemo(
    () => FRAME_MOVES.filter((m) => (state.moveMastery[m.id] ?? 0) > 0).length,
    [state.moveMastery]
  );

  const achievements = useMemo(
    () => [
      {
        id: 'first-stage',
        title: 'First Frame Shift',
        desc: 'Complete your first stage',
        unlocked: state.completedStages.length >= 1,
        icon: Sparkles,
      },
      {
        id: 'streak-3',
        title: 'Momentum Keeper',
        desc: 'Reach a 3-day streak',
        unlocked: state.streakDays >= 3,
        icon: Flame,
      },
      {
        id: 'sharp-reflex',
        title: 'Sharp Reflex',
        desc: 'Nail 15+ frame checks',
        unlocked: state.totalCorrect >= 15,
        icon: Target,
      },
      {
        id: 'boss-slayer',
        title: 'Arena Victor',
        desc: 'Defeat a Crucible boss',
        unlocked: state.bossesDefeated.length >= 1,
        icon: Swords,
      },
      {
        id: 'move-collector',
        title: 'Tactical Range',
        desc: 'Train 7+ distinct moves',
        unlocked: trainedMoveCount >= 7,
        icon: Award,
      },
      {
        id: 'sovereign',
        title: 'Sovereign Graduate',
        desc: `Clear all ${ALL_STAGES.length} stages`,
        unlocked: state.completedStages.length >= ALL_STAGES.length,
        icon: Crown,
      },
    ],
    [state.completedStages.length, state.streakDays, state.totalCorrect, state.bossesDefeated.length, trainedMoveCount]
  );

  const loadBoard = async () => {
    setLoadingBoard(true);
    try {
      const list = await fetchLeaderboard(user?.id);
      setLeaderboard(list);
    } finally {
      setLoadingBoard(false);
    }
  };

  useEffect(() => {
    void loadBoard();
  }, [user?.id, state.xp, syncTick]);

  useEffect(() => {
    if (user) {
      setEditName(user.displayName);
      setEditAvatar(user.avatarId);
    }
  }, [user]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setProfileError(null);
    const trimmed = editName.trim();
    if (!trimmed) {
      setProfileError('Display name cannot be empty.');
      return;
    }
    setSavingProfile(true);
    try {
      const res = await updateAccountProfile({
        displayName: trimmed,
        avatarId: editAvatar,
      });
      if (!res.ok) {
        sound.playError();
        setProfileError(res.error);
        return;
      }
      sound.playSuccess();
      onUserUpdated(res.user);
      setEditing(false);
      void loadBoard();
    } finally {
      setSavingProfile(false);
    }
  };

  const expansionCourse = COURSES.find((c) => c.status === 'coming-soon');

  return (
    <div className="mx-auto w-full max-w-4xl space-y-5 pb-10">
      {/* Profile Hero Card */}
      <AtelierCard variant="hero" padding="lg" className="space-y-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4 min-w-0">
            <PlayerAvatar avatarId={user?.avatarId ?? 'prism'} size="xl" ring />
            <div className="min-w-0 flex-1">
              <div className="mb-1 flex flex-wrap items-center gap-2">
                <SectionPill color={rank.color} solid>
                  Tier {rank.badge} · {rank.title}
                </SectionPill>
                {user ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-800 dark:border-emerald-500/35 dark:bg-emerald-500/15 dark:text-emerald-200">
                    <Cloud className="h-3 w-3" />
                    Cloud Synced
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#D5CCB9] bg-[#F1EDE5] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#52576E] dark:border-[#373D54] dark:bg-[#1E2230] dark:text-[#A4AAC0]">
                    Guest Mode
                  </span>
                )}
              </div>

              <h1 className="truncate font-editorial text-3xl leading-tight text-[#141624] dark:text-[#F5F2EB]">
                {user ? user.displayName : 'Guest Learner'}
              </h1>
              <p className="truncate text-xs font-medium text-[#52576E] dark:text-[#A4AAC0]">
                {user
                  ? `@${user.username}`
                  : 'Create a free account to sync progress across devices & join the leaderboard.'}
              </p>
            </div>
          </div>

          {/* Account Actions */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {user ? (
              <>
                <Button3D
                  variant="neutral"
                  size="sm"
                  onClick={() => {
                    setEditing((v) => !v);
                    setProfileError(null);
                  }}
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  <span>{editing ? 'Cancel' : 'Edit Profile'}</span>
                </Button3D>
                <Button3D variant="neutral" size="sm" onClick={onSignOut}>
                  <LogOut className="h-3.5 w-3.5 text-rose-600 dark:text-rose-400" />
                  <span>Sign Out</span>
                </Button3D>
              </>
            ) : (
              <>
                <Button3D variant="primary" size="md" onClick={() => onOpenAuth('signup')}>
                  <Sparkles className="h-4 w-4" />
                  <span>Create Free Account</span>
                </Button3D>
                <Button3D variant="neutral" size="md" onClick={() => onOpenAuth('signin')}>
                  <LogIn className="h-4 w-4" />
                  <span>Sign In</span>
                </Button3D>
              </>
            )}
          </div>
        </div>

        {/* Rank Progress Bar */}
        <div className="space-y-1.5 pt-1">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className={rankAccent.text}>
              {rank.nextXp !== null
                ? `${rank.nextXp - state.xp} XP to next rank`
                : 'Maximum Sovereign Voice Rank Achieved'}
            </span>
            <span className="font-mono-code font-bold text-[#141624] dark:text-[#F5F2EB]">
              {state.xp} {rank.nextXp !== null ? `/ ${rank.nextXp} XP` : 'XP'}
            </span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#E5DFD3] dark:bg-[#282D3E]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-600 via-violet-500 to-amber-500 transition-all duration-500 dark:from-indigo-400 dark:via-violet-400 dark:to-amber-400"
              style={{ width: `${Math.max(rankProgressPct, 4)}%` }}
            />
          </div>
        </div>

        {/* Inline Edit Profile Drawer */}
        {editing && user && (
          <form
            onSubmit={handleSaveProfile}
            className="mt-3 space-y-4 rounded-2xl border border-[#E5DFD3] bg-[#F8F6F1] p-4 dark:border-[#282D3E] dark:bg-[#1E2230]"
          >
            <div>
              <label
                htmlFor="profile-edit-name"
                className="mb-1.5 block text-xs font-bold text-[#141624] dark:text-[#F5F2EB]"
              >
                Display Name
              </label>
              <input
                id="profile-edit-name"
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full rounded-xl border border-[#D5CCB9] bg-white px-3.5 py-2 text-sm font-semibold text-[#141624] focus:border-indigo-500 focus:outline-none dark:border-[#373D54] dark:bg-[#171A24] dark:text-[#F5F2EB]"
              />
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-bold text-[#141624] dark:text-[#F5F2EB]">
                  Select Emblem
                </span>
                <span className="text-[11px] font-semibold text-indigo-700 dark:text-indigo-300">
                  {emblemChoices.find((e) => e.id === editAvatar)?.label}
                </span>
              </div>
              <div className="grid grid-cols-6 gap-2">
                {emblemChoices.map((opt) => {
                  const selected = editAvatar === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-label={`Choose ${opt.label} emblem`}
                      title={opt.label}
                      onClick={() => {
                        sound.playClick();
                        setEditAvatar(opt.id);
                      }}
                      className={`flex items-center justify-center rounded-2xl border-2 p-1 transition ${
                        selected
                          ? 'border-indigo-600 bg-indigo-50 dark:border-amber-400 dark:bg-amber-400/15'
                          : 'border-transparent hover:border-[#D5CCB9] dark:hover:border-[#373D54]'
                      }`}
                    >
                      <PlayerAvatar avatarId={opt.id} size="sm" />
                    </button>
                  );
                })}
              </div>
            </div>

            {profileError && (
              <p className="text-xs font-bold text-rose-600 dark:text-rose-400">{profileError}</p>
            )}

            <div className="flex justify-end gap-2">
              <Button3D
                variant="neutral"
                size="sm"
                onClick={() => setEditing(false)}
              >
                Cancel
              </Button3D>
              <Button3D
                type="submit"
                variant="emerald"
                size="sm"
                disabled={savingProfile}
              >
                <Check className="h-3.5 w-3.5" />
                <span>{savingProfile ? 'Saving…' : 'Save Changes'}</span>
              </Button3D>
            </div>
          </form>
        )}
      </AtelierCard>

      {/* 4-Card Stats Grid */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <AtelierCard padding="sm">
          <div className="font-mono-code text-[10px] font-bold uppercase tracking-wider text-[#52576E] dark:text-[#A4AAC0]">
            Total XP
          </div>
          <div className="mt-1 font-mono-code text-2xl font-extrabold text-amber-600 dark:text-amber-300">
            {state.xp}
          </div>
          <div className="mt-0.5 text-[11px] font-medium text-[#52576E] dark:text-[#A4AAC0]">
            Rank {rank.badge}
          </div>
        </AtelierCard>

        <AtelierCard padding="sm">
          <div className="font-mono-code text-[10px] font-bold uppercase tracking-wider text-[#52576E] dark:text-[#A4AAC0]">
            Daily Streak
          </div>
          <div className="mt-1 flex items-center gap-1.5 font-mono-code text-2xl font-extrabold text-rose-600 dark:text-rose-400">
            <Flame className="h-5 w-5 fill-current" />
            <span>{state.streakDays}d</span>
          </div>
          <div className="mt-0.5 text-[11px] font-medium text-[#52576E] dark:text-[#A4AAC0]">
            Active cadence
          </div>
        </AtelierCard>

        <AtelierCard padding="sm">
          <div className="font-mono-code text-[10px] font-bold uppercase tracking-wider text-[#52576E] dark:text-[#A4AAC0]">
            Accuracy
          </div>
          <div className="mt-1 font-mono-code text-2xl font-extrabold text-emerald-700 dark:text-emerald-300">
            {accuracyPct}%
          </div>
          <div className="mt-0.5 text-[11px] font-medium text-[#52576E] dark:text-[#A4AAC0]">
            {state.totalCorrect}/{state.totalAnswered} reps
          </div>
        </AtelierCard>

        <AtelierCard padding="sm">
          <div className="font-mono-code text-[10px] font-bold uppercase tracking-wider text-[#52576E] dark:text-[#A4AAC0]">
            Campaign
          </div>
          <div className="mt-1 font-mono-code text-2xl font-extrabold text-indigo-700 dark:text-indigo-300">
            {state.completedStages.length}/{ALL_STAGES.length}
          </div>
          <div className="mt-0.5 text-[11px] font-medium text-[#52576E] dark:text-[#A4AAC0]">
            Stages cleared
          </div>
        </AtelierCard>
      </div>

      {/* Family & Friends Leaderboard (Mobile-Crisp Single-Line Rows at 390px) */}
      <AtelierCard padding="md" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Trophy className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-300" />
            <h2 className="truncate text-sm font-extrabold text-[#141624] dark:text-[#F5F2EB]">
              Family & Friends Leaderboard
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              void loadBoard();
            }}
            aria-label="Refresh leaderboard"
            className="inline-flex items-center gap-1 rounded-lg border border-[#E5DFD3] bg-[#F8F6F1] px-2.5 py-1 text-[11px] font-bold text-[#52576E] transition hover:text-[#141624] dark:border-[#282D3E] dark:bg-[#1E2230] dark:text-[#A4AAC0] dark:hover:text-[#F5F2EB]"
          >
            <RefreshCw className={`h-3 w-3 ${loadingBoard ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        {loadingBoard ? (
          <div className="py-5 text-center text-xs font-medium text-[#52576E] dark:text-[#A4AAC0]">
            Loading standings…
          </div>
        ) : leaderboard.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#D5CCB9] bg-[#F8F6F1] px-4 py-5 text-center text-xs text-[#52576E] dark:border-[#373D54] dark:bg-[#1E2230] dark:text-[#A4AAC0]">
            No ranked players yet — create an account and claim #1!
          </div>
        ) : (
          <div className="space-y-1.5">
            {leaderboard.slice(0, 10).map((entry, idx) => {
              const pos = idx + 1;
              const isMe = Boolean(entry.isCurrentUser);
              const medalClass =
                pos === 1
                  ? 'bg-amber-400 text-[#141624]'
                  : pos === 2
                  ? 'bg-slate-300 text-[#141624]'
                  : pos === 3
                  ? 'bg-amber-700/80 text-white'
                  : 'bg-[#F1EDE5] text-[#52576E] dark:bg-[#1E2230] dark:text-[#A4AAC0]';

              return (
                <div
                  key={entry.id}
                  className={`flex items-center gap-2.5 rounded-xl border px-3 py-2 ${
                    isMe
                      ? 'border-indigo-400 bg-indigo-50/75 dark:border-amber-400/50 dark:bg-amber-400/10'
                      : 'border-[#E5DFD3] bg-white dark:border-[#282D3E] dark:bg-[#171A24]'
                  }`}
                >
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg font-mono-code text-[11px] font-extrabold ${medalClass}`}
                  >
                    {pos}
                  </span>
                  <PlayerAvatar avatarId={entry.avatarId} size="xs" />
                  <div className="flex min-w-0 flex-1 items-center gap-1.5">
                    <span className="truncate text-xs font-extrabold text-[#141624] dark:text-[#F5F2EB]">
                      {entry.displayName}
                    </span>
                    {isMe && (
                      <span className="shrink-0 rounded-md bg-indigo-600 px-1.5 py-0.5 font-mono-code text-[9px] font-extrabold uppercase tracking-wider text-white dark:bg-amber-400 dark:text-[#141624]">
                        YOU
                      </span>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-2 font-mono-code text-xs font-bold">
                    <span className="hidden items-center gap-0.5 text-[11px] text-rose-600 sm:inline-flex dark:text-rose-400">
                      <Flame className="h-3 w-3 fill-current" />
                      {entry.streakDays}
                    </span>
                    <span className="text-[#141624] dark:text-[#F5F2EB]">
                      {entry.xp} <span className="text-[10px] text-[#52576E] dark:text-[#A4AAC0]">XP</span>
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </AtelierCard>

      {/* 6 Achievements Trophy Case */}
      <AtelierCard padding="md" className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Award className="h-4 w-4 text-indigo-600 dark:text-indigo-300" />
            <h2 className="text-sm font-extrabold text-[#141624] dark:text-[#F5F2EB]">
              Achievements
            </h2>
          </div>
          <span className="font-mono-code text-xs font-bold text-[#52576E] dark:text-[#A4AAC0]">
            {achievements.filter((a) => a.unlocked).length} / {achievements.length}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {achievements.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.id}
                className={`rounded-2xl border p-3 transition ${
                  item.unlocked
                    ? 'border-amber-300/90 bg-amber-50/55 dark:border-amber-400/35 dark:bg-amber-400/10'
                    : 'border-[#E5DFD3] bg-[#F8F6F1]/70 opacity-65 dark:border-[#282D3E] dark:bg-[#1E2230]/60'
                }`}
              >
                <div className="mb-1.5 flex items-center justify-between">
                  <span
                    className={`inline-flex h-8 w-8 items-center justify-center rounded-xl ${
                      item.unlocked
                        ? 'bg-amber-400 text-[#141624] shadow-xs'
                        : 'bg-[#E5DFD3] text-[#52576E] dark:bg-[#282D3E] dark:text-[#A4AAC0]'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  {item.unlocked && (
                    <span className="font-mono-code text-[9.5px] font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                      Unlocked
                    </span>
                  )}
                </div>
                <div className="text-xs font-extrabold text-[#141624] dark:text-[#F5F2EB]">
                  {item.title}
                </div>
                <div className="mt-0.5 text-[11px] leading-snug text-[#52576E] dark:text-[#A4AAC0]">
                  {item.desc}
                </div>
              </div>
            );
          })}
        </div>
      </AtelierCard>

      {/* 14-Move Mastery Grid (Tap jumps straight to Forge!) */}
      <AtelierCard padding="md" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-extrabold text-[#141624] dark:text-[#F5F2EB]">
              14-Move Mastery Deck
            </h2>
            <p className="text-[11px] text-[#52576E] dark:text-[#A4AAC0]">
              Tap any move to jump straight into Word Forge and practice live comebacks.
            </p>
          </div>
          <span className="font-mono-code text-xs font-bold text-indigo-700 dark:text-indigo-300">
            {trainedMoveCount}/14 Active
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {FRAME_MOVES.map((move) => {
            const reps = state.moveMastery[move.id] ?? 0;
            const pct = Math.min(100, Math.round((reps / 5) * 100));
            const accent = ACCENT_STYLES[move.color];

            return (
              <button
                key={move.id}
                type="button"
                onClick={() => {
                  sound.playClick();
                  onPracticeMoveInForge(move.id);
                }}
                className="group flex flex-col gap-2 rounded-2xl border border-[#E5DFD3] bg-[#F8F6F1]/75 p-3 text-left transition hover:border-indigo-400 hover:bg-white dark:border-[#282D3E] dark:bg-[#1E2230]/75 dark:hover:border-indigo-400/50 dark:hover:bg-[#171A24]"
              >
                <div className="flex items-center justify-between gap-1">
                  <span
                    className={`inline-flex h-7 w-7 items-center justify-center rounded-lg border ${accent.badge}`}
                  >
                    <PatternGlyph patternId={move.id} size={15} />
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#52576E] opacity-60 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100 dark:text-[#A4AAC0]" />
                </div>

                <div className="min-w-0">
                  <div className="truncate text-xs font-extrabold text-[#141624] dark:text-[#F5F2EB]">
                    {move.name}
                  </div>
                  <div className="font-mono-code text-[10px] font-semibold text-[#52576E] dark:text-[#A4AAC0]">
                    {reps === 0 ? 'Untrained' : `${reps} ${reps === 1 ? 'rep' : 'reps'}`}
                  </div>
                </div>

                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E5DFD3] dark:bg-[#282D3E]">
                  <div
                    className={`h-full rounded-full transition-all ${accent.bgSolid}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </AtelierCard>

      {/* Studio Preferences (Theme, Sound & How It Works) */}
      <AtelierCard padding="md" className="space-y-3">
        <h2 className="text-sm font-extrabold text-[#141624] dark:text-[#F5F2EB]">
          Studio Preferences
        </h2>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {/* Theme Toggle */}
          <button
            type="button"
            onClick={onToggleTheme}
            className="flex items-center justify-between gap-3 rounded-2xl border border-[#E5DFD3] bg-[#F8F6F1] p-3.5 text-left transition hover:border-indigo-400 dark:border-[#282D3E] dark:bg-[#1E2230]"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              {theme === 'dark' ? (
                <Moon className="h-4 w-4 shrink-0 text-amber-300" />
              ) : (
                <Sun className="h-4 w-4 shrink-0 text-amber-600" />
              )}
              <div className="min-w-0">
                <div className="truncate text-xs font-extrabold text-[#141624] dark:text-[#F5F2EB]">
                  {theme === 'dark' ? 'Midnight Luxury' : 'Daylight Atelier'}
                </div>
                <div className="text-[11px] text-[#52576E] dark:text-[#A4AAC0]">
                  Tap to switch theme
                </div>
              </div>
            </div>
            <span className="shrink-0 rounded-full bg-indigo-100 px-2 py-0.5 font-mono-code text-[10px] font-bold text-indigo-800 dark:bg-amber-400/20 dark:text-amber-200">
              {theme === 'dark' ? 'DARK' : 'LIGHT'}
            </span>
          </button>

          {/* Audio Toggle */}
          <button
            type="button"
            onClick={onToggleSound}
            className="flex items-center justify-between gap-3 rounded-2xl border border-[#E5DFD3] bg-[#F8F6F1] p-3.5 text-left transition hover:border-indigo-400 dark:border-[#282D3E] dark:bg-[#1E2230]"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              {state.soundEnabled ? (
                <Volume2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <VolumeX className="h-4 w-4 shrink-0 text-[#52576E] dark:text-[#A4AAC0]" />
              )}
              <div className="min-w-0">
                <div className="truncate text-xs font-extrabold text-[#141624] dark:text-[#F5F2EB]">
                  Tactile Audio
                </div>
                <div className="text-[11px] text-[#52576E] dark:text-[#A4AAC0]">
                  Web Audio chimes
                </div>
              </div>
            </div>
            <span
              className={`shrink-0 rounded-full px-2 py-0.5 font-mono-code text-[10px] font-bold ${
                state.soundEnabled
                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200'
                  : 'bg-[#E5DFD3] text-[#52576E] dark:bg-[#282D3E] dark:text-[#A4AAC0]'
              }`}
            >
              {state.soundEnabled ? 'ON' : 'OFF'}
            </span>
          </button>

          {/* How It Works */}
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onOpenWelcome();
            }}
            className="flex items-center justify-between gap-3 rounded-2xl border border-[#E5DFD3] bg-[#F8F6F1] p-3.5 text-left transition hover:border-indigo-400 dark:border-[#282D3E] dark:bg-[#1E2230]"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <HelpCircle className="h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-300" />
              <div className="min-w-0">
                <div className="truncate text-xs font-extrabold text-[#141624] dark:text-[#F5F2EB]">
                  Interactive Tour
                </div>
                <div className="text-[11px] text-[#52576E] dark:text-[#A4AAC0]">
                  Replay 1-tap demo
                </div>
              </div>
            </div>
            <ArrowUpRight className="h-4 w-4 shrink-0 text-[#52576E] dark:text-[#A4AAC0]" />
          </button>
        </div>
      </AtelierCard>

      {/* Collapsible Phase 2 NLP + Proxmox Live Agent Drawer */}
      <AtelierCard padding="none" className="overflow-hidden">
        <button
          type="button"
          onClick={() => {
            sound.playClick();
            setShowRoadmapDrawer((v) => !v);
          }}
          className="flex w-full items-center justify-between gap-3 p-4 text-left transition hover:bg-[#F8F6F1]/70 dark:hover:bg-[#1E2230]/60"
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-400/30 dark:bg-violet-500/15 dark:text-violet-200">
              <Cpu className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <div className="truncate text-sm font-extrabold text-[#141624] dark:text-[#F5F2EB]">
                Phase 2 Expansion & Proxmox Live Agent
              </div>
              <div className="truncate text-xs text-[#52576E] dark:text-[#A4AAC0]">
                Upcoming NLP Mastery syllabus & zero-inbound sparring bridge status
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span
              className={`hidden rounded-full px-2.5 py-0.5 font-mono-code text-[10px] font-bold sm:inline-flex ${
                proxmoxConnected
                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200'
                  : 'bg-[#F1EDE5] text-[#52576E] dark:bg-[#1E2230] dark:text-[#A4AAC0]'
              }`}
            >
              {proxmoxConnected ? 'BRIDGE ONLINE' : 'LOCAL ENGINE'}
            </span>
            {showRoadmapDrawer ? (
              <ChevronUp className="h-4 w-4 text-[#52576E] dark:text-[#A4AAC0]" />
            ) : (
              <ChevronDown className="h-4 w-4 text-[#52576E] dark:text-[#A4AAC0]" />
            )}
          </div>
        </button>

        {showRoadmapDrawer && (
          <div className="space-y-4 border-t border-[#E5DFD3] bg-[#F8F6F1]/70 p-4 dark:border-[#282D3E] dark:bg-[#1E2230]/50">
            {/* Proxmox Bridge Card */}
            <div className="rounded-2xl border border-[#E5DFD3] bg-white p-3.5 dark:border-[#282D3E] dark:bg-[#171A24]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Shield className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  <span className="text-xs font-extrabold text-[#141624] dark:text-[#F5F2EB]">
                    Zero-Inbound Proxmox Live Sparring Bridge
                  </span>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 font-mono-code text-[10px] font-bold ${
                    proxmoxConnected
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200'
                      : 'bg-amber-100 text-amber-800 dark:bg-amber-400/20 dark:text-amber-200'
                  }`}
                >
                  {proxmoxConnected ? 'LIVE WORKER READY' : 'FALLBACK EVALUATOR ACTIVE'}
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#52576E] dark:text-[#A4AAC0]">
                Turns queued in The Sovereign Adversary arena are claimed securely via outbound polling from your
                private Proxmox agent — zero inbound ports required, with instant built-in local Frame-Craft scoring
                whenever the remote worker is offline.
              </p>
              <div className="mt-3">
                <Button3D variant="neutral" size="sm" onClick={onOpenCrucible}>
                  <Swords className="h-3.5 w-3.5" />
                  <span>Open Live Sparring Arena</span>
                </Button3D>
              </div>
            </div>

            {/* Phase 2 NLP Preview */}
            {expansionCourse && (
              <div className="rounded-2xl border border-[#E5DFD3] bg-white p-3.5 dark:border-[#282D3E] dark:bg-[#171A24]">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-[#141624] dark:text-[#F5F2EB]">
                    Phase 2 · {expansionCourse.title}
                  </span>
                  <SectionPill color="gold">Coming Soon</SectionPill>
                </div>
                <ul className="space-y-1.5">
                  {expansionCourse.previewTopics?.map((topic) => (
                    <li
                      key={topic}
                      className="flex items-start gap-2 text-xs leading-relaxed text-[#52576E] dark:text-[#A4AAC0]"
                    >
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500 dark:bg-amber-400" />
                      <span>{topic}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </AtelierCard>
    </div>
  );
};
