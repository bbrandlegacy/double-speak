import React, { useCallback, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Compass,
  Flame,
  Hammer,
  Map as MapIcon,
  Moon,
  Network,
  Sun,
  Swords,
  User as UserIcon,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { LearnPathView } from './components/LearnPathView';
import { LessonPlayer } from './components/LessonPlayer';
import { SentenceWorkbench } from './components/SentenceWorkbench';
import { MindMapView } from './components/MindMapView';
import { PracticeArena } from './components/PracticeArena';
import { ProfileView } from './components/ProfileView';
import { AuthModal } from './components/AuthModal';
import { PlayerAvatar } from './components/PlayerAvatar';
import { ALL_STAGES, GAME_SECTIONS, type GameStage } from './data/curriculum';
import {
  checkCloudHealth,
  computeRank,
  createDefaultState,
  fetchCurrentUser,
  loadLocalState,
  logoutAccount,
  syncLoadState,
  syncSaveState,
  type AuthUser,
  type PlayerState,
} from './lib/api';
import { sound } from './lib/sound';

type NavTab = 'learn' | 'forge' | 'atlas' | 'crucible' | 'profile';
type ThemeMode = 'light' | 'dark';

interface ToastMessage {
  id: number;
  text: string;
  accent?: 'cyan' | 'emerald' | 'amber';
}

const THEME_STORAGE_KEY = 'double_speak_theme_v1';

export function App() {
  const [tab, setTab] = useState<NavTab>('learn');
  const [theme, setTheme] = useState<ThemeMode>(() =>
    typeof document !== 'undefined' && document.documentElement.classList.contains('dark')
      ? 'dark'
      : 'light'
  );
  const [user, setUser] = useState<AuthUser | null>(null);
  const [state, setState] = useState<PlayerState>(() => loadLocalState());
  const [cloudSynced, setCloudSynced] = useState(false);
  const [proxmoxConnected, setProxmoxConnected] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register'>('register');

  const [activeStage, setActiveStage] = useState<GameStage | null>(null);
  const [forgeInitialMove, setForgeInitialMove] = useState<string | undefined>(undefined);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const pushToast = useCallback((text: string, accent: ToastMessage['accent'] = 'cyan') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev.slice(-2), { id, text, accent }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2800);
  }, []);

  const handleToggleTheme = useCallback(() => {
    sound.playSwap();
    setTheme((prev) => {
      const next: ThemeMode = prev === 'light' ? 'dark' : 'light';
      document.documentElement.classList.toggle('dark', next === 'dark');
      try {
        localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch {
        // ignore
      }
      const meta = document.getElementById('meta-theme-color');
      if (meta) meta.setAttribute('content', next === 'dark' ? '#0F1117' : '#F8F6F1');
      return next;
    });
  }, []);

  useEffect(() => {
    sound.enabled = state.soundEnabled;
    let mounted = true;
    (async () => {
      const [me, health] = await Promise.all([fetchCurrentUser(), checkCloudHealth()]);
      if (!mounted) return;
      setProxmoxConnected(health.proxmoxBridgeConfigured);
      if (me) {
        setUser(me);
        const loaded = await syncLoadState(true);
        if (!mounted) return;
        setState(loaded.state);
        setCloudSynced(loaded.synced);
        sound.enabled = loaded.state.soundEnabled;
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const commitState = useCallback(
    (updater: (prev: PlayerState) => PlayerState) => {
      setState((prev) => {
        const today = new Date().toISOString().slice(0, 10);
        let streakDays = prev.streakDays || 1;
        if (prev.lastActiveDate && prev.lastActiveDate !== today) {
          const last = new Date(prev.lastActiveDate);
          const now = new Date(today);
          const diffDays = Math.round((now.getTime() - last.getTime()) / (1000 * 60 * 60 * 24));
          streakDays = diffDays === 1 ? streakDays + 1 : 1;
        }
        const next: PlayerState = {
          ...updater(prev),
          streakDays,
          lastActiveDate: today,
        };
        syncSaveState(next, Boolean(user)).then((ok) => {
          if (user) setCloudSynced(ok);
        });
        return next;
      });
    },
    [user]
  );

  const handleGainXp = useCallback(
    (xp: number, moveId?: string, label?: string) => {
      commitState((prev) => {
        const nextMastery = { ...prev.moveMastery };
        if (moveId) {
          nextMastery[moveId] = Math.min(100, (nextMastery[moveId] || 0) + 12);
        }
        return {
          ...prev,
          xp: prev.xp + xp,
          moveMastery: nextMastery,
        };
      });
      if (label) {
        pushToast(`+${xp} XP · ${label}`, 'emerald');
      }
    },
    [commitState, pushToast]
  );

  const handleRecordAnswer = useCallback(
    (correct: boolean) => {
      commitState((prev) => ({
        ...prev,
        totalAnswered: prev.totalAnswered + 1,
        totalCorrect: prev.totalCorrect + (correct ? 1 : 0),
      }));
    },
    [commitState]
  );

  const handleBossDefeated = useCallback(
    (bossId: string, bonusXp: number) => {
      commitState((prev) => ({
        ...prev,
        xp: prev.xp + bonusXp,
        bossesDefeated: prev.bossesDefeated.includes(bossId)
          ? prev.bossesDefeated
          : [...prev.bossesDefeated, bossId],
      }));
      pushToast(`Adversary Defeated! +${bonusXp} XP`, 'amber');
    },
    [commitState, pushToast]
  );

  const handleExitStageAndSave = useCallback(
    (stepIndex: number) => {
      if (!activeStage) return;
      const stageId = activeStage.id;
      commitState((prev) => ({
        ...prev,
        stageCheckpoints: {
          ...prev.stageCheckpoints,
          [stageId]: stepIndex,
        },
      }));
      setActiveStage(null);
      pushToast('Progress saved · Resume anytime', 'cyan');
    },
    [activeStage, commitState, pushToast]
  );

  const handleCompleteStage = useCallback(
    (result: {
      stageId: string;
      xpEarned: number;
      correctCount: number;
      totalAnswered: number;
      movesPracticed: string[];
    }) => {
      const oldRank = computeRank(state.xp).level;
      commitState((prev) => {
        const nextCheckpoints = { ...prev.stageCheckpoints };
        delete nextCheckpoints[result.stageId];

        const nextMastery = { ...prev.moveMastery };
        for (const mid of result.movesPracticed) {
          nextMastery[mid] = Math.min(100, (nextMastery[mid] || 0) + 25);
        }

        const alreadyDone = prev.completedStages.includes(result.stageId);
        const awardedXp = alreadyDone ? Math.round(result.xpEarned * 0.5) : result.xpEarned;

        return {
          ...prev,
          xp: prev.xp + awardedXp,
          completedStages: alreadyDone
            ? prev.completedStages
            : [...prev.completedStages, result.stageId],
          stageCheckpoints: nextCheckpoints,
          moveMastery: nextMastery,
          totalCorrect: prev.totalCorrect + result.correctCount,
          totalAnswered: prev.totalAnswered + result.totalAnswered,
        };
      });

      const newRank = computeRank(state.xp + result.xpEarned).level;
      setActiveStage(null);
      if (newRank > oldRank) {
        sound.playLevelUp();
        pushToast(`RANK UP! Level ${newRank} Unlocked!`, 'amber');
      } else {
        pushToast(`Stage Complete · +${result.xpEarned} XP`, 'emerald');
      }
    },
    [commitState, pushToast, state.xp]
  );

  const handleToggleSound = useCallback(() => {
    const nextVal = !state.soundEnabled;
    sound.enabled = nextVal;
    if (nextVal) sound.playClick();
    commitState((prev) => ({ ...prev, soundEnabled: nextVal }));
  }, [commitState, state.soundEnabled]);

  const handleAuthSuccess = useCallback(
    async (authedUser: AuthUser) => {
      const loaded = await syncLoadState(true);
      setUser(authedUser);
      setState(loaded.state);
      setCloudSynced(loaded.synced);
      sound.enabled = loaded.state.soundEnabled;
      pushToast(`Signed in as ${authedUser.displayName}`, 'emerald');
    },
    [pushToast]
  );

  const handleSignOut = useCallback(async () => {
    await logoutAccount();
    setUser(null);
    setCloudSynced(false);
    const fresh = createDefaultState();
    setState(fresh);
    pushToast('Signed out · Playing as Guest', 'cyan');
  }, [pushToast]);

  const handleJumpToSection = useCallback(
    (sectionNum: number) => {
      const section = GAME_SECTIONS.find((s) => s.number === sectionNum);
      setTab('learn');
      if (section && section.stages[0]) {
        const target =
          section.stages.find((st) => !state.completedStages.includes(st.id)) ?? section.stages[0];
        setActiveStage(target);
      }
    },
    [state.completedStages]
  );

  const rank = computeRank(state.xp);
  const graduated = state.completedStages.length >= ALL_STAGES.length;

  const navItems: Array<{ id: NavTab; label: string; icon: React.FC<{ className?: string }> }> = [
    { id: 'learn', label: 'Learn', icon: Compass },
    { id: 'forge', label: 'Forge', icon: Hammer },
    { id: 'atlas', label: 'Atlas', icon: Network },
    { id: 'crucible', label: 'Crucible', icon: Swords },
    { id: 'profile', label: 'Profile', icon: UserIcon },
  ];

  if (activeStage) {
    return (
      <LessonPlayer
        stage={activeStage}
        initialStepIndex={state.stageCheckpoints[activeStage.id] ?? 0}
        onExitAndSave={handleExitStageAndSave}
        onCompleteStage={handleCompleteStage}
      />
    );
  }

  return (
    <div className="mind-grid-bg relative min-h-screen text-slate-900 dark:text-[#F5F2EB]">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-30 border-b border-[#E6E0D5] bg-[#F8F6F1]/90 backdrop-blur-xl dark:border-slate-800/80 dark:bg-[#0F1117]/90">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-2.5 sm:px-6">
          {/* Brand */}
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setTab('learn');
            }}
            className="flex items-center gap-2.5 text-left"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-indigo-200 bg-indigo-600 text-white shadow-sm dark:border-amber-400/50 dark:bg-amber-400/15 dark:text-amber-300">
              <MapIcon className="h-4 w-4" />
            </div>
            <div>
              <p className="font-mono-tech text-xs font-extrabold tracking-[0.2em] text-slate-900 dark:text-[#F5F2EB]">
                DOUBLE SPEAK
              </p>
              <p className="font-mono-tech text-[9px] font-bold tracking-[0.18em] text-indigo-600 dark:text-amber-300/90">
                MENTIS LABS
              </p>
            </div>
          </button>

          {/* Desktop Center Nav */}
          <nav className="hidden items-center gap-1 rounded-2xl border border-[#E6E0D5] bg-white/90 p-1 shadow-xs md:flex dark:border-slate-800/90 dark:bg-[#171A24]/90">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setTab(item.id);
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                    active
                      ? 'bg-indigo-600 text-white shadow-xs dark:bg-amber-400 dark:text-slate-950'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Right HUD Pills */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div
              className="inline-flex items-center gap-1 rounded-xl border border-amber-200 bg-amber-50 px-2.5 py-1.5 font-mono-tech text-xs font-extrabold text-amber-700 dark:border-amber-400/35 dark:bg-amber-400/10 dark:text-amber-300"
              title="Day Streak"
            >
              <Flame className="h-3.5 w-3.5" />
              {state.streakDays}
            </div>

            <div
              className="inline-flex items-center gap-1 rounded-xl border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 font-mono-tech text-xs font-extrabold text-indigo-700 dark:border-indigo-400/35 dark:bg-indigo-400/15 dark:text-indigo-200"
              title={`Level ${rank.level} · ${rank.title}`}
            >
              <Zap className="h-3.5 w-3.5" />
              {state.xp}
            </div>

            {/* 1-Tap Daylight / Midnight Theme Switcher */}
            <button
              type="button"
              onClick={handleToggleTheme}
              aria-label={theme === 'light' ? 'Switch to Midnight Luxury dark mode' : 'Switch to Daylight Atelier light mode'}
              title={theme === 'light' ? 'Midnight Luxury Mode' : 'Daylight Atelier Mode'}
              className="inline-flex rounded-xl border border-[#E6E0D5] bg-white p-2 text-slate-600 shadow-2xs transition hover:border-indigo-300 hover:text-indigo-700 dark:border-slate-700 dark:bg-[#171A24] dark:text-amber-300 dark:hover:border-amber-400/60"
            >
              {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={handleToggleSound}
              aria-label={state.soundEnabled ? 'Mute sound' : 'Unmute sound'}
              className="hidden rounded-xl border border-[#E6E0D5] bg-white p-2 text-slate-600 shadow-2xs transition hover:border-indigo-300 hover:text-indigo-700 sm:inline-flex dark:border-slate-700 dark:bg-[#171A24] dark:text-slate-300"
            >
              {state.soundEnabled ? (
                <Volume2 className="h-4 w-4 text-indigo-600 dark:text-amber-300" />
              ) : (
                <VolumeX className="h-4 w-4" />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                sound.playClick();
                setTab('profile');
              }}
              className="rounded-xl transition hover:brightness-105"
              title={user ? `${user.displayName} (Profile)` : 'Guest Profile · Sign In'}
            >
              <PlayerAvatar avatarId={user?.avatarId || 'diamond'} size={34} />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-4 pb-28 pt-5 sm:px-6 md:pb-12">
        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16 }}
          >
            {tab === 'learn' && (
              <LearnPathView
                completedStages={state.completedStages}
                stageCheckpoints={state.stageCheckpoints}
                onLaunchStage={(st) => {
                  sound.playSwap();
                  setActiveStage(st);
                }}
                onJumpToCrucible={() => {
                  sound.playSwap();
                  setTab('crucible');
                }}
              />
            )}

            {tab === 'forge' && (
              <SentenceWorkbench
                initialPatternId={forgeInitialMove}
                isAuthenticated={Boolean(user)}
                onGainXp={handleGainXp}
              />
            )}

            {tab === 'atlas' && (
              <MindMapView
                moveMastery={state.moveMastery}
                completedStages={state.completedStages}
                onPracticePattern={(moveId) => {
                  setForgeInitialMove(moveId);
                  setTab('forge');
                }}
                onJumpToSection={handleJumpToSection}
              />
            )}

            {tab === 'crucible' && (
              <PracticeArena
                userLevel={rank.level}
                graduated={graduated}
                bossesDefeated={state.bossesDefeated}
                proxmoxConnected={proxmoxConnected}
                onGainXp={handleGainXp}
                onRecordAnswer={handleRecordAnswer}
                onBossDefeated={handleBossDefeated}
              />
            )}

            {tab === 'profile' && (
              <ProfileView
                user={user}
                state={state}
                cloudSynced={cloudSynced}
                proxmoxConnected={proxmoxConnected}
                theme={theme}
                onToggleTheme={handleToggleTheme}
                onOpenAuth={(mode) => {
                  setAuthModalMode(mode);
                  setAuthModalOpen(true);
                }}
                onUserUpdated={(updated) => setUser(updated)}
                onSignOut={handleSignOut}
                onToggleSound={handleToggleSound}
                onPracticeMove={(moveId) => {
                  setForgeInitialMove(moveId);
                  setTab('forge');
                }}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Primary Navigation"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-[#E6E0D5] bg-white/95 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-1.5 backdrop-blur-xl md:hidden dark:border-slate-800/90 dark:bg-[#131620]/95"
      >
        <div className="mx-auto grid max-w-md grid-cols-5 gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  sound.playClick();
                  setTab(item.id);
                }}
                className={`flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 transition ${
                  active
                    ? 'bg-indigo-50 text-indigo-700 dark:bg-amber-400/15 dark:text-amber-300'
                    : 'text-slate-400 hover:text-slate-700 dark:text-slate-500 dark:hover:text-slate-300'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span className="font-mono-tech text-[9px] font-bold uppercase tracking-wider">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Floating Toasts */}
      <div className="pointer-events-none fixed right-4 top-16 z-40 flex flex-col gap-2">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, x: 24, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 24, scale: 0.95 }}
              className={`rounded-xl border px-3.5 py-2 font-mono-tech text-xs font-bold shadow-lg backdrop-blur-md ${
                t.accent === 'emerald'
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-400/60 dark:bg-emerald-950/90 dark:text-emerald-200'
                  : t.accent === 'amber'
                    ? 'border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-400/60 dark:bg-amber-950/90 dark:text-amber-200'
                    : 'border-indigo-200 bg-white text-indigo-800 dark:border-amber-400/50 dark:bg-slate-950/90 dark:text-amber-200'
              }`}
            >
              {t.text}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Sign Up / Sign In Modal */}
      <AuthModal
        open={authModalOpen}
        initialMode={authModalMode}
        onClose={() => setAuthModalOpen(false)}
        onSuccess={handleAuthSuccess}
      />
    </div>
  );
}

export default App;
