import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeftRight,
  CheckCircle2,
  Flame,
  Heart,
  RotateCcw,
  Sparkles,
  Trophy,
  X,
  XCircle,
} from 'lucide-react';
import type { GameStage, LessonStep } from '../data/curriculum';
import { ACCENT_STYLES, PATTERN_MAP } from '../data/patterns';
import { PatternGlyph } from './PatternShapeSVG';
import { sound } from '../lib/sound';

interface LessonPlayerProps {
  stage: GameStage;
  initialStepIndex: number;
  onExitAndSave: (stepIndex: number) => void;
  onCompleteStage: (result: {
    stageId: string;
    xpEarned: number;
    correctCount: number;
    totalAnswered: number;
    movesPracticed: string[];
  }) => void;
}

/**
 * Full-screen Duolingo-inspired Stage Runner (Daylight Atelier + Midnight Luxury).
 */
export const LessonPlayer: React.FC<LessonPlayerProps> = ({
  stage,
  initialStepIndex,
  onExitAndSave,
  onCompleteStage,
}) => {
  const safeStart = Math.max(0, Math.min(stage.steps.length - 1, initialStepIndex));
  const [stepIdx, setStepIdx] = useState(safeStart);
  const [hearts, setHearts] = useState(5);
  const [correctCount, setCorrectCount] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [finished, setFinished] = useState(false);

  // Per-step interactive state
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [selectedChoiceId, setSelectedChoiceId] = useState<string | null>(null);
  const [swapConn, setSwapConn] = useState<'but' | 'and' | 'even though'>('but');
  const [swapFlipped, setSwapFlipped] = useState(false);
  const [dialIndex, setDialIndex] = useState<number>(0);
  const [builtChips, setBuiltChips] = useState<string[]>([]);

  const step: LessonStep | undefined = stage.steps[stepIdx];
  const progressPct = finished
    ? 100
    : Math.round(((stepIdx + (feedback?.ok ? 1 : 0)) / stage.steps.length) * 100);

  const buildPool = useMemo(() => {
    if (!step || step.type !== 'build') return [];
    const all = [...step.correctSequence, ...step.distractorChips];
    return all.sort(
      (a, b) => ((a.charCodeAt(0) + a.length * 3) % 17) - ((b.charCodeAt(0) + b.length * 3) % 17)
    );
  }, [step]);

  const resetStepLocalState = () => {
    setFeedback(null);
    setSelectedChoiceId(null);
    setSwapConn('but');
    setSwapFlipped(false);
    setDialIndex(0);
    setBuiltChips([]);
  };

  const advance = () => {
    sound.playClick();
    if (stepIdx < stage.steps.length - 1) {
      resetStepLocalState();
      setStepIdx((i) => i + 1);
    } else {
      sound.playLevelUp();
      setFinished(true);
    }
  };

  const handleCheckStep = () => {
    if (!step) return;

    if (step.type === 'concept') {
      sound.playSwap();
      advance();
      return;
    }

    if (step.type === 'swap') {
      const ok = swapConn === step.targetConnective;
      setAnsweredCount((n) => n + 1);
      if (ok) {
        setCorrectCount((n) => n + 1);
        sound.playSuccess();
        setFeedback({ ok: true, text: step.explanations[swapConn] });
      } else {
        setHearts((h) => Math.max(1, h - 1));
        sound.playError();
        setFeedback({
          ok: false,
          text: `${step.explanations[swapConn]} Try tapping “${step.targetConnective}” to lock the foreground.`,
        });
      }
      return;
    }

    if (step.type === 'dial') {
      const chosen = step.options[dialIndex];
      const ok = dialIndex === step.targetIndex;
      setAnsweredCount((n) => n + 1);
      if (ok) {
        setCorrectCount((n) => n + 1);
        sound.playSuccess();
        setFeedback({ ok: true, text: chosen.note });
      } else {
        setHearts((h) => Math.max(1, h - 1));
        sound.playError();
        setFeedback({ ok: false, text: `${chosen.note} Spin the dial to find the sharpest frame.` });
      }
      return;
    }

    if (step.type === 'choice') {
      const opt = step.options.find((o) => o.id === selectedChoiceId);
      if (!opt) return;
      setAnsweredCount((n) => n + 1);
      if (opt.correct) {
        setCorrectCount((n) => n + 1);
        sound.playSuccess();
        setFeedback({ ok: true, text: opt.feedback });
      } else {
        setHearts((h) => Math.max(1, h - 1));
        sound.playError();
        setFeedback({ ok: false, text: opt.feedback });
      }
      return;
    }

    if (step.type === 'build') {
      const ok =
        builtChips.length === step.correctSequence.length &&
        builtChips.every((c, idx) => c === step.correctSequence[idx]);
      setAnsweredCount((n) => n + 1);
      if (ok) {
        setCorrectCount((n) => n + 1);
        sound.playSuccess();
        setFeedback({ ok: true, text: step.successNote });
      } else {
        setHearts((h) => Math.max(1, h - 1));
        sound.playError();
        setFeedback({
          ok: false,
          text: `Almost! Target phrasing: “${step.correctSequence.join(' ')}”`,
        });
      }
    }
  };

  const canSubmit = (): boolean => {
    if (!step) return false;
    if (step.type === 'concept') return true;
    if (step.type === 'swap') return true;
    if (step.type === 'dial') return true;
    if (step.type === 'choice') return Boolean(selectedChoiceId);
    if (step.type === 'build') return builtChips.length > 0;
    return false;
  };

  // Victory Screen
  if (finished) {
    const accuracy = answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 100;
    const bonusXp = accuracy >= 90 ? 15 : 0;
    const totalXp = stage.xpReward + bonusXp;

    return (
      <div className="bg-mind-grid fixed inset-0 z-50 flex flex-col items-center justify-center px-5 py-8 text-center">
        <motion.div
          initial={{ scale: 0.88, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 170 }}
          className="glass-panel-glow w-full max-w-md rounded-3xl p-7 space-y-6"
        >
          <div className="relative mx-auto flex h-20 w-20 items-center justify-center rounded-full border-2 border-amber-400 bg-amber-50 text-amber-600 shadow-lg dark:bg-amber-500/15 dark:text-amber-300">
            <Trophy className="h-10 w-10" />
            <span className="animate-pulse-ring absolute inset-0 rounded-full border-2 border-amber-400" />
          </div>

          <div>
            <p className="font-mono-tech text-[11px] font-bold uppercase tracking-[0.25em] text-indigo-600 dark:text-amber-300">
              STAGE COMPLETE
            </p>
            <h2 className="mt-1 font-editorial text-4xl text-slate-900 dark:text-[#F5F2EB]">
              {stage.title}
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Reflexes sharpened and synced to your profile.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-2xl border border-indigo-200 bg-indigo-50/80 p-3 dark:border-indigo-400/35 dark:bg-indigo-950/30">
              <p className="font-mono-tech text-[10px] font-bold uppercase text-indigo-700 dark:text-indigo-300">
                XP GAINED
              </p>
              <p className="mt-1 font-mono-tech text-xl font-extrabold text-slate-900 dark:text-white">
                +{totalXp}
              </p>
            </div>
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-3 dark:border-emerald-400/35 dark:bg-emerald-950/30">
              <p className="font-mono-tech text-[10px] font-bold uppercase text-emerald-700 dark:text-emerald-300">
                ACCURACY
              </p>
              <p className="mt-1 font-mono-tech text-xl font-extrabold text-slate-900 dark:text-white">
                {accuracy}%
              </p>
            </div>
            <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-3 dark:border-amber-400/35 dark:bg-amber-950/30">
              <p className="font-mono-tech text-[10px] font-bold uppercase text-amber-700 dark:text-amber-300">
                FOCUS
              </p>
              <p className="mt-1 font-mono-tech text-xl font-extrabold text-slate-900 dark:text-white">
                {hearts}/5
              </p>
            </div>
          </div>

          {stage.movesPracticed.length > 0 && (
            <div className="space-y-2">
              <p className="font-mono-tech text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
                MOVES LEVELED UP
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {stage.movesPracticed.map((pid) => {
                  const m = PATTERN_MAP[pid];
                  if (!m) return null;
                  return (
                    <span
                      key={pid}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#E5DFD3] bg-[#FAF8F4] px-3 py-1 text-xs font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-900/90 dark:text-white"
                    >
                      <PatternGlyph patternId={pid} size={18} />
                      {m.name}
                    </span>
                  );
                })}
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onCompleteStage({
                stageId: stage.id,
                xpEarned: totalXp,
                correctCount,
                totalAnswered: answeredCount,
                movesPracticed: stage.movesPracticed,
              });
            }}
            className="btn-3d-primary w-full rounded-2xl py-3.5 text-sm font-extrabold uppercase tracking-wider"
          >
            Continue Path →
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="bg-mind-grid fixed inset-0 z-50 flex flex-col">
      {/* Top Distraction-Free Duolingo Header */}
      <header className="pt-safe mx-auto flex w-full max-w-2xl items-center gap-3 px-4 py-3.5">
        <button
          type="button"
          onClick={() => {
            sound.playClick();
            if (stepIdx > 0) setShowExitConfirm(true);
            else onExitAndSave(0);
          }}
          className="btn-3d-neutral flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-600 dark:text-slate-300"
          aria-label="Exit and save progress"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Tactile Progress Bar */}
        <div className="h-3.5 flex-1 overflow-hidden rounded-full bg-[#E8E2D6] p-0.5 dark:bg-slate-800/90">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-indigo-600 via-violet-500 to-emerald-500 dark:from-amber-400 dark:via-indigo-400 dark:to-emerald-400"
            animate={{ width: `${Math.max(8, progressPct)}%` }}
            transition={{ type: 'spring', stiffness: 110 }}
          />
        </div>

        {/* Focus Hearts */}
        <div className="flex shrink-0 items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-3 py-1 font-mono-tech text-xs font-bold text-rose-600 dark:border-rose-500/35 dark:bg-rose-950/40 dark:text-rose-300">
          <Heart className="h-3.5 w-3.5 fill-rose-500 text-rose-500 dark:fill-rose-400 dark:text-rose-400" />
          {hearts}
        </div>
      </header>

      {/* Main Card Body */}
      <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col overflow-y-auto px-4 pb-36 pt-3">
        <AnimatePresence mode="wait">
          {step && (
            <motion.div
              key={`${stage.id}-${stepIdx}`}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.2 }}
              className="my-auto space-y-5 py-1"
            >
              {/* Badge Row */}
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 font-mono-tech text-[10px] font-bold uppercase tracking-widest text-indigo-700 dark:border-amber-400/35 dark:bg-amber-400/10 dark:text-amber-300">
                  <Sparkles className="h-3 w-3" />
                  {step.badge}
                </span>
                <span className="font-mono-tech text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {stepIdx + 1} / {stage.steps.length}
                </span>
              </div>

              {/* ── CONCEPT CARD ── */}
              {step.type === 'concept' && (
                <div className="glass-panel rounded-3xl p-6 space-y-5">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      {step.patternId && PATTERN_MAP[step.patternId] && (
                        <p className="font-mono-tech text-[11px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                          FRAME MOVE #{PATTERN_MAP[step.patternId].number} · {PATTERN_MAP[step.patternId].subtitle}
                        </p>
                      )}
                      <h2 className="mt-1 font-editorial text-3xl leading-tight text-slate-900 sm:text-4xl dark:text-[#F5F2EB]">
                        {step.title}
                      </h2>
                    </div>
                    {step.patternId && (
                      <div className="shrink-0 rounded-2xl border border-[#E5DFD3] bg-[#F8F6F1] p-2.5 dark:border-slate-700/80 dark:bg-slate-950/90">
                        <PatternGlyph patternId={step.patternId} size={46} />
                      </div>
                    )}
                  </div>

                  <p className="text-base leading-relaxed text-slate-800 dark:text-slate-100">
                    {step.body}
                  </p>

                  <div className="rounded-2xl border border-[#E6E0D5] bg-[#F7F4ED] p-4 dark:border-slate-700/70 dark:bg-slate-950/70">
                    <p className="font-mono-tech text-[10px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                      WHY IT WORKS
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                      {step.deepDive}
                    </p>
                  </div>

                  {step.keyPoints && step.keyPoints.length > 0 && (
                    <div className="rounded-2xl border border-indigo-200/80 bg-indigo-50/55 p-4 space-y-2 dark:border-indigo-400/25 dark:bg-indigo-950/20">
                      <p className="font-mono-tech text-[10px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                        KEY ARCHITECTURE
                      </p>
                      <ul className="space-y-1.5">
                        {step.keyPoints.map((kp, i) => (
                          <li
                            key={i}
                            className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-700 sm:text-sm dark:text-slate-200"
                          >
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-600 dark:bg-amber-400" />
                            <span>{kp}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {step.compare && (
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="rounded-2xl border border-rose-200 bg-rose-50/75 p-3.5 dark:border-rose-500/30 dark:bg-rose-950/25">
                        <p className="font-mono-tech text-[10px] font-bold uppercase text-rose-700 dark:text-rose-300">
                          {step.compare.beforeLabel}
                        </p>
                        <p className="mt-1 text-sm text-slate-700 dark:text-slate-200">
                          {step.compare.beforeText}
                        </p>
                      </div>
                      <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-3.5 dark:border-emerald-400/40 dark:bg-emerald-950/25">
                        <p className="font-mono-tech text-[10px] font-bold uppercase text-emerald-700 dark:text-emerald-300">
                          {step.compare.afterLabel}
                        </p>
                        <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">
                          {step.compare.afterText}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* ── INTERACTIVE CONNECTIVE SWAP CARD ── */}
              {step.type === 'swap' && (
                <div className="space-y-5">
                  <h2 className="font-editorial text-2xl leading-snug text-slate-900 sm:text-3xl dark:text-[#F5F2EB]">
                    {step.prompt}
                  </h2>

                  <div className="glass-panel rounded-3xl p-5 space-y-4">
                    <div className="flex flex-wrap items-center gap-2 text-lg leading-relaxed sm:text-xl">
                      <span
                        className={`rounded-xl border-2 px-3 py-1.5 font-medium transition-all ${
                          swapConn === 'even though'
                            ? 'border-indigo-500 bg-indigo-50 text-indigo-950 dark:border-indigo-400 dark:bg-indigo-500/20 dark:text-white'
                            : swapConn === 'but'
                              ? 'border-[#E6E0D5] bg-[#F3EFE8] text-slate-400 line-through decoration-rose-500 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-500'
                              : 'border-emerald-300 bg-emerald-50 text-emerald-950 dark:border-emerald-400/50 dark:bg-emerald-500/15 dark:text-emerald-100'
                        }`}
                      >
                        {swapFlipped ? step.clauseSecond : step.clauseFirst}
                      </span>

                      <span className="rounded-full border border-amber-300 bg-amber-100 px-3.5 py-1 font-mono-tech text-xs font-extrabold uppercase text-amber-900 dark:border-amber-400/60 dark:bg-amber-400/20 dark:text-amber-200">
                        {swapConn}
                      </span>

                      <span
                        className={`rounded-xl border-2 px-3 py-1.5 font-medium transition-all ${
                          swapConn === 'but'
                            ? 'border-rose-400 bg-rose-50 text-rose-950 dark:border-rose-400 dark:bg-rose-500/20 dark:text-white'
                            : swapConn === 'and'
                              ? 'border-emerald-300 bg-emerald-50 text-emerald-950 dark:border-emerald-400/50 dark:bg-emerald-500/15 dark:text-emerald-100'
                              : 'border-[#E6E0D5] bg-[#F3EFE8] text-slate-500 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-400'
                        }`}
                      >
                        {swapFlipped ? step.clauseFirst : step.clauseSecond}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                      <div className="flex gap-2">
                        {(['but', 'and', 'even though'] as const).map((c) => (
                          <button
                            key={c}
                            type="button"
                            disabled={Boolean(feedback?.ok)}
                            onClick={() => {
                              sound.playSwap();
                              setSwapConn(c);
                              setFeedback(null);
                            }}
                            className={`rounded-xl border-2 px-3.5 py-2 font-mono-tech text-xs font-bold uppercase transition ${
                              swapConn === c
                                ? 'border-indigo-600 bg-indigo-600 text-white shadow-[0_3px_0_#3730A3] dark:border-amber-400 dark:bg-amber-400 dark:text-slate-950 dark:shadow-[0_3px_0_#9A6E14]'
                                : 'btn-3d-neutral text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            {c}
                          </button>
                        ))}
                      </div>

                      {step.allowFlip && (
                        <button
                          type="button"
                          onClick={() => {
                            sound.playSwap();
                            setSwapFlipped((f) => !f);
                          }}
                          className="btn-3d-neutral inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold text-indigo-700 dark:text-indigo-300"
                        >
                          <ArrowLeftRight className="h-3.5 w-3.5" /> Flip Order
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* ── INTERACTIVE SLANT / HEAT DIAL CARD ── */}
              {step.type === 'dial' && (
                <div className="space-y-5">
                  <h2 className="font-editorial text-2xl leading-snug text-slate-900 sm:text-3xl dark:text-[#F5F2EB]">
                    {step.prompt}
                  </h2>

                  <div className="glass-panel rounded-3xl p-5">
                    <p className="font-editorial text-2xl leading-relaxed text-slate-900 dark:text-[#F5F2EB]">
                      {step.sentencePrefix}{' '}
                      <span
                        className={`inline-block rounded-xl border px-2.5 py-0.5 font-sans text-lg font-bold ${
                          step.options[dialIndex].slant === 'positive'
                            ? ACCENT_STYLES.emerald.badge
                            : step.options[dialIndex].slant === 'negative'
                              ? ACCENT_STYLES.crimson.badge
                              : ACCENT_STYLES.cyan.badge
                        }`}
                      >
                        {step.options[dialIndex].word}
                      </span>{' '}
                      {step.sentenceSuffix}
                    </p>
                  </div>

                  <div className="space-y-2.5">
                    {step.options.map((opt, idx) => {
                      const active = dialIndex === idx;
                      return (
                        <button
                          key={opt.word}
                          type="button"
                          disabled={Boolean(feedback?.ok)}
                          onClick={() => {
                            sound.playSwap();
                            setDialIndex(idx);
                            setFeedback(null);
                          }}
                          className={`flex w-full items-center justify-between gap-3 rounded-2xl border-2 p-4 text-left transition ${
                            active
                              ? 'border-indigo-500 bg-indigo-50 text-indigo-950 shadow-[0_3px_0_rgba(79,70,229,0.25)] dark:border-amber-400 dark:bg-amber-400/12 dark:text-white'
                              : 'border-[#E6E0D5] bg-white text-slate-700 shadow-[0_3px_0_#E6E0D5] hover:border-[#CFC6B5] dark:border-slate-800 dark:bg-[#171A24] dark:text-slate-300 dark:shadow-[0_3px_0_#0D0F16]'
                          }`}
                        >
                          <span className="text-sm font-semibold">{opt.word}</span>
                          <span className="shrink-0 font-mono-tech text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
                            {opt.tag}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* ── MULTIPLE CHOICE SCENARIO CARD ── */}
              {step.type === 'choice' && (
                <div className="space-y-4">
                  {step.incomingQuote && (
                    <div className="rounded-2xl border border-rose-200 bg-rose-50/80 p-4 dark:border-rose-500/35 dark:bg-rose-950/25">
                      <p className="font-mono-tech text-[10px] font-bold uppercase tracking-wider text-rose-700 dark:text-rose-300">
                        INCOMING STATEMENT
                      </p>
                      <p className="mt-1 font-editorial text-2xl text-slate-900 dark:text-[#F5F2EB]">
                        {step.incomingQuote}
                      </p>
                    </div>
                  )}

                  <div className="flex items-center gap-3">
                    {step.patternId && (
                      <PatternGlyph patternId={step.patternId} size={36} className="shrink-0" />
                    )}
                    <h2 className="font-editorial text-2xl leading-snug text-slate-900 sm:text-3xl dark:text-[#F5F2EB]">
                      {step.prompt}
                    </h2>
                  </div>

                  <div className="space-y-2.5">
                    {step.options.map((opt) => {
                      const selected = selectedChoiceId === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          disabled={Boolean(feedback?.ok)}
                          onClick={() => {
                            sound.playClick();
                            setSelectedChoiceId(opt.id);
                            setFeedback(null);
                          }}
                          className={`w-full rounded-2xl border-2 p-4 text-left text-sm font-medium leading-relaxed transition ${
                            selected
                              ? 'border-indigo-500 bg-indigo-50 text-indigo-950 shadow-[0_3px_0_rgba(79,70,229,0.28)] dark:border-amber-400 dark:bg-amber-400/12 dark:text-white'
                              : 'border-[#E6E0D5] bg-white text-slate-800 shadow-[0_3px_0_#E6E0D5] hover:border-[#CFC6B5] dark:border-slate-800 dark:bg-[#171A24] dark:text-slate-200 dark:shadow-[0_3px_0_#0D0F16]'
                          }`}
                        >
                          {opt.text}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* ── DUOLINGO WORD-BANK SENTENCE BUILDER ── */}
              {step.type === 'build' && (
                <div className="space-y-4">
                  <div className="rounded-2xl border border-rose-200 bg-rose-50/80 p-4 dark:border-rose-500/35 dark:bg-rose-950/25">
                    <p className="font-mono-tech text-[10px] font-bold uppercase text-rose-700 dark:text-rose-300">
                      INCOMING CLAIM
                    </p>
                    <p className="mt-1 font-editorial text-2xl text-slate-900 dark:text-[#F5F2EB]">
                      {step.incomingQuote}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    {step.patternId && (
                      <PatternGlyph patternId={step.patternId} size={34} className="shrink-0" />
                    )}
                    <h2 className="text-base font-bold text-slate-800 dark:text-slate-100">
                      {step.prompt}
                    </h2>
                  </div>

                  {/* Answer Tray */}
                  <div className="glass-panel min-h-[88px] rounded-2xl border-dashed border-[#D2C9B8] p-3.5 dark:border-slate-700">
                    {builtChips.length === 0 ? (
                      <p className="py-3 text-center font-mono-tech text-xs text-slate-400 dark:text-slate-500">
                        Tap phrase chips below in order to forge your response...
                      </p>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {builtChips.map((chip, idx) => (
                          <motion.button
                            key={`${chip}-${idx}`}
                            layout
                            type="button"
                            disabled={Boolean(feedback?.ok)}
                            onClick={() => {
                              sound.playClick();
                              setBuiltChips((prev) => prev.filter((_, i) => i !== idx));
                              setFeedback(null);
                            }}
                            className="rounded-xl border-2 border-indigo-500 bg-indigo-50 px-3 py-2 text-sm font-semibold text-indigo-950 shadow-[0_2px_0_rgba(79,70,229,0.25)] dark:border-amber-400/70 dark:bg-amber-400/15 dark:text-white"
                          >
                            {chip}
                          </motion.button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Word Bank Chips */}
                  <div className="flex flex-wrap gap-2">
                    {buildPool.map((chip) => {
                      const used = builtChips.includes(chip);
                      return (
                        <button
                          key={chip}
                          type="button"
                          disabled={used || Boolean(feedback?.ok)}
                          onClick={() => {
                            sound.playSwap();
                            setBuiltChips((prev) => [...prev, chip]);
                            setFeedback(null);
                          }}
                          className={`rounded-xl border-2 px-3.5 py-2.5 text-sm font-medium transition ${
                            used
                              ? 'border-[#ECE6DB] bg-[#F3EFE7] text-slate-300 dark:border-slate-800/50 dark:bg-slate-900/30 dark:text-slate-600'
                              : 'btn-3d-neutral text-slate-800 dark:text-slate-100'
                          }`}
                        >
                          {chip}
                        </button>
                      );
                    })}
                    {builtChips.length > 0 && !feedback?.ok && (
                      <button
                        type="button"
                        onClick={() => {
                          sound.playClick();
                          setBuiltChips([]);
                          setFeedback(null);
                        }}
                        className="inline-flex items-center gap-1 rounded-xl border border-[#DFD8CA] px-3 py-2 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:border-slate-700 dark:text-slate-400 dark:hover:text-white"
                      >
                        <RotateCcw className="h-3.5 w-3.5" /> Clear
                      </button>
                    )}
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom Sticky Action Bar OR Slide-Up Feedback Sheet */}
      <div className="pb-safe fixed inset-x-0 bottom-0 z-50 border-t border-[#E6E0D5] bg-white/95 backdrop-blur-xl dark:border-slate-800/90 dark:bg-[#131620]/95">
        <AnimatePresence mode="wait">
          {feedback ? (
            <motion.div
              key="feedback"
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
              className={`mx-auto max-w-2xl px-4 py-4 ${
                feedback.ok
                  ? 'bg-emerald-50/90 dark:bg-emerald-950/45'
                  : 'bg-rose-50/90 dark:bg-rose-950/45'
              }`}
            >
              <div className="mb-3 flex items-start gap-3">
                {feedback.ok ? (
                  <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <XCircle className="mt-0.5 h-6 w-6 shrink-0 text-rose-600 dark:text-rose-400" />
                )}
                <div>
                  <p
                    className={`font-mono-tech text-xs font-extrabold uppercase tracking-wider ${
                      feedback.ok
                        ? 'text-emerald-700 dark:text-emerald-300'
                        : 'text-rose-700 dark:text-rose-300'
                    }`}
                  >
                    {feedback.ok ? 'DIRECT HIT · +15 XP' : 'NOT QUITE — ADJUST FRAME'}
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-slate-800 dark:text-slate-100">
                    {feedback.text}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={feedback.ok ? advance : () => setFeedback(null)}
                className={`w-full rounded-2xl py-3.5 text-sm font-extrabold uppercase tracking-wider ${
                  feedback.ok ? 'btn-3d-emerald' : 'btn-3d-rose'
                }`}
              >
                {feedback.ok
                  ? stepIdx === stage.steps.length - 1
                    ? 'Claim Victory →'
                    : 'Continue →'
                  : 'Try Again'}
              </button>
            </motion.div>
          ) : (
            <div key="action" className="mx-auto max-w-2xl px-4 py-4">
              <button
                type="button"
                disabled={!canSubmit()}
                onClick={handleCheckStep}
                className="btn-3d-primary w-full rounded-2xl py-3.5 text-sm font-extrabold uppercase tracking-wider disabled:opacity-35"
              >
                {step?.type === 'concept' ? 'Got It · Continue →' : 'Check Answer'}
              </button>
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* Exit & Auto-Save Modal */}
      <AnimatePresence>
        {showExitConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              className="glass-panel-glow w-full max-w-sm rounded-3xl p-6 text-center space-y-4"
            >
              <Flame className="mx-auto h-9 w-9 text-amber-500 dark:text-amber-300" />
              <h3 className="font-editorial text-3xl text-slate-900 dark:text-[#F5F2EB]">
                Pause & Save Spot?
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Your exact spot (screen {stepIdx + 1} of {stage.steps.length}) will be saved automatically so you can jump right back in anytime.
              </p>
              <div className="flex flex-col gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setShowExitConfirm(false);
                  }}
                  className="btn-3d-primary w-full rounded-2xl py-3 text-xs font-extrabold uppercase tracking-wider"
                >
                  Keep Playing
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sound.playSwap();
                    onExitAndSave(stepIdx);
                  }}
                  className="btn-3d-neutral w-full rounded-2xl py-3 text-xs font-bold text-slate-600 dark:text-slate-300"
                >
                  Save & Exit to Path
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
