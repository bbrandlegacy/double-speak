import React, { useMemo, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  Check,
  Clock,
  Crown,
  Dumbbell,
  Lock,
  Play,
  RefreshCw,
  Sparkles,
  Swords,
  X,
  ChevronRight,
  Layers,
} from 'lucide-react';
import type { CoursePack, GameStage } from '../../types/game';
import { ALL_STAGES, COURSES, GAME_SECTIONS } from '../../data/courses';
import { MOVE_MAP } from '../../data/moves';
import { ACCENT_STYLES, AtelierCard, Button3D, SectionPill } from '../ui/Primitives';
import { PatternGlyph } from '../ui/PatternGlyph';
import { sound } from '../../lib/sound';

export interface LearnPathViewProps {
  completedStages: string[];
  stageCheckpoints: Record<string, number>;
  reviewQueue: string[];
  focusSectionId?: number | null;
  onClearFocusSection?: () => void;
  onStartStage: (stage: GameStage, resumeStepIndex?: number) => void;
  onStartReviewMove: (moveId: string, stage?: GameStage) => void;
  onOpenCrucible: () => void;
  onOpenForge?: () => void;
}

const WINDING_OFFSETS = [0, -44, -56, -24, 28, 54, 24];

export const LearnPathView: React.FC<LearnPathViewProps> = ({
  completedStages,
  stageCheckpoints,
  reviewQueue,
  focusSectionId = null,
  onClearFocusSection,
  onStartStage,
  onStartReviewMove,
  onOpenCrucible,
}) => {
  const [previewCourse, setPreviewCourse] = useState<CoursePack | null>(null);
  const [lockedHintStageId, setLockedHintStageId] = useState<string | null>(null);

  const completedSet = useMemo(() => new Set(completedStages), [completedStages]);

  const totalStages = ALL_STAGES.length;
  const completedCount = ALL_STAGES.filter((s) => completedSet.has(s.id)).length;
  const progressPct = totalStages > 0 ? Math.round((completedCount / totalStages) * 100) : 0;
  const isGraduated = completedCount >= totalStages && totalStages > 0;

  // Next uncompleted stage in curriculum order
  const nextStageIndex = useMemo(() => {
    const idx = ALL_STAGES.findIndex((s) => !completedSet.has(s.id));
    return idx === -1 ? ALL_STAGES.length - 1 : idx;
  }, [completedSet]);

  const heroStage: GameStage = useMemo(() => {
    // If the user has an in-progress checkpoint on any stage, prioritize resuming it if it's the active stage
    const checkpointedActive = ALL_STAGES.find(
      (s) => !completedSet.has(s.id) && (stageCheckpoints[s.id] ?? 0) > 0
    );
    if (checkpointedActive) return checkpointedActive;
    return ALL_STAGES[nextStageIndex] ?? ALL_STAGES[0];
  }, [completedSet, nextStageIndex, stageCheckpoints]);

  const heroCheckpoint = stageCheckpoints[heroStage.id] ?? 0;
  const heroSection = GAME_SECTIONS.find((sec) => sec.id === heroStage.sectionId) ?? GAME_SECTIONS[0];

  // Scroll smoothly when Atlas jumps to a specific section
  useEffect(() => {
    if (!focusSectionId) return;
    const el = document.getElementById(`learn-section-${focusSectionId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    onClearFocusSection?.();
  }, [focusSectionId, onClearFocusSection]);

  // Resolve Smart Daily Review target
  const reviewMoves = useMemo(
    () =>
      reviewQueue
        .map((id) => MOVE_MAP[id])
        .filter((m): m is NonNullable<typeof m> => Boolean(m)),
    [reviewQueue]
  );

  const handleReviewLaunch = (moveId: string) => {
    sound.playClick();
    // Pick a stage that trains this move (prefer practice or lesson stage)
    const matchingStage =
      ALL_STAGES.find((s) => s.patternIds.includes(moveId) && s.kind === 'practice') ??
      ALL_STAGES.find((s) => s.patternIds.includes(moveId));
    onStartReviewMove(moveId, matchingStage);
  };

  // Global index lookup for unlock rules
  const stageGlobalIndexMap = useMemo(() => {
    const map: Record<string, number> = {};
    ALL_STAGES.forEach((s, idx) => {
      map[s.id] = idx;
    });
    return map;
  }, []);

  const isStageUnlocked = (stageId: string): boolean => {
    const idx = stageGlobalIndexMap[stageId] ?? 0;
    if (idx === 0) return true;
    if (completedSet.has(stageId)) return true;
    if ((stageCheckpoints[stageId] ?? 0) > 0) return true;
    const prevStage = ALL_STAGES[idx - 1];
    return prevStage ? completedSet.has(prevStage.id) : true;
  };

  return (
    <div className="mx-auto w-full max-w-3xl space-y-5 pb-10">
      {/* Course Switcher Strip */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between px-0.5">
          <span className="font-mono-code text-[10px] font-bold uppercase tracking-[0.14em] text-[#52576E] dark:text-[#A4AAC0]">
            Training Tracks
          </span>
          <span className="text-[11px] font-semibold text-[#52576E] dark:text-[#A4AAC0]">
            {COURSES.length} Curricula
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {COURSES.map((course, idx) => {
            const isLive = course.status === 'live';
            const isPreviewing = previewCourse?.id === course.id;

            return (
              <button
                key={course.id}
                type="button"
                onClick={() => {
                  sound.playClick();
                  if (isLive) {
                    setPreviewCourse(null);
                  } else {
                    setPreviewCourse((prev) => (prev?.id === course.id ? null : course));
                  }
                }}
                className={`group flex items-start justify-between gap-3 rounded-2xl border p-3.5 text-left transition ${
                  isLive && !previewCourse
                    ? 'border-indigo-400 bg-white shadow-sm ring-2 ring-indigo-500/15 dark:border-indigo-400/70 dark:bg-[#171A24] dark:ring-indigo-400/20'
                    : isPreviewing
                    ? 'border-amber-400 bg-amber-50/60 shadow-sm ring-2 ring-amber-400/20 dark:border-amber-400/70 dark:bg-amber-400/10'
                    : 'border-[#E5DFD3] bg-[#FFFFFF]/80 hover:border-[#D5CCB9] dark:border-[#282D3E] dark:bg-[#171A24]/80 dark:hover:border-[#373D54]'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="mb-1 flex flex-wrap items-center gap-1.5">
                    <span className="font-mono-code text-[10px] font-bold uppercase tracking-wider text-[#52576E] dark:text-[#A4AAC0]">
                      Course {idx + 1}
                    </span>
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${
                        isLive
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200'
                          : 'bg-amber-100 text-amber-800 dark:bg-amber-400/20 dark:text-amber-200'
                      }`}
                    >
                      {isLive ? 'Live' : 'Coming Soon'}
                    </span>
                  </div>
                  <div className="truncate text-sm font-extrabold text-[#141624] dark:text-[#F5F2EB]">
                    {course.title}
                  </div>
                  <p className="mt-0.5 line-clamp-1 text-[11px] font-medium text-[#52576E] dark:text-[#A4AAC0]">
                    {course.subtitle}
                  </p>
                </div>
                <ChevronRight
                  className={`mt-1 h-4 w-4 shrink-0 text-[#52576E] transition-transform dark:text-[#A4AAC0] ${
                    isPreviewing ? 'rotate-90 text-amber-600 dark:text-amber-300' : 'group-hover:translate-x-0.5'
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* Sleek Course 2 Coming Soon Preview Drawer */}
        <AnimatePresence>
          {previewCourse && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
              <AtelierCard
                variant="subtle"
                padding="md"
                className="border-amber-300/80 dark:border-amber-400/35"
              >
                <div className="mb-3 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="mb-1 flex items-center gap-2">
                      <SectionPill color="gold">
                        <Layers className="h-3 w-3" />
                        Upcoming Expansion Track
                      </SectionPill>
                    </div>
                    <h3 className="font-editorial text-2xl leading-tight text-[#141624] dark:text-[#F5F2EB]">
                      {previewCourse.title}
                    </h3>
                    <p className="mt-0.5 text-xs text-[#52576E] dark:text-[#A4AAC0]">
                      {previewCourse.subtitle}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      setPreviewCourse(null);
                    }}
                    aria-label="Close course preview"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[#D5CCB9] bg-white text-[#52576E] hover:text-[#141624] dark:border-[#373D54] dark:bg-[#171A24] dark:text-[#A4AAC0] dark:hover:text-[#F5F2EB]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {previewCourse.previewTopics && previewCourse.previewTopics.length > 0 && (
                  <div className="space-y-2">
                    {previewCourse.previewTopics.map((topic, i) => (
                      <div
                        key={topic}
                        className="flex items-start gap-2.5 rounded-xl border border-[#E5DFD3] bg-white/90 px-3 py-2 text-xs leading-relaxed text-[#141624] dark:border-[#282D3E] dark:bg-[#171A24] dark:text-[#F5F2EB]"
                      >
                        <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-amber-100 font-mono-code text-[10px] font-bold text-amber-800 dark:bg-amber-400/20 dark:text-amber-200">
                          0{i + 1}
                        </span>
                        <span className="font-medium">{topic}</span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] font-medium text-[#52576E] dark:text-[#A4AAC0]">
                  <span>Finish Course 1 (Frame-Craft) now — your XP & rank carry forward automatically.</span>
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      setPreviewCourse(null);
                    }}
                    className="font-bold text-indigo-700 hover:underline dark:text-indigo-300"
                  >
                    Back to Frame-Craft →
                  </button>
                </div>
              </AtelierCard>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Smart Daily Review Card (SRS Queue) */}
      {reviewMoves.length > 0 && (
        <AtelierCard
          padding="md"
          className="border-amber-300/90 bg-gradient-to-br from-amber-50/90 via-white to-white dark:border-amber-400/35 dark:from-amber-400/12 dark:via-[#171A24] dark:to-[#171A24]"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0 flex-1">
              <div className="mb-1.5 flex items-center gap-2">
                <SectionPill color="gold">
                  <RefreshCw className="h-3 w-3" />
                  Smart Daily Review · {reviewMoves.length} {reviewMoves.length === 1 ? 'Move' : 'Moves'}
                </SectionPill>
              </div>
              <h3 className="text-sm font-extrabold text-[#141624] dark:text-[#F5F2EB]">
                Lock in moves that tripped you up
              </h3>
              <p className="mt-0.5 text-xs text-[#52576E] dark:text-[#A4AAC0]">
                A quick 60-second refresher clears these from your review queue and boosts mastery.
              </p>

              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {reviewMoves.slice(0, 4).map((move) => (
                  <button
                    key={move.id}
                    type="button"
                    onClick={() => handleReviewLaunch(move.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300/90 bg-white px-2.5 py-1 text-xs font-bold text-[#141624] transition hover:border-amber-500 dark:border-amber-400/35 dark:bg-[#1E2230] dark:text-[#F5F2EB]"
                  >
                    <PatternGlyph patternId={move.id} size={13} className="text-amber-600 dark:text-amber-300" />
                    <span>{move.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <Button3D
              variant="gold"
              size="md"
              onClick={() => handleReviewLaunch(reviewMoves[0].id)}
              className="w-full shrink-0 sm:w-auto"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Review {reviewMoves[0].shortName}</span>
            </Button3D>
          </div>
        </AtelierCard>
      )}

      {/* One-Tap Hero Card */}
      <AtelierCard variant="hero" padding="lg" className="relative overflow-hidden">
        <div className="flex flex-col gap-4">
          {/* Course Progress Bar Header */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <SectionPill color={isGraduated ? 'gold' : heroSection.color}>
                  {isGraduated ? (
                    <>
                      <Crown className="h-3 w-3" />
                      Campaign Complete
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-3 w-3" />
                      Section {heroSection.id} · Up Next
                    </>
                  )}
                </SectionPill>
              </div>
              <span className="font-mono-code text-xs font-bold text-[#141624] dark:text-[#F5F2EB]">
                {completedCount} / {totalStages} STAGES
              </span>
            </div>

            <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#E5DFD3] dark:bg-[#282D3E]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-600 via-violet-500 to-amber-500 transition-all duration-500 dark:from-indigo-400 dark:via-violet-400 dark:to-amber-400"
                style={{ width: `${Math.max(progressPct, completedCount > 0 ? 4 : 0)}%` }}
              />
            </div>
          </div>

          {/* Active Stage Details + One-Tap CTA */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0 flex-1">
              <h1 className="font-editorial text-3xl leading-[1.1] text-[#141624] sm:text-[2.15rem] dark:text-[#F5F2EB]">
                {isGraduated ? 'The Sovereign Adversary Awaits' : heroStage.title}
              </h1>
              <p className="mt-1.5 text-sm leading-relaxed text-[#52576E] dark:text-[#A4AAC0]">
                {isGraduated
                  ? 'You’ve completed all 34 Frame-Craft stages. Step into the Final Boss Arena for live free-form sparring.'
                  : heroStage.subtitle}
              </p>

              {!isGraduated && (
                <div className="mt-3 flex flex-wrap items-center gap-2 text-xs font-semibold text-[#52576E] dark:text-[#A4AAC0]">
                  <span className="inline-flex items-center gap-1 rounded-lg bg-[#F1EDE5] px-2.5 py-1 dark:bg-[#1E2230]">
                    <Clock className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-300" />
                    ~{heroStage.estimatedMinutes ?? 3} min · {heroStage.steps.length} screens
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-1 font-mono-code text-amber-800 dark:bg-amber-400/15 dark:text-amber-200">
                    +{heroStage.xpReward} XP
                  </span>
                  {heroCheckpoint > 0 && (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 font-mono-code text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-200">
                      Saved at {Math.min(heroStage.steps.length, heroCheckpoint + 1)}/{heroStage.steps.length}
                    </span>
                  )}
                </div>
              )}
            </div>

            <div className="w-full shrink-0 sm:w-auto">
              {isGraduated ? (
                <Button3D
                  variant="gold"
                  size="lg"
                  fullWidth
                  onClick={onOpenCrucible}
                  className="sm:min-w-[230px]"
                >
                  <Swords className="h-4 w-4" />
                  <span>Enter Final Boss Arena</span>
                  <ArrowRight className="h-4 w-4" />
                </Button3D>
              ) : (
                <Button3D
                  variant="primary"
                  size="lg"
                  fullWidth
                  onClick={() => onStartStage(heroStage, heroCheckpoint)}
                  className="sm:min-w-[220px]"
                >
                  <Play className="h-4 w-4 fill-current" />
                  <span>
                    {heroCheckpoint > 0
                      ? `Resume Stage (${Math.min(heroStage.steps.length, heroCheckpoint + 1)}/${heroStage.steps.length})`
                      : 'Start Stage'}
                  </span>
                </Button3D>
              )}
            </div>
          </div>
        </div>
      </AtelierCard>

      {/* Winding 3D Vertical Skill Path across all 10 sections */}
      <div className="space-y-8 pt-1">
        {GAME_SECTIONS.map((section) => {
          const accent = ACCENT_STYLES[section.color];
          const sectionCompletedCount = section.stages.filter((s) => completedSet.has(s.id)).length;
          const sectionAllDone = sectionCompletedCount === section.stages.length;

          return (
            <section
              key={section.id}
              id={`learn-section-${section.id}`}
              className="scroll-mt-24 space-y-5"
            >
              {/* Section Banner */}
              <div
                className={`rounded-2xl border p-4 sm:p-5 ${accent.bg} ${accent.border}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="mb-1 flex flex-wrap items-center gap-2">
                      <SectionPill color={section.color} solid>
                        Section {section.id}
                      </SectionPill>
                      <span className="font-mono-code text-[11px] font-bold text-[#52576E] dark:text-[#A4AAC0]">
                        {sectionCompletedCount}/{section.stages.length} Complete
                      </span>
                    </div>
                    <h2 className="font-editorial text-2xl leading-tight text-[#141624] sm:text-[1.7rem] dark:text-[#F5F2EB]">
                      {section.title}
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-[#52576E] dark:text-[#A4AAC0]">
                      {section.description}
                    </p>
                  </div>

                  {sectionAllDone && (
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm dark:bg-emerald-500">
                      <Check className="h-5 w-5 stroke-[2.5]" />
                    </span>
                  )}
                </div>
              </div>

              {/* Winding Stepping-Stone Nodes */}
              <div className="relative flex flex-col items-center gap-6 py-2">
                {section.stages.map((stage, stageIdx) => {
                  const globalIdx = stageGlobalIndexMap[stage.id] ?? 0;
                  const isDone = completedSet.has(stage.id);
                  const unlocked = isStageUnlocked(stage.id);
                  const checkpoint = stageCheckpoints[stage.id] ?? 0;
                  const isCurrentHero = !isGraduated && stage.id === heroStage.id;
                  const hasResumePill = checkpoint > 0;
                  const offsetX = WINDING_OFFSETS[stageIdx % WINDING_OFFSETS.length];
                  const prevStage = globalIdx > 0 ? ALL_STAGES[globalIdx - 1] : null;
                  const showLockedHint = lockedHintStageId === stage.id;

                  const StageIcon =
                    stage.kind === 'boss'
                      ? Crown
                      : stage.kind === 'practice'
                      ? Dumbbell
                      : BookOpen;

                  const nodeColorClasses = isDone
                    ? 'bg-emerald-600 text-white border-emerald-700 shadow-[0_5px_0_#065F46] dark:bg-emerald-500 dark:border-emerald-400 dark:shadow-[0_5px_0_#064E3B]'
                    : unlocked
                    ? `${accent.bgSolid} text-white border-black/15 ${accent.shadow3d}`
                    : 'bg-[#E5DFD3] text-[#52576E] border-[#D5CCB9] shadow-[0_4px_0_#C9BFA9] dark:bg-[#1E2230] dark:text-[#6B728E] dark:border-[#282D3E] dark:shadow-[0_4px_0_#0B0D13]';

                  return (
                    <div
                      key={stage.id}
                      className="relative flex w-full flex-col items-center"
                    >
                      {/* Vertical connector line to next node */}
                      {stageIdx < section.stages.length - 1 && (
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute top-[62px] h-10 w-[3px] rounded-full bg-[#E5DFD3] dark:bg-[#282D3E]"
                          style={{
                            transform: `translateX(${Math.round((offsetX + WINDING_OFFSETS[(stageIdx + 1) % WINDING_OFFSETS.length]) / 2)}px)`,
                          }}
                        />
                      )}

                      <div
                        className="relative flex flex-col items-center"
                        style={{ transform: `translateX(${offsetX}px)` }}
                      >
                        {/* Floating Callout Pill: RESUME · X/Y (works on active AND replayed stages) or START HERE */}
                        {(hasResumePill || isCurrentHero) && (
                          <div className="mb-2 animate-float-gentle">
                            <span
                              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 font-mono-code text-[10px] font-extrabold uppercase tracking-wider shadow-sm ${
                                hasResumePill
                                  ? 'bg-amber-500 text-[#141624] dark:bg-amber-400 dark:text-[#10121C]'
                                  : 'bg-[#141624] text-white dark:bg-[#F5F2EB] dark:text-[#141624]'
                              }`}
                            >
                              {hasResumePill
                                ? `RESUME · ${Math.min(stage.steps.length, checkpoint + 1)}/${stage.steps.length}`
                                : 'START HERE'}
                            </span>
                          </div>
                        )}

                        {/* Tactile 3D Circular Stepping-Stone Button */}
                        <div className="relative flex items-center justify-center">
                          {isCurrentHero && (
                            <span
                              aria-hidden="true"
                              className={`pointer-events-none absolute inset-[-8px] rounded-full border-2 animate-pulse-ring ${accent.border}`}
                            />
                          )}

                          <button
                            type="button"
                            onClick={() => {
                              if (!unlocked) {
                                sound.playError();
                                setLockedHintStageId((prev) => (prev === stage.id ? null : stage.id));
                                return;
                              }
                              setLockedHintStageId(null);
                              sound.playClick();
                              onStartStage(stage, checkpoint);
                            }}
                            aria-label={`${stage.title} (${
                              isDone ? 'Completed' : unlocked ? 'Unlocked' : 'Locked'
                            })`}
                            className={`relative flex h-[70px] w-[70px] items-center justify-center rounded-full border-2 transition-transform duration-100 active:translate-y-[3px] ${nodeColorClasses}`}
                          >
                            {!unlocked ? (
                              <Lock className="h-6 w-6" />
                            ) : isDone ? (
                              <Check className="h-7 w-7 stroke-[2.8]" />
                            ) : (
                              <StageIcon className="h-7 w-7" />
                            )}

                            {/* Tiny stage kind badge on corner */}
                            {stage.kind === 'boss' && (
                              <span className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-[#F8F6F1] bg-amber-400 text-[#141624] shadow-xs dark:border-[#0F1117]">
                                <Crown className="h-3 w-3" />
                              </span>
                            )}
                          </button>
                        </div>

                        {/* Stage Title & Metadata Label */}
                        <div className="mt-2.5 max-w-[230px] text-center">
                          <div className="text-[13.5px] font-extrabold leading-snug text-[#141624] dark:text-[#F5F2EB]">
                            {stage.title}
                          </div>
                          <div className="mt-0.5 flex items-center justify-center gap-1.5 text-[11px] font-medium text-[#52576E] dark:text-[#A4AAC0]">
                            <span>{stage.steps.length} screens</span>
                            <span>·</span>
                            <span className="font-mono-code font-semibold">+{stage.xpReward} XP</span>
                          </div>
                        </div>
                      </div>

                      {/* Inline Unlock Hint (centered cleanly so it never overflows 390px) */}
                      <AnimatePresence>
                        {showLockedHint && !unlocked && (
                          <motion.div
                            initial={{ opacity: 0, y: -4 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -4 }}
                            className="mt-2.5 max-w-xs rounded-xl border border-amber-300/90 bg-amber-50 px-3.5 py-2 text-center text-xs font-semibold text-amber-900 shadow-xs dark:border-amber-400/35 dark:bg-amber-400/15 dark:text-amber-100"
                          >
                            Complete <span className="font-extrabold">“{prevStage?.title ?? 'the previous stage'}”</span> to unlock this stage.
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      {/* Apex Destination Boss Gate */}
      <AtelierCard
        variant="hero"
        padding="lg"
        className="mt-6 border-amber-300/90 bg-gradient-to-br from-[#FFFDF7] via-amber-50/40 to-indigo-50/40 dark:border-amber-400/35 dark:from-[#1A1E2B] dark:via-[#1C1B24] dark:to-[#141722]"
      >
        <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-3xl bg-gradient-to-br from-amber-400 to-rose-500 text-[#141624] shadow-md">
            <Swords className="h-8 w-8" />
          </div>

          <div className="min-w-0 flex-1">
            <div className="mb-1 flex justify-center sm:justify-start">
              <SectionPill color={isGraduated ? 'gold' : 'rose'}>
                {isGraduated ? 'Apex Gate Unlocked' : 'Apex Destination'}
              </SectionPill>
            </div>
            <h3 className="font-editorial text-2xl leading-tight text-[#141624] sm:text-3xl dark:text-[#F5F2EB]">
              The Sovereign Adversary
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#52576E] dark:text-[#A4AAC0]">
              {isGraduated
                ? 'Every Frame-Craft move is in your hands. Test your reflexes in live free-form sparring inside The Crucible.'
                : `Complete all ${totalStages} stages to earn your Sovereign Voice graduation—or jump into The Crucible early to drill Reflex Blitz and Boss Duels.`}
            </p>
          </div>

          <Button3D
            variant={isGraduated ? 'gold' : 'rose'}
            size="md"
            onClick={onOpenCrucible}
            className="w-full shrink-0 sm:w-auto"
          >
            <Swords className="h-4 w-4" />
            <span>Enter Crucible</span>
          </Button3D>
        </div>
      </AtelierCard>
    </div>
  );
};
