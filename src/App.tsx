import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Compass,
  Flame,
  Hammer,
  HelpCircle,
  Map,
  Moon,
  Sparkles,
  Sun,
  Swords,
  User,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import type { AppTab, AuthUser, GameStage, PlayerState } from './types/game';
import { ALL_STAGES } from './data/courses';
import {
  checkCloudHealth,
  computeRank,
  createDefaultState,
  fetchCurrentUser,
  loadLocalState,
  logoutAccount,
  syncLoadState,
  syncSaveState,
  touchDailyStreak,
} from './lib/api';
import { sound } from './lib/sound';
import { PlayerAvatar } from './components/ui/Primitives';
import { WelcomeFlow } from './components/onboarding/WelcomeFlow';
import { LearnPathView } from './components/learn/LearnPathView';
import { LessonPlayer, type LessonCompletionResult } from './components/learn/LessonPlayer';
import { AuthModal } from './components/profile/AuthModal';
import { ProfileView } from './components/profile/ProfileView';
import { StrategyAtlasView } from './components/atlas/StrategyAtlasView';
import { WordForgeView } from './components/forge/WordForgeView';
import { CrucibleView } from './components/crucible/CrucibleView';

const THEME_STORAGE_KEY = 'double_speak_theme_v2';

interface ToastItem {
  id: number;
  text: string;
  tone: 'gold' | 'emerald' | 'indigo';
}

const NAV_ITEMS: Array<{
  id: AppTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'learn', label: 'Learn', icon: Compass },
  { id: 'forge', label: 'Forge', icon: Hammer },
  { id: 'atlas', label: 'Atlas', icon: Map },
  { id: 'crucible', label: 'Crucible', icon: Swords },
  { id: 'profile', label: 'Profile', icon: User },
];

