import React from 'react';
import { motion } from 'framer-motion';
import {
  BookOpen,
  Check,
  Crown,
  Lock,
  Play,
  Sparkles,
  Swords,
  Zap,
} from 'lucide-react';
import { ALL_STAGES, GAME_SECTIONS, type GameStage } from '../data/curriculum';
import { ACCENT_STYLES, type AccentColor } from '../data/patterns';
import { sound } from '../lib/sound';

interface LearnPathViewProps {
  completedStages: string[];
  stageCheckpoints: Record<string, number>;
  onLaunchStage: (stage: GameStage) => void;
  onJumpToCrucible: () => void;
}

const SECTION_BANNER_THEMES: Record<AccentColor, string> = {
  cyan: 'border-indigo-200 bg-gradient-to-br from-indigo-50 via-white to-sky-50/70 dark:border-indigo-400/35 dark:from-indigo-950/55 dark:via-[#171B28] dark:to-[#131722]',
  gold: 'border-amber-200 bg-gradient-to-br from-amber-50 via-white to-orange-50/60 dark:border-amber-400/35 dark:from-amber-950/45 dark:via-[#1B191E] dark:to-[#141620]',
  emerald: 'border-emerald-200 bg-gradient-to-br from-emerald-50 via-white to-teal-50/60 dark:border-emerald-400/35 dark:from-emerald-950/45 dark:via-[#151E22] dark:to-[#131722]',
  violet: 'border-violet-200 bg-gradient-to-br from-violet-50 via-white to-fuchsia-50/60 dark:border-violet-400/35 dark:from-violet-950/45 dark:via-[#1A1727] dark:to-[#131722]',
  crimson: 'border-rose-200 bg-gradient-to-br from-rose-50 via-white to-orange-50/50 dark:border-rose-400/35 dark:from-rose-950/45 dark:via-[#201620] dark:to-[#141620]',
};

