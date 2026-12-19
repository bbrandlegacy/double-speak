import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Award,
  Check,
  ChevronDown,
  ChevronUp,
  Cloud,
  Cpu,
  Edit3,
  Flame,
  LogIn,
  LogOut,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  Target,
  Trophy,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import {
  computeRank,
  fetchLeaderboard,
  updateAccountProfile,
  type AuthUser,
  type LeaderboardEntry,
  type PlayerState,
} from '../lib/api';
import { ALL_STAGES } from '../data/curriculum';
import { ACCENT_STYLES, FRAME_MOVES } from '../data/patterns';
import { PatternGlyph } from './PatternShapeSVG';
import { AVATAR_OPTIONS, PlayerAvatar } from './PlayerAvatar';
import { sound } from '../lib/sound';

interface ProfileViewProps {
  user: AuthUser | null;
  state: PlayerState;
  cloudSynced: boolean;
  proxmoxConnected: boolean;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
  onUserUpdated: (user: AuthUser) => void;
  onSignOut: () => void;
  onToggleSound: () => void;
  onPracticeMove: (moveId: string) => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  user,
  state,
  cloudSynced,
  proxmoxConnected,
  theme,
  onToggleTheme,
  onOpenAuth,
  onUserUpdated,
  onSignOut,
  onToggleSound,
  onPracticeMove,
}) => {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState(user?.displayName || '');
  const [editAvatar, setEditAvatar] = useState(user?.avatarId || 'diamond');
  const [savingEdit, setSavingEdit] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const rank = computeRank(state.xp);
  const accuracy =
    state.totalAnswered > 0 ? Math.round((state.totalCorrect / state.totalAnswered) * 100) : 100;
  const totalStages = ALL_STAGES.length;
  const completedCount = state.completedStages.length;

  useEffect(() => {
    fetchLeaderboard().then(setLeaderboard);
  }, [user, state.xp, cloudSynced]);

  useEffect(() => {
    if (user) {
      setEditName(user.displayName);
      setEditAvatar(user.avatarId);
    }
  }, [user]);

  const handleSaveProfile = async () => {
    if (!user || !editName.trim()) return;
    setSavingEdit(true);
    const res = await updateAccountProfile({
      displayName: editName.trim(),
      avatarId: editAvatar,
    });
    setSavingEdit(false);
    if (res.user) {
      sound.playSuccess();
      onUserUpdated(res.user);
      setEditing(false);
    } else {
      sound.playError();
    }
  };

  const masteredMovesCount = FRAME_MOVES.filter((m) => (state.moveMastery[m.id] || 0) >= 60).length;

  const achievements = [
    {
      id: 'first-stage',
      title: 'First Spark',
      desc: 'Complete your first Skill Path stage',
      unlocked: completedCount >= 1,
      accent: 'cyan' as const,
    },
    {
      id: 'sec-1',
      title: 'Frame Awakened',
      desc: 'Clear all 3 stages in Section 1',
      unlocked:
        state.completedStages.includes('s1-1') &&
        state.completedStages.includes('s1-2') &&
        state.completedStages.includes('s1-3'),
      accent: 'emerald' as const,
    },
    {
      id: 'xp-500',
      title: '500 XP Vanguard',
      desc: 'Earn 500+ total XP across lessons & Forge',
      unlocked: state.xp >= 500,
      accent: 'gold' as const,
    },
    {
      id: 'sharp-aim',
      title: 'Razor Reflex',
      desc: 'Hold 80%+ accuracy over 10+ questions',
      unlocked: state.totalAnswered >= 10 && accuracy >= 80,
      accent: 'violet' as const,
    },
    {
      id: 'boss-slayer',
      title: 'Frame Duelist',
      desc: 'Defeat your first Crucible adversary',
      unlocked: state.bossesDefeated.length >= 1,
      accent: 'crimson' as const,
    },
    {
      id: 'sovereign',
      title: 'Sovereign Graduate',
      desc: 'Complete all 10 campaign sections',
      unlocked: completedCount >= totalStages,
      accent: 'gold' as const,
    },
  ];

  const nlpRoadmap = [
    { name: 'Meta Model Precision', desc: 'Spot hidden deletions, distortions & generalizations in real time.' },
    { name: 'Milton Model Hypnotic Frames', desc: 'Artfully vague persuasion & effortless rapport bridges.' },
    { name: 'Submodality Shifts', desc: 'Rewire visual, auditory, and kinesthetic emotional intensity.' },
    { name: 'Anchoring & Timeline Shifts', desc: 'Trigger peak calm and clarity under live conversational pressure.' },
  ];

  return (
    <div className="mx-auto max-w-3xl space-y-5 pb-6">
      {/* Player Hero Card */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel-glow rounded-3xl p-5 sm:p-6 space-y-5"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <PlayerAvatar avatarId={user?.avatarId || 'diamond'} size={64} />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 font-mono-tech text-[10px] font-bold uppercase tracking-wider text-indigo-700 dark:border-indigo-400/40 dark:bg-indigo-400/15 dark:text-indigo-200">
                  LVL {rank.level} · {rank.title}
                </span>
                <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 font-mono-tech text-[10px] font-bold uppercase text-amber-800 dark:border-amber-400/35 dark:bg-amber-400/10 dark:text-amber-300">
                  {rank.league}
                </span>
              </div>
              <h2 className="mt-1.5 truncate font-editorial text-3xl text-slate-900 dark:text-[#F5F2EB]">
                {user ? user.displayName : 'Guest Player'}
              </h2>
              <p className="flex items-center gap-1.5 font-mono-tech text-[11px] text-slate-500 dark:text-slate-400">
                {user ? (
                  <>
                    <span>@{user.username}</span>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400">
                      <Cloud className="h-3 w-3" /> {cloudSynced ? 'Cloud Synced' : 'Account Active'}
                    </span>
                  </>
                ) : (
                  <span>Playing locally · Create a free account to save & compete</span>
                )}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {user ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setEditing((v) => !v);
                  }}
                  className="btn-3d-neutral inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold text-slate-700 dark:text-slate-200"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  Edit Profile
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    onSignOut();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-700 transition hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-950/30 dark:text-rose-200 dark:hover:bg-rose-950/50"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    sound.playSwap();
                    onOpenAuth('register');
                  }}
                  className="btn-3d-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-extrabold"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Create Account
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    onOpenAuth('login');
                  }}
                  className="btn-3d-neutral inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-700 dark:text-slate-200"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  Sign In
                </button>
              </>
            )}
          </div>
        </div>

        {/* Inline Edit Profile Drawer */}
        {editing && user && (
          <div className="rounded-2xl border border-indigo-200 bg-[#FAF8F4] p-4 space-y-3 dark:border-amber-400/35 dark:bg-slate-950/80">
            <p className="font-mono-tech text-[10px] font-bold uppercase tracking-wider text-indigo-700 dark:text-amber-300">
              CUSTOMIZE DISPLAY NAME & EMBLEM
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                maxLength={32}
                placeholder="Display Name"
                className="rounded-xl border border-[#DFD8CA] bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:focus:border-amber-400"
              />
              <div className="flex items-center gap-1.5">
                {AVATAR_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    title={opt.label}
                    aria-label={opt.label}
                    onClick={() => {
                      sound.playSwap();
                      setEditAvatar(opt.id);
                    }}
                    className={`rounded-xl p-0.5 transition ${
                      editAvatar === opt.id
                        ? 'ring-2 ring-indigo-500 dark:ring-amber-400'
                        : 'opacity-65 hover:opacity-100'
                    }`}
                  >
                    <PlayerAvatar avatarId={opt.id} size={34} />
                  </button>
                ))}
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="btn-3d-neutral rounded-xl px-3 py-1.5 text-xs font-bold text-slate-600 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={savingEdit || !editName.trim()}
                onClick={handleSaveProfile}
                className="btn-3d-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-1.5 text-xs font-extrabold"
              >
                <Check className="h-3.5 w-3.5" />
                {savingEdit ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
        )}

        {/* Rank Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between font-mono-tech text-[11px] font-semibold">
            <span className="text-slate-500 dark:text-slate-400">NEXT RANK PROGRESS</span>
            <span className="text-indigo-700 dark:text-amber-300">
              {state.xp} / {rank.nextLevelXp} XP
            </span>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-[#E8E2D6] dark:bg-slate-800/90">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-indigo-600 via-violet-500 to-emerald-500 dark:from-amber-400 dark:via-indigo-400 dark:to-emerald-400"
              initial={{ width: 0 }}
              animate={{ width: `${rank.pct}%` }}
              transition={{ duration: 0.6 }}
            />
          </div>
        </div>
      </motion.div>

      {/* 4-Card Stats Grid */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="glass-panel rounded-2xl p-4">
          <div className="flex items-center gap-2 text-amber-600 dark:text-amber-300">
            <Flame className="h-4 w-4" />
            <span className="font-mono-tech text-[10px] font-bold uppercase">Day Streak</span>
          </div>
          <p className="mt-2 font-editorial text-3xl text-slate-900 dark:text-white">{state.streakDays}</p>
        </div>
        <div className="glass-panel rounded-2xl p-4">
          <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-300">
            <Zap className="h-4 w-4" />
            <span className="font-mono-tech text-[10px] font-bold uppercase">Total XP</span>
          </div>
          <p className="mt-2 font-editorial text-3xl text-slate-900 dark:text-white">{state.xp}</p>
        </div>
        <div className="glass-panel rounded-2xl p-4">
          <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-300">
            <Target className="h-4 w-4" />
            <span className="font-mono-tech text-[10px] font-bold uppercase">Accuracy</span>
          </div>
          <p className="mt-2 font-editorial text-3xl text-slate-900 dark:text-white">{accuracy}%</p>
        </div>
        <div className="glass-panel rounded-2xl p-4">
          <div className="flex items-center gap-2 text-violet-600 dark:text-violet-300">
            <Trophy className="h-4 w-4" />
            <span className="font-mono-tech text-[10px] font-bold uppercase">Stages</span>
          </div>
          <p className="mt-2 font-editorial text-3xl text-slate-900 dark:text-white">
            {completedCount}/{totalStages}
          </p>
        </div>
      </div>

      {/* Leaderboard */}
      <div className="glass-panel rounded-3xl p-5 space-y-3.5">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-mono-tech text-[10px] font-bold uppercase tracking-widest text-amber-700 dark:text-amber-300">
              LIVE STANDINGS
            </p>
            <h3 className="font-editorial text-2xl text-slate-900 dark:text-[#F5F2EB]">
              Player Leaderboard
            </h3>
          </div>
          <Trophy className="h-5 w-5 text-amber-500 dark:text-amber-300" />
        </div>

        {leaderboard.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-[#D8D1C4] p-4 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
            Create an account to claim #1 on the leaderboard and challenge friends & family.
          </p>
        ) : (
          <div className="space-y-2">
            {leaderboard.slice(0, 10).map((entry, idx) => {
              const isMe = user?.id === entry.id;
              const entryRank = computeRank(entry.xp);
              return (
                <div
                  key={entry.id}
                  className={`flex items-center justify-between gap-2 rounded-2xl border px-3 py-2.5 sm:gap-3 sm:px-3.5 ${
                    isMe
                      ? 'border-indigo-300 bg-indigo-50/80 dark:border-amber-400/50 dark:bg-amber-400/10'
                      : 'border-[#E6E0D5] bg-[#FAF8F4] dark:border-slate-800/80 dark:bg-slate-950/60'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
                    <span
                      className={`w-5 shrink-0 text-center font-mono-tech text-xs font-extrabold sm:w-6 ${
                        idx === 0
                          ? 'text-amber-600 dark:text-amber-300'
                          : idx === 1
                            ? 'text-slate-600 dark:text-slate-200'
                            : idx === 2
                              ? 'text-orange-600 dark:text-orange-300'
                              : 'text-slate-400 dark:text-slate-500'
                      }`}
                    >
                      #{idx + 1}
                    </span>
                    <PlayerAvatar avatarId={entry.avatarId} size={34} />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
                          {entry.displayName}
                        </p>
                        {isMe && (
                          <span className="shrink-0 rounded bg-indigo-600/15 px-1.5 py-0.5 font-mono-tech text-[9px] font-extrabold text-indigo-700 dark:bg-amber-400/20 dark:text-amber-300">
                            YOU
                          </span>
                        )}
                      </div>
                      <p className="truncate font-mono-tech text-[10px] text-slate-500 dark:text-slate-400">
                        LVL {entryRank.level} · {entryRank.title}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2 font-mono-tech text-xs sm:gap-3">
                    <span className="inline-flex items-center gap-0.5 font-bold text-amber-600 dark:text-amber-300">
                      <Flame className="h-3.5 w-3.5" />
                      {entry.streakDays}
                    </span>
                    <span className="font-extrabold text-indigo-700 dark:text-indigo-300">
                      {entry.xp} XP
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Achievements */}
      <div className="glass-panel rounded-3xl p-5 space-y-3.5">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-mono-tech text-[10px] font-bold uppercase tracking-widest text-violet-700 dark:text-violet-300">
              TROPHY CASE
            </p>
            <h3 className="font-editorial text-2xl text-slate-900 dark:text-[#F5F2EB]">
              Achievements
            </h3>
          </div>
          <Award className="h-5 w-5 text-violet-600 dark:text-violet-300" />
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2">
          {achievements.map((ach) => {
            const style = ACCENT_STYLES[ach.accent];
            return (
              <div
                key={ach.id}
                className={`flex items-center gap-3 rounded-2xl border p-3.5 transition ${
                  ach.unlocked
                    ? `${style.border} ${style.bg}`
                    : 'border-[#E6E0D5] bg-[#FAF8F4] opacity-55 dark:border-slate-800/80 dark:bg-slate-950/50'
                }`}
              >
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
                    ach.unlocked
                      ? style.badge
                      : 'border-[#DFD8CA] bg-white text-slate-400 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-500'
                  }`}
                >
                  <Trophy className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-900 dark:text-white">{ach.title}</p>
                  <p className="text-xs text-slate-600 dark:text-slate-400">{ach.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 14 Frame-Craft Moves Mastery Showcase */}
      <div className="glass-panel rounded-3xl p-5 space-y-3.5">
        <div>
          <p className="font-mono-tech text-[10px] font-bold uppercase tracking-widest text-indigo-600 dark:text-amber-300">
            REPERTOIRE · {masteredMovesCount}/14 HIGH MASTERY
          </p>
          <h3 className="font-editorial text-2xl text-slate-900 dark:text-[#F5F2EB]">
            14 Frame-Craft Moves
          </h3>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {FRAME_MOVES.map((m) => {
            const pct = Math.min(100, state.moveMastery[m.id] || 0);
            const style = ACCENT_STYLES[m.color];
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  sound.playSwap();
                  onPracticeMove(m.id);
                }}
                className="flex flex-col justify-between rounded-2xl border border-[#E6E0D5] bg-[#FAF8F4] p-3 text-left transition hover:border-indigo-400 dark:border-slate-800 dark:bg-slate-950/70 dark:hover:border-amber-400/50"
              >
                <div className="flex items-center gap-2.5">
                  <PatternGlyph patternId={m.id} size={30} className="shrink-0" />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-slate-900 dark:text-white">{m.name}</p>
                    <p className="truncate font-mono-tech text-[9px] text-slate-500 dark:text-slate-400">
                      {m.subtitle}
                    </p>
                  </div>
                </div>
                <div className="mt-2.5 space-y-1">
                  <div className="flex justify-between font-mono-tech text-[9px] font-semibold text-slate-500 dark:text-slate-400">
                    <span>Mastery</span>
                    <span className={style.text}>{pct}%</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-[#E6E0D5] dark:bg-slate-800">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${pct}%`, backgroundColor: style.hex }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Preferences: Theme & Audio */}
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="glass-panel flex items-center justify-between rounded-2xl p-4">
          <div className="flex items-center gap-3">
            {theme === 'light' ? (
              <Sun className="h-5 w-5 text-amber-600" />
            ) : (
              <Moon className="h-5 w-5 text-amber-300" />
            )}
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">Visual Theme</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {theme === 'light' ? 'Daylight Atelier' : 'Midnight Luxury'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onToggleTheme}
            className="btn-3d-neutral rounded-xl px-3.5 py-2 font-mono-tech text-xs font-bold text-indigo-700 dark:text-amber-300"
          >
            {theme === 'light' ? 'DAY' : 'NIGHT'}
          </button>
        </div>

        <div className="glass-panel flex items-center justify-between rounded-2xl p-4">
          <div className="flex items-center gap-3">
            {state.soundEnabled ? (
              <Volume2 className="h-5 w-5 text-indigo-600 dark:text-amber-300" />
            ) : (
              <VolumeX className="h-5 w-5 text-slate-400" />
            )}
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">Tactile Synth Audio</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Chimes for flips & streaks
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onToggleSound}
            className={`rounded-xl border-2 px-4 py-2 font-mono-tech text-xs font-bold transition ${
              state.soundEnabled
                ? 'border-indigo-300 bg-indigo-50 text-indigo-700 dark:border-amber-400/60 dark:bg-amber-400/15 dark:text-amber-200'
                : 'border-[#E6E0D5] bg-[#FAF8F4] text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400'
            }`}
          >
            {state.soundEnabled ? 'ON' : 'MUTED'}
          </button>
        </div>
      </div>

      {/* Collapsible Advanced / Live Agent & Phase 2 NLP Roadmap */}
      <div className="glass-panel overflow-hidden rounded-2xl">
        <button
          type="button"
          onClick={() => {
            sound.playClick();
            setShowAdvanced((v) => !v);
          }}
          className="flex w-full items-center justify-between px-4 py-3.5 text-left"
        >
          <div className="flex items-center gap-2.5">
            <Cpu className="h-4 w-4 text-violet-600 dark:text-violet-300" />
            <span className="font-mono-tech text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              Upcoming Expansion & Live Sparring Agent
            </span>
          </div>
          {showAdvanced ? (
            <ChevronUp className="h-4 w-4 text-slate-400" />
          ) : (
            <ChevronDown className="h-4 w-4 text-slate-400" />
          )}
        </button>

        {showAdvanced && (
          <div className="border-t border-[#E6E0D5] p-4 space-y-4 dark:border-slate-800/80">
            <div className="space-y-2.5">
              <p className="font-mono-tech text-[10px] font-bold uppercase tracking-widest text-violet-700 dark:text-violet-300">
                PHASE 2 · NEURO-LINGUISTIC EXPANSION PACK (COMING SOON)
              </p>
              <div className="grid gap-2 sm:grid-cols-2">
                {nlpRoadmap.map((mod) => (
                  <div
                    key={mod.name}
                    className="rounded-xl border border-dashed border-[#D8D1C4] bg-[#FAF8F4] p-3 dark:border-slate-700/80 dark:bg-slate-950/60"
                  >
                    <p className="text-xs font-bold text-slate-900 dark:text-white">{mod.name}</p>
                    <p className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-400">{mod.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-[#E6E0D5] bg-[#FAF8F4] p-3.5 space-y-2 dark:border-slate-800 dark:bg-slate-950/80">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 font-mono-tech text-[10px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Zero-Inbound Live Sparring Worker
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 font-mono-tech text-[10px] font-bold ${
                    proxmoxConnected
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300'
                      : 'bg-[#EAE4D8] text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                  }`}
                >
                  {proxmoxConnected ? 'TOKEN ARMED' : 'LOCAL ENGINE'}
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Your Linux VM pulls live Final Boss sparring jobs outbound over HTTPS — zero open firewall ports required. Run{' '}
                <code className="rounded bg-white px-1.5 py-0.5 font-mono-tech text-[11px] text-indigo-700 dark:bg-slate-900 dark:text-amber-300">
                  scripts/proxmox-spar-agent.mjs
                </code>{' '}
                with your secret token to route Sovereign Adversary duels to your agent.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