function readInitialTheme(): 'light' | 'dark' {
  if (typeof window === 'undefined') return 'light';
  try {
    return window.localStorage.getItem(THEME_STORAGE_KEY) === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('learn');
  const [theme, setTheme] = useState<'light' | 'dark'>(readInitialTheme);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [state, setState] = useState<PlayerState>(() => touchDailyStreak(loadLocalState()));
  const [hydrated, setHydrated] = useState(false);
  const [proxmoxConnected, setProxmoxConnected] = useState(false);
  const [syncTick, setSyncTick] = useState(0);

  // Overlays & cross-tab navigation state
  const [showWelcomeManual, setShowWelcomeManual] = useState(false);
  const [authModalState, setAuthModalState] = useState<{
    open: boolean;
    mode: 'signup' | 'signin';
  }>({ open: false, mode: 'signup' });
  const [activeLesson, setActiveLesson] = useState<{
    stage: GameStage;
    startStep: number;
  } | null>(null);

  const [forgeTarget, setForgeTarget] = useState<{
    moveId?: string;
    scenarioId?: string;
  }>({});
  const [focusSectionId, setFocusSectionId] = useState<number | null>(null);

  // Floating Toasts
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const toastSeq = useRef(1);
  const syncTimerRef = useRef<number | null>(null);

  const pushToast = useCallback((text: string, tone: ToastItem['tone'] = 'indigo') => {
    const id = toastSeq.current++;
    setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  // Apply theme to <html> + <meta name="theme-color">
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    const meta = document.getElementById('meta-theme-color');
    if (meta) {
      meta.setAttribute('content', theme === 'dark' ? '#0F1117' : '#F8F6F1');
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage write errors
    }
  }, [theme]);

  // Keep SoundEngine synced with PlayerState
  useEffect(() => {
    sound.enabled = state.soundEnabled;
  }, [state.soundEnabled]);

  // Initial auth, cloud state, and Proxmox bridge hydration
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [currentUser, health] = await Promise.all([
          fetchCurrentUser(),
          checkCloudHealth(),
        ]);
        if (cancelled) return;
        setUser(currentUser);
        setProxmoxConnected(Boolean(health.proxmoxBridgeConfigured));

        const loaded = await syncLoadState(Boolean(currentUser));
        if (cancelled) return;
        setState(loaded);
      } finally {
        if (!cancelled) setHydrated(true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  // Debounced state persistence (localStorage + D1 when signed in)
  const commitState = useCallback(
    (updater: (prev: PlayerState) => PlayerState) => {
      setState((prev) => {
        const next = touchDailyStreak(updater(prev));
        if (syncTimerRef.current) {
          window.clearTimeout(syncTimerRef.current);
        }
        syncTimerRef.current = window.setTimeout(() => {
          void syncSaveState(next, Boolean(user)).then(() => {
            if (user) setSyncTick((t) => t + 1);
          });
        }, 250);
        return next;
      });
    },
    [user]
  );

  // Derived rank & graduation status
  const rank = useMemo(() => computeRank(state.xp), [state.xp]);
  const isGraduated =
    ALL_STAGES.length > 0 &&
    ALL_STAGES.every((s) => state.completedStages.includes(s.id));

  // Auto-open WelcomeFlow strictly on first visit when fresh
  const isAutoFirstVisitWelcome =
    hydrated &&
    !state.onboardingCompleted &&
    state.xp === 0 &&
    state.completedStages.length === 0;

  const isWelcomeOpen = showWelcomeManual || isAutoFirstVisitWelcome;

  // ─── Handlers ──────────────────────────────────────────────────────────────

  const handleToggleTheme = () => {
    sound.playClick();
    setTheme((t) => (t === 'dark' ? 'light' : 'dark'));
  };

  const handleToggleSound = () => {
    const nextEnabled = !state.soundEnabled;
    sound.enabled = nextEnabled;
    if (nextEnabled) sound.playClick();
    commitState((prev) => ({ ...prev, soundEnabled: nextEnabled }));
  };

  const handleStartFirstLesson = () => {
    sound.playSwap();
    setShowWelcomeManual(false);
    commitState((prev) => ({ ...prev, onboardingCompleted: true }));
    const firstStage = ALL_STAGES[0];
    if (firstStage) {
      setActiveTab('learn');
      setActiveLesson({
        stage: firstStage,
        startStep: state.stageCheckpoints[firstStage.id] ?? 0,
      });
    }
  };

  const handleExploreOnOwn = () => {
    sound.playClick();
    setShowWelcomeManual(false);
    if (!state.onboardingCompleted) {
      commitState((prev) => ({ ...prev, onboardingCompleted: true }));
    }
  };

  const handleStartStage = (stage: GameStage, resumeStepIndex = 0) => {
    setActiveLesson({ stage, startStep: resumeStepIndex });
  };

  const handleStartReviewMove = (moveId: string, stage?: GameStage) => {
    if (stage) {
      setActiveLesson({ stage, startStep: 0 });
      return;
    }
    setForgeTarget({ moveId });
    setActiveTab('forge');
  };

  const handleExitLessonAndSave = (stepIndex: number) => {
    if (!activeLesson) return;
    const stageId = activeLesson.stage.id;
    setActiveLesson(null);

    if (stepIndex > 0) {
      commitState((prev) => ({
        ...prev,
        stageCheckpoints: {
          ...prev.stageCheckpoints,
          [stageId]: stepIndex,
        },
      }));
      pushToast(`Checkpoint saved at screen ${stepIndex + 1}`, 'indigo');
    } else {
      commitState((prev) => {
        if (!(stageId in prev.stageCheckpoints)) return prev;
        const nextCheckpoints = { ...prev.stageCheckpoints };
        delete nextCheckpoints[stageId];
        return { ...prev, stageCheckpoints: nextCheckpoints };
      });
    }
  };

  const handleCompleteStage = (result: LessonCompletionResult) => {
    const prevRankTier = computeRank(state.xp).tier;
    const nextRank = computeRank(state.xp + result.xpEarned);

    setActiveLesson(null);
    commitState((prev) => {
      const nextCompleted = prev.completedStages.includes(result.stageId)
        ? prev.completedStages
        : [...prev.completedStages, result.stageId];

      const nextCheckpoints = { ...prev.stageCheckpoints };
      delete nextCheckpoints[result.stageId];

      const nextMastery = { ...prev.moveMastery };
      for (const moveId of result.masteredMoveIds) {
        nextMastery[moveId] = (nextMastery[moveId] ?? 0) + 1;
      }

      // SRS reviewQueue update: remove newly mastered moves, enqueue missed moves
      const queueSet = new Set(prev.reviewQueue);
      for (const masteredId of result.masteredMoveIds) {
        queueSet.delete(masteredId);
      }
      for (const missedId of result.missedMoveIds) {
        queueSet.add(missedId);
      }

      return {
        ...prev,
        xp: prev.xp + result.xpEarned,
        onboardingCompleted: true,
        completedStages: nextCompleted,
        stageCheckpoints: nextCheckpoints,
        moveMastery: nextMastery,
        reviewQueue: Array.from(queueSet),
        totalCorrect: prev.totalCorrect + result.correctCount,
        totalAnswered: prev.totalAnswered + result.answeredCount,
      };
    });

    if (nextRank.tier > prevRankTier) {
      pushToast(`Rank Up! You reached ${nextRank.title}`, 'gold');
    } else {
      pushToast(`+${result.xpEarned} XP · Stage Cleared!`, 'emerald');
    }
  };

  const handleGainXp = useCallback(
    (xp: number, moveId?: string, label?: string) => {
      commitState((prev) => {
        const nextMastery = { ...prev.moveMastery };
        const queueSet = new Set(prev.reviewQueue);
        if (moveId) {
          nextMastery[moveId] = (nextMastery[moveId] ?? 0) + 1;
          queueSet.delete(moveId);
        }
        return {
          ...prev,
          xp: prev.xp + xp,
          moveMastery: nextMastery,
          reviewQueue: Array.from(queueSet),
        };
      });
      pushToast(label ? `+${xp} XP · ${label}` : `+${xp} XP earned`, 'gold');
    },
    [commitState, pushToast]
  );

  const handleRecordAnswer = useCallback(
    (correct: boolean, moveId?: string) => {
      commitState((prev) => {
        const nextMastery = { ...prev.moveMastery };
        const queueSet = new Set(prev.reviewQueue);
        if (moveId) {
          if (correct) {
            nextMastery[moveId] = (nextMastery[moveId] ?? 0) + 1;
            queueSet.delete(moveId);
          } else {
            queueSet.add(moveId);
          }
        }
        return {
          ...prev,
          moveMastery: nextMastery,
          reviewQueue: Array.from(queueSet),
          totalCorrect: prev.totalCorrect + (correct ? 1 : 0),
          totalAnswered: prev.totalAnswered + 1,
        };
      });
    },
    [commitState]
  );

  const handleBossDefeated = useCallback(
    (bossId: string, xp: number) => {
      commitState((prev) => {
        const nextBosses = prev.bossesDefeated.includes(bossId)
          ? prev.bossesDefeated
          : [...prev.bossesDefeated, bossId];
        return {
          ...prev,
          xp: prev.xp + xp,
          bossesDefeated: nextBosses,
        };
      });
      pushToast(`Boss Defeated! +${xp} XP`, 'gold');
    },
    [commitState, pushToast]
  );

  const handlePracticeInForge = useCallback((moveId: string, scenarioId?: string) => {
    setForgeTarget({ moveId, scenarioId });
    setActiveTab('forge');
  }, []);

  const handleJumpToSection = useCallback((sectionId: number) => {
    setFocusSectionId(sectionId);
    setActiveTab('learn');
  }, []);

  const handleAuthSuccess = async (authedUser: AuthUser, isNewAccount: boolean) => {
    setAuthModalState({ open: false, mode: 'signup' });
    const synced = await syncLoadState(true);
    setState(synced);
    setUser(authedUser);
    setSyncTick((t) => t + 1);
    pushToast(
      isNewAccount
        ? `Welcome, ${authedUser.displayName}! Progress synced.`
        : `Signed in as ${authedUser.displayName}`,
      'emerald'
    );
  };

  const handleSignOut = async () => {
    sound.playClick();
    await logoutAccount();
    setUser(null);
    const fresh = createDefaultState();
    setState({ ...fresh, onboardingCompleted: true });
    pushToast('Signed out cleanly', 'indigo');
  };

  return (
    <div className="min-h-screen w-full overflow-x-hidden atelier-canvas text-[#141624] dark:text-[#F5F2EB]">
      {/* Sticky Studio Top Header */}
      <header className="sticky top-0 z-30 border-b border-[#E5DFD3]/90 bg-[#F8F6F1]/90 backdrop-blur-md pt-safe dark:border-[#282D3E]/90 dark:bg-[#0F1117]/90">
        <div className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between gap-1.5 px-2.5 sm:h-16 sm:gap-2 sm:px-6">
          {/* Left: Brand Mark */}
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setActiveTab('learn');
            }}
            className="flex items-center gap-1.5 sm:gap-2 shrink-0 text-left"
          >
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-indigo-800 text-amber-300 shadow-xs sm:h-9 sm:w-9 dark:from-indigo-500 dark:to-violet-700">
              <Sparkles className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </div>
            <div className="leading-none">
              <div className="whitespace-nowrap text-[11px] font-extrabold uppercase tracking-[0.09em] text-[#141624] sm:text-[13px] sm:tracking-[0.14em] dark:text-[#F5F2EB]">
                Double Speak
              </div>
              <div className="mt-0.5 hidden text-[10px] font-semibold text-[#52576E] sm:block dark:text-[#A4AAC0]">
                Mentis Labs
              </div>
            </div>
          </button>

          {/* Center: Desktop Pill Nav (md+) */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-1 rounded-2xl border border-[#E5DFD3] bg-[#F1EDE5]/85 p-1 md:flex dark:border-[#282D3E] dark:bg-[#171A24]"
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setActiveTab(item.id);
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                    active
                      ? 'bg-white text-indigo-700 shadow-xs dark:bg-[#23283A] dark:text-amber-300'
                      : 'text-[#52576E] hover:text-[#141624] dark:text-[#A4AAC0] dark:hover:text-[#F5F2EB]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right: Streak, XP, ?, Theme, Sound, Avatar */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            {/* Streak Pill */}
            <div
              className="inline-flex items-center gap-0.5 rounded-xl border border-rose-200/90 bg-rose-50/90 px-1.5 py-1 font-mono-code text-[11px] font-extrabold text-rose-700 sm:gap-1 sm:px-2 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300"
              title={`${state.streakDays}-day streak`}
            >
              <Flame className="h-3.5 w-3.5 fill-current" />
              <span>{state.streakDays}</span>
            </div>

            {/* XP Pill */}
            <div
              className="inline-flex items-center gap-0.5 rounded-xl border border-amber-200/90 bg-amber-50/90 px-1.5 py-1 font-mono-code text-[11px] font-extrabold text-amber-800 sm:gap-1 sm:px-2 dark:border-amber-400/30 dark:bg-amber-400/15 dark:text-amber-200"
              title={`${state.xp} XP · ${rank.title}`}
            >
              <Zap className="h-3.5 w-3.5 fill-current" />
              <span>{state.xp}</span>
            </div>

            {/* ? How It Works Button */}
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                setShowWelcomeManual(true);
              }}
              aria-label="How It Works"
              title="How It Works"
              className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#E5DFD3] bg-white text-[#52576E] transition hover:border-indigo-300 hover:text-[#141624] dark:border-[#282D3E] dark:bg-[#171A24] dark:text-[#A4AAC0] dark:hover:text-[#F5F2EB]"
            >
              <HelpCircle className="h-4 w-4" />
            </button>

            {/* 1-Tap Theme Switcher */}
            <button
              type="button"
              onClick={handleToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to Daylight Atelier' : 'Switch to Midnight Luxury'}
              title={theme === 'dark' ? 'Switch to Daylight Atelier' : 'Switch to Midnight Luxury'}
              className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#E5DFD3] bg-white text-amber-600 transition hover:border-indigo-300 dark:border-[#282D3E] dark:bg-[#171A24] dark:text-amber-300"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {/* Sound Toggle (hidden on ultra-narrow? Keep compact at 32px so all fit cleanly on 390px!) */}
            <button
              type="button"
              onClick={handleToggleSound}
              aria-label={state.soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
              title={state.soundEnabled ? 'Sound On' : 'Sound Off'}
              className="hidden h-8 w-8 items-center justify-center rounded-xl border border-[#E5DFD3] bg-white text-[#52576E] transition hover:border-indigo-300 hover:text-[#141624] sm:flex dark:border-[#282D3E] dark:bg-[#171A24] dark:text-[#A4AAC0] dark:hover:text-[#F5F2EB]"
            >
              {state.soundEnabled ? (
                <Volume2 className="h-4 w-4" />
              ) : (
                <VolumeX className="h-4 w-4" />
              )}
            </button>

            {/* Avatar Shortcut */}
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                setActiveTab('profile');
              }}
              aria-label="Open Profile"
              title={user ? user.displayName : 'Profile & Account'}
              className="rounded-xl transition hover:scale-105"
            >
              <PlayerAvatar avatarId={user?.avatarId ?? 'prism'} size="xs" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Stage */}
      <main className="mx-auto w-full max-w-5xl px-3.5 pb-24 pt-5 sm:px-6 md:pb-12">
        {activeTab === 'learn' && (
          <LearnPathView
            completedStages={state.completedStages}
            stageCheckpoints={state.stageCheckpoints}
            reviewQueue={state.reviewQueue}
            focusSectionId={focusSectionId}
            onClearFocusSection={() => setFocusSectionId(null)}
            onStartStage={handleStartStage}
            onStartReviewMove={handleStartReviewMove}
            onOpenCrucible={() => setActiveTab('crucible')}
            onOpenForge={() => setActiveTab('forge')}
          />
        )}

        {activeTab === 'forge' && (
          <WordForgeView
            initialMoveId={forgeTarget.moveId}
            initialScenarioId={forgeTarget.scenarioId}
            isAuthenticated={Boolean(user)}
            onGainXp={handleGainXp}
          />
        )}

        {activeTab === 'atlas' && (
          <StrategyAtlasView
            moveMastery={state.moveMastery}
            completedStages={state.completedStages}
            onPracticeInForge={handlePracticeInForge}
            onJumpToSection={handleJumpToSection}
          />
        )}

        {activeTab === 'crucible' && (
          <CrucibleView
            userLevel={rank.tier}
            graduated={isGraduated}
            bossesDefeated={state.bossesDefeated}
            proxmoxConnected={proxmoxConnected}
            onGainXp={handleGainXp}
            onRecordAnswer={handleRecordAnswer}
            onBossDefeated={handleBossDefeated}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileView
            user={user}
            state={state}
            theme={theme}
            proxmoxConnected={proxmoxConnected}
            syncTick={syncTick}
            onToggleTheme={handleToggleTheme}
            onToggleSound={handleToggleSound}
            onOpenAuth={(mode = 'signup') => setAuthModalState({ open: true, mode })}
            onSignOut={handleSignOut}
            onUserUpdated={(updated) => {
              setUser(updated);
              pushToast('Profile updated', 'emerald');
            }}
            onPracticeMoveInForge={(moveId) => handlePracticeInForge(moveId)}
            onOpenWelcome={() => setShowWelcomeManual(true)}
            onOpenCrucible={() => setActiveTab('crucible')}
          />
        )}
      </main>

      {/* Mobile 5-Tab Thumb-Zone Bottom Navigation (<md) */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-[#E5DFD3] bg-[#FFFFFF]/95 px-2 pt-1.5 backdrop-blur-md pb-safe md:hidden dark:border-[#282D3E] dark:bg-[#141722]/95"
      >
        <div className="mx-auto grid max-w-md grid-cols-5 gap-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  sound.playClick();
                  setActiveTab(item.id);
                }}
                className={`flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 transition ${
                  active
                    ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-amber-300'
                    : 'text-[#52576E] dark:text-[#A4AAC0]'
                }`}
              >
                <Icon className="h-[19px] w-[19px]" />
                <span className="text-[10px] font-bold tracking-tight">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Floating Toasts */}
      <div className="pointer-events-none fixed bottom-20 left-1/2 z-50 flex w-full max-w-xs -translate-x-1/2 flex-col items-center gap-2 px-3 md:bottom-6">
        <AnimatePresence>
          {toasts.map((toast) => {
            const toneClass =
              toast.tone === 'gold'
                ? 'border-amber-300 bg-amber-50 text-amber-950 dark:border-amber-400/50 dark:bg-[#221D11] dark:text-amber-200'
                : toast.tone === 'emerald'
                ? 'border-emerald-300 bg-emerald-50 text-emerald-950 dark:border-emerald-400/50 dark:bg-[#0F241D] dark:text-emerald-200'
                : 'border-indigo-300 bg-white text-[#141624] dark:border-indigo-400/40 dark:bg-[#171A24] dark:text-[#F5F2EB]';

            return (
              <motion.div
                key={toast.id}
                initial={{ opacity: 0, y: 12, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.95 }}
                className={`rounded-2xl border px-4 py-2 text-center text-xs font-extrabold shadow-lg ${toneClass}`}
              >
                {toast.text}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Full-Screen Distraction-Free LessonPlayer */}
      {activeLesson && (
        <LessonPlayer
          stage={activeLesson.stage}
          initialStepIndex={activeLesson.startStep}
          onExitAndSave={handleExitLessonAndSave}
          onCompleteStage={handleCompleteStage}
        />
      )}

      {/* 10-Second Stranger Welcome Showcase */}
      <WelcomeFlow
        isOpen={isWelcomeOpen}
        isFirstVisit={isAutoFirstVisitWelcome && !showWelcomeManual}
        isAuthenticated={Boolean(user)}
        onStartFirstLesson={handleStartFirstLesson}
        onExploreOnOwn={handleExploreOnOwn}
        onOpenAuth={() => setAuthModalState({ open: true, mode: 'signin' })}
      />

      {/* Multi-User Sign Up / Sign In Modal */}
      <AuthModal
        isOpen={authModalState.open}
        initialMode={authModalState.mode}
        guestXp={state.xp}
        onClose={() => setAuthModalState((prev) => ({ ...prev, open: false }))}
        onSuccess={handleAuthSuccess}
      />
    </div>
  );
}

export default App;