export const LearnPathView: React.FC<LearnPathViewProps> = ({
  completedStages,
  stageCheckpoints,
  onLaunchStage,
  onJumpToCrucible,
}) => {
  const [lockedHintId, setLockedHintId] = React.useState<string | null>(null);

  const currentStageIndex = ALL_STAGES.findIndex((st) => !completedStages.includes(st.id));
  const activeStage =
    currentStageIndex === -1 ? ALL_STAGES[ALL_STAGES.length - 1] : ALL_STAGES[currentStageIndex];
  const allCompleted = currentStageIndex === -1;
  const coursePct = Math.round((completedStages.length / ALL_STAGES.length) * 100);

  const isStageUnlocked = (stageId: string): boolean => {
    if (completedStages.includes(stageId)) return true;
    if (stageId === activeStage.id) return true;
    if (typeof stageCheckpoints[stageId] === 'number' && stageCheckpoints[stageId] > 0) return true;
    return false;
  };

  // Gentle winding S-curve horizontal offsets (mobile-safe!)
  const curveOffsets = [0, -52, 52, 0, 46, -46];
  let globalNodeCounter = 0;

  return (
    <div className="mx-auto max-w-xl space-y-6 pb-8">
      {/* One-Tap Quick Resume / Next Stage Hero */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel-glow relative overflow-hidden rounded-3xl p-5 sm:p-6"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 font-mono-tech text-[10px] font-bold uppercase tracking-widest text-indigo-700 dark:border-amber-400/40 dark:bg-amber-400/15 dark:text-amber-200">
            <Sparkles className="h-3 w-3" />
            {allCompleted
              ? 'CAMPAIGN COMPLETE'
              : stageCheckpoints[activeStage.id]
                ? `SAVED AT STEP ${stageCheckpoints[activeStage.id] + 1}/${activeStage.steps.length}`
                : `UP NEXT · SECTION ${activeStage.sectionNumber}`}
          </span>
          <span className="rounded-full bg-amber-50 px-2.5 py-0.5 font-mono-tech text-[11px] font-bold text-amber-700 dark:bg-amber-400/15 dark:text-amber-300">
            +{activeStage.xpReward} XP
          </span>
        </div>

        <h2 className="mt-3 font-editorial text-3xl text-slate-900 sm:text-4xl dark:text-[#F5F2EB]">
          {allCompleted ? 'You’ve Mastered All 10 Sections' : activeStage.title}
        </h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          {allCompleted
            ? 'Replay any stage below to sharpen reflexes, or challenge The Sovereign Adversary live in The Crucible.'
            : `${activeStage.subtitle} · ${activeStage.steps.length} interactive screens`}
        </p>

        {/* Course Mastery Bar */}
        <div className="mt-4 space-y-1.5">
          <div className="flex justify-between font-mono-tech text-[10px] font-semibold text-slate-500 dark:text-slate-400">
            <span>COURSE COMPLETION</span>
            <span className="text-indigo-700 dark:text-amber-300">
              {completedStages.length} / {ALL_STAGES.length} STAGES ({coursePct}%)
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-[#EAE4D8] dark:bg-slate-800/90">
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-600 via-violet-500 to-emerald-500 transition-all duration-500 dark:from-amber-400 dark:via-indigo-400 dark:to-emerald-400"
              style={{ width: `${Math.max(3, coursePct)}%` }}
            />
          </div>
        </div>

        <div className="mt-5 flex gap-2.5">
          <button
            type="button"
            onClick={() => {
              sound.playSwap();
              if (allCompleted) onJumpToCrucible();
              else onLaunchStage(activeStage);
            }}
            className="btn-3d-primary flex flex-1 items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-extrabold uppercase tracking-wider"
          >
            <Play className="h-4 w-4 fill-current" />
            {allCompleted
              ? 'Enter Final Boss Arena'
              : stageCheckpoints[activeStage.id]
                ? 'Resume Stage'
                : 'Start Stage'}
          </button>
        </div>
      </motion.div>

      {/* Winding Vertical Duolingo Skill Path */}
      <div className="space-y-9">
        {GAME_SECTIONS.map((section) => {
          const style = ACCENT_STYLES[section.color];
          const doneInSec = section.stages.filter((s) => completedStages.includes(s.id)).length;
          const secComplete = doneInSec === section.stages.length;

          return (
            <section key={section.id} className="space-y-6">
              {/* Editorial Section Header Banner */}
              <div
                className={`rounded-3xl border p-4 shadow-sm transition sm:p-5 ${
                  secComplete
                    ? 'border-emerald-300 bg-gradient-to-br from-emerald-50 via-white to-teal-50/70 dark:border-emerald-400/50 dark:from-emerald-950/60 dark:via-[#162024] dark:to-[#121620]'
                    : SECTION_BANNER_THEMES[section.color]
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className={`font-mono-tech text-[10px] font-bold uppercase tracking-[0.2em] ${style.text}`}>
                      SECTION {section.number} OF {GAME_SECTIONS.length}
                    </p>
                    <h3 className="mt-0.5 font-editorial text-2xl text-slate-900 sm:text-3xl dark:text-[#F5F2EB]">
                      {section.title}
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">{section.subtitle}</p>
                  </div>
                  <div className="shrink-0 rounded-2xl border border-[#E5DFD3] bg-white/90 px-3 py-1.5 text-center shadow-xs dark:border-slate-700/80 dark:bg-slate-950/80">
                    <p className="font-mono-tech text-xs font-bold text-slate-900 dark:text-white">
                      {doneInSec}/{section.stages.length}
                    </p>
                    <p className="font-mono-tech text-[9px] uppercase text-slate-500 dark:text-slate-400">DONE</p>
                  </div>
                </div>
              </div>

              {/* Winding 3D Circular Stepping-Stone Nodes */}
              <div className="relative flex flex-col items-center gap-7 py-2">
                {section.stages.map((stage) => {
                  const idx = globalNodeCounter++;
                  const offsetX = curveOffsets[idx % curveOffsets.length];
                  const isDone = completedStages.includes(stage.id);
                  const isActive = stage.id === activeStage.id && !allCompleted;
                  const unlocked = isStageUnlocked(stage.id);
                  const savedStep = stageCheckpoints[stage.id];
                  const hasCheckpoint = typeof savedStep === 'number' && savedStep > 0;

                  const Icon =
                    stage.kind === 'boss'
                      ? Crown
                      : stage.kind === 'practice'
                        ? Zap
                        : BookOpen;

                  return (
                    <div
                      key={stage.id}
                      className="relative flex flex-col items-center"
                      style={{ transform: `translateX(${offsetX}px)` }}
                    >
                      {/* Floating Callout Pill above Active / Resumable Node */}
                      {(isActive || hasCheckpoint) && (
                        <motion.div
                          animate={{ y: [0, -5, 0] }}
                          transition={{ repeat: Infinity, duration: 2 }}
                          className="mb-2.5 rounded-full border-2 border-indigo-200 bg-white px-3.5 py-1 font-mono-tech text-[10px] font-extrabold uppercase tracking-widest text-indigo-700 shadow-md dark:border-amber-400/60 dark:bg-[#1A1D28] dark:text-amber-300"
                        >
                          {hasCheckpoint
                            ? `RESUME · ${savedStep + 1}/${stage.steps.length}`
                            : 'START HERE'}
                        </motion.div>
                      )}

                      {/* 3D Duolingo-Style Circular Node Button */}
                      <button
                        type="button"
                        onClick={() => {
                          if (!unlocked) {
                            sound.playError();
                            setLockedHintId(stage.id);
                            setTimeout(
                              () => setLockedHintId((curr) => (curr === stage.id ? null : curr)),
                              2400
                            );
                            return;
                          }
                          sound.playSwap();
                          onLaunchStage(stage);
                        }}
                        className={`group relative flex h-20 w-20 items-center justify-center rounded-full border-2 transition-all ${
                          isDone
                            ? 'border-emerald-500 bg-gradient-to-b from-emerald-400 to-emerald-600 text-white shadow-[0_6px_0_#047857,0_12px_24px_-8px_rgba(5,150,105,0.45)] active:translate-y-[3px] active:shadow-[0_3px_0_#047857]'
                            : isActive
                              ? 'border-indigo-400 bg-gradient-to-b from-indigo-500 to-indigo-600 text-white shadow-[0_6px_0_#3730A3,0_14px_28px_-8px_rgba(79,70,229,0.55)] active:translate-y-[3px] active:shadow-[0_3px_0_#3730A3] dark:border-amber-300 dark:from-amber-400 dark:to-amber-500 dark:text-slate-950 dark:shadow-[0_6px_0_#9A6E14,0_14px_28px_-8px_rgba(234,179,8,0.45)]'
                              : unlocked
                                ? 'border-[#D5CDBE] bg-white text-slate-700 shadow-[0_6px_0_#D5CDBE] active:translate-y-[3px] dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:shadow-[0_6px_0_#0f172a]'
                                : 'cursor-not-allowed border-[#E4DDD0] bg-[#EFEBE3] text-slate-400 shadow-[0_5px_0_#DDD5C7] dark:border-slate-800 dark:bg-[#151822] dark:text-slate-600 dark:shadow-[0_5px_0_#0A0C12]'
                        }`}
                        aria-label={`${stage.title}${unlocked ? '' : ' (Locked)'}`}
                      >
                        {isActive && (
                          <span
                            className="animate-pulse-ring pointer-events-none absolute -inset-2 rounded-full border-2 border-indigo-400 dark:border-amber-400"
                          />
                        )}

                        {isDone ? (
                          <Check className="h-8 w-8 stroke-[3]" />
                        ) : unlocked ? (
                          <Icon className="h-8 w-8" />
                        ) : (
                          <Lock className="h-6 w-6" />
                        )}

                        {/* Small Boss Tag */}
                        {stage.kind === 'boss' && (
                          <span className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-amber-500 text-white shadow-sm dark:border-[#141722]">
                            <Swords className="h-3 w-3" />
                          </span>
                        )}
                      </button>

                      {/* Node Caption */}
                      <div className="mt-2.5 max-w-[185px] text-center">
                        <p
                          className={`text-xs font-bold leading-tight ${
                            unlocked
                              ? 'text-slate-900 dark:text-white'
                              : 'text-slate-400 dark:text-slate-500'
                          }`}
                        >
                          {stage.title}
                        </p>
                        <p className="mt-0.5 font-mono-tech text-[10px] text-slate-500 dark:text-slate-400">
                          {lockedHintId === stage.id
                            ? `Clear "${activeStage.title}" first`
                            : hasCheckpoint
                              ? `Paused at ${savedStep + 1}/${stage.steps.length} · Tap to Resume`
                              : isDone
                                ? 'Mastered · Tap to Replay'
                                : `${stage.steps.length} screens · +${stage.xpReward} XP`}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}

        {/* Final Boss Destination Gate */}
        <div className="glass-panel rounded-3xl border-amber-300/80 bg-gradient-to-b from-amber-50/80 to-white p-6 text-center space-y-3 dark:border-amber-400/35 dark:from-amber-950/30 dark:to-[#151822]">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-300 bg-amber-100 text-amber-700 shadow-sm dark:border-amber-400/60 dark:bg-amber-500/15 dark:text-amber-300">
            <Crown className="h-7 w-7" />
          </div>
          <p className="font-mono-tech text-[10px] font-bold uppercase tracking-[0.25em] text-amber-700 dark:text-amber-300">
            APEX DESTINATION
          </p>
          <h3 className="font-editorial text-3xl text-slate-900 dark:text-[#F5F2EB]">
            The Sovereign Adversary
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Graduate the path or reach Rank 5 to enter live free-form sparring against the adaptive Final Boss.
          </p>
          <button
            type="button"
            onClick={() => {
              sound.playSwap();
              onJumpToCrucible();
            }}
            className="btn-3d-primary inline-flex items-center gap-2 rounded-2xl px-6 py-3 text-xs font-extrabold uppercase tracking-wider"
          >
            <Swords className="h-4 w-4" /> Visit The Crucible
          </button>
        </div>
      </div>
    </div>
  );
};
