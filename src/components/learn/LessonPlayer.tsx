import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeftRight,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Heart,
  Lightbulb,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Trophy,
  X,
  XCircle,
  Zap,
} from 'lucide-react';
import type {
  BuildStep,
  ChoiceStep,
  ConceptStep,
  DialStep,
  DissectStep,
  GameStage,
  LessonStep,
  RepunctuateStep,
  SwapStep,
} from '../../types/game';
import { MOVE_MAP } from '../../data/moves';
import { ACCENT_STYLES, AtelierCard, Button3D, SectionPill } from '../ui/Primitives';
import { PatternGlyph } from '../ui/PatternGlyph';
import { sound } from '../../lib/sound';

export interface LessonCompletionResult {
  stageId: string;
  xpEarned: number;
  correctCount: number;
  answeredCount: number;
  heartsLeft: number;
  masteredMoveIds: string[];
  missedMoveIds: string[];
}

export interface LessonPlayerProps {
  stage: GameStage;
  initialStepIndex?: number;
  onExitAndSave: (stepIndex: number) => void;
  onCompleteStage: (result: LessonCompletionResult) => void;
}

const MAX_HEARTS = 5;

/** Safely renders lightweight **bold**, *italic*, and `code` tokens inside curriculum prose. */
function renderInlineText(text: string): React.ReactNode {
  const tokens = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g);
  return tokens.map((token, idx) => {
    if (token.startsWith('**') && token.endsWith('**') && token.length > 4) {
      return (
        <strong key={idx} className="font-extrabold text-[#141624] dark:text-[#F5F2EB]">
          {token.slice(2, -2)}
        </strong>
      );
    }
    if (token.startsWith('*') && token.endsWith('*') && token.length > 2) {
      return (
        <em key={idx} className="italic text-[#141624] dark:text-[#F5F2EB]">
          {token.slice(1, -1)}
        </em>
      );
    }
    if (token.startsWith('`') && token.endsWith('`') && token.length > 2) {
      return (
        <code
          key={idx}
          className="rounded-md bg-[#F1EDE5] px-1.5 py-0.5 font-mono-code text-[0.88em] font-semibold text-indigo-800 dark:bg-[#1E2230] dark:text-indigo-200"
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{token}</React.Fragment>;
  });
}

function deterministicShuffle(items: string[], seedStr: string): Array<{ id: string; text: string }> {
  const tagged = items.map((text, idx) => ({ id: `${idx}-${text}`, text }));
  let hash = 2166136261;
  for (let i = 0; i < seedStr.length; i += 1) {
    hash ^= seedStr.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const arr = [...tagged];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    hash = Math.imul(hash ^ (hash >>> 15), 2246822507);
    const j = Math.abs(hash) % (i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

function getStepPatternId(step: LessonStep, stage: GameStage): string | undefined {
  if ('patternId' in step && step.patternId) return step.patternId;
  return stage.patternIds[0];
}

export const LessonPlayer: React.FC<LessonPlayerProps> = ({
  stage,
  initialStepIndex = 0,
  onExitAndSave,
  onCompleteStage,
}) => {
  const safeInitialIdx = Math.min(
    Math.max(0, initialStepIndex),
    Math.max(0, stage.steps.length - 1)
  );

  const [stepIdx, setStepIdx] = useState<number>(safeInitialIdx);
  const [hearts, setHearts] = useState<number>(MAX_HEARTS);
  const [streak, setStreak] = useState<number>(0);
  const [showExitModal, setShowExitModal] = useState<boolean>(false);
  const [showVictory, setShowVictory] = useState<boolean>(false);
  const [shakeTrigger, setShakeTrigger] = useState<number>(0);

  // Per-stage scoring & SRS tracking
  const [correctCount, setCorrectCount] = useState<number>(0);
  const [answeredCount, setAnsweredCount] = useState<number>(0);
  const [attemptedSteps, setAttemptedSteps] = useState<Record<number, boolean>>({});
  const [missedMoves, setMissedMoves] = useState<Set<string>>(() => new Set());
  const [masteredMoves, setMasteredMoves] = useState<Set<string>>(() => new Set());

  // Per-step interactive state
  const [showDeepDive, setShowDeepDive] = useState<boolean>(true);
  const [swapConnective, setSwapConnective] = useState<'but' | 'and' | 'even though'>('but');
  const [swapFlipped, setSwapFlipped] = useState<boolean>(false);
  const [dialIndex, setDialIndex] = useState<number>(0);
  const [selectedChoiceId, setSelectedChoiceId] = useState<string | null>(null);
  const [selectedChipIds, setSelectedChipIds] = useState<string[]>([]);
  const [selectedHotspotId, setSelectedHotspotId] = useState<'partA' | 'connector' | 'partB' | null>(null);
  const [selectedRepunctId, setSelectedRepunctId] = useState<string | null>(null);

  // Feedback drawer state
  const [feedback, setFeedback] = useState<{
    isCorrect: boolean;
    title: string;
    message: string;
  } | null>(null);

  const totalSteps = stage.steps.length;
  const currentStep = stage.steps[stepIdx];

  // Deterministic word bank for build steps
  const buildChips = useMemo(() => {
    if (!currentStep || currentStep.type !== 'build') return [];
    const combined = [...currentStep.correctSequence, ...currentStep.distractorChips];
    return deterministicShuffle(combined, `${stage.id}-${stepIdx}-${currentStep.prompt}`);
  }, [currentStep, stage.id, stepIdx]);

  const resetStepLocalState = () => {
    setFeedback(null);
    setShowDeepDive(true);
    setSwapConnective('but');
    setSwapFlipped(false);
    setDialIndex(0);
    setSelectedChoiceId(null);
    setSelectedChipIds([]);
    setSelectedHotspotId(null);
    setSelectedRepunctId(null);
  };

  const advanceToNext = () => {
    if (stepIdx + 1 >= totalSteps) {
      sound.playLevelUp();
      setShowVictory(true);
      return;
    }
    setStepIdx((prev) => prev + 1);
    resetStepLocalState();
  };

  const recordEvaluation = (isCorrect: boolean) => {
    const moveId = getStepPatternId(currentStep, stage);
    const firstAttempt = !attemptedSteps[stepIdx];

    if (firstAttempt) {
      setAttemptedSteps((prev) => ({ ...prev, [stepIdx]: true }));
      setAnsweredCount((c) => c + 1);
      if (isCorrect) {
        setCorrectCount((c) => c + 1);
        if (moveId) {
          setMasteredMoves((prev) => {
            const next = new Set(prev);
            next.add(moveId);
            return next;
          });
        }
      } else if (moveId) {
        setMissedMoves((prev) => {
          const next = new Set(prev);
          next.add(moveId);
          return next;
        });
      }
    }

    if (isCorrect) {
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      if (nextStreak >= 2) {
        sound.playCombo(nextStreak);
      } else {
        sound.playSuccess();
      }
    } else {
      setStreak(0);
      setHearts((h) => Math.max(0, h - 1));
      setShakeTrigger((n) => n + 1);
      sound.playError();
    }
  };

  const handleCheckAnswer = () => {
    if (!currentStep || feedback) return;

    switch (currentStep.type) {
      case 'swap': {
        const isCorrect = swapConnective === currentStep.targetConnective;
        recordEvaluation(isCorrect);
        setFeedback({
          isCorrect,
          title: isCorrect ? 'Spotlight Locked In' : 'Feel Where the Weight Lands',
          message: currentStep.explanations[swapConnective],
        });
        break;
      }

      case 'dial': {
        const opt = currentStep.options[dialIndex];
        const isCorrect = dialIndex === currentStep.targetIndex;
        recordEvaluation(isCorrect);
        setFeedback({
          isCorrect,
          title: isCorrect ? 'Clean Temperature Shift' : `Currently “${opt?.tag ?? 'Off-Target'}”`,
          message:
            opt?.note ??
            'Spin the word dial to the option that keeps the facts honest while opening constructive action.',
        });
        break;
      }

      case 'choice': {
        const chosen = currentStep.options.find((o) => o.id === selectedChoiceId);
        if (!chosen) return;
        recordEvaluation(chosen.correct);
        setFeedback({
          isCorrect: chosen.correct,
          title: chosen.correct ? 'Sharp Frame Shift' : 'Not Quite That Angle',
          message: chosen.feedback,
        });
        break;
      }

      case 'build': {
        const assembled = selectedChipIds
          .map((id) => buildChips.find((c) => c.id === id)?.text ?? '')
          .filter(Boolean);
        const isCorrect =
          assembled.length === currentStep.correctSequence.length &&
          assembled.every((t, i) => t === currentStep.correctSequence[i]);
        recordEvaluation(isCorrect);
        setFeedback({
          isCorrect,
          title: isCorrect ? 'Comeback Forged' : 'Check the Sequence',
          message: isCorrect
            ? currentStep.successNote
            : `Target phrasing: “${currentStep.correctSequence.join(' ')}”`,
        });
        break;
      }

      case 'dissect': {
        const spot = currentStep.hotspots.find((h) => h.id === selectedHotspotId);
        if (!spot) return;
        recordEvaluation(spot.correct);
        setFeedback({
          isCorrect: spot.correct,
          title: spot.correct ? 'Equation Exposed' : 'Inspect Another Block',
          message: spot.feedback,
        });
        break;
      }

      case 'repunctuate': {
        const chosen = currentStep.options.find((o) => o.id === selectedRepunctId);
        if (!chosen) return;
        recordEvaluation(chosen.correct);
        setFeedback({
          isCorrect: chosen.correct,
          title: chosen.correct ? 'Blame Loop Broken' : 'Still Inside the Tug-of-War',
          message: chosen.feedback,
        });
        break;
      }

      default:
        break;
    }
  };

  const canCheckCurrentStep = (): boolean => {
    if (!currentStep) return false;
    switch (currentStep.type) {
      case 'concept':
        return true;
      case 'swap':
        return true;
      case 'dial':
        return true;
      case 'choice':
        return selectedChoiceId !== null;
      case 'build':
        return selectedChipIds.length > 0;
      case 'dissect':
        return selectedHotspotId !== null;
      case 'repunctuate':
        return selectedRepunctId !== null;
    }
  };

  const handleExitPress = () => {
    sound.playClick();
    if (showVictory || stepIdx === 0) {
      onExitAndSave(0);
      return;
    }
    setShowExitModal(true);
  };

  const handleFinishVictory = () => {
    sound.playClick();
    const allStageMoves = new Set<string>([...stage.patternIds, ...Array.from(masteredMoves)]);
    // Any move missed on first try is reported in missedMoveIds for SRS reviewQueue
    const missedArr = Array.from(missedMoves);
    const masteredArr = Array.from(allStageMoves).filter((id) => !missedMoves.has(id));
    const bonusXp = hearts === MAX_HEARTS && answeredCount > 0 ? 15 : 0;

    onCompleteStage({
      stageId: stage.id,
      xpEarned: stage.xpReward + bonusXp,
      correctCount,
      answeredCount,
      heartsLeft: hearts,
      masteredMoveIds: masteredArr.length > 0 ? masteredArr : stage.patternIds,
      missedMoveIds: missedArr,
    });
  };

  const accuracyPct =
    answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 100;
  const progressPct = showVictory
    ? 100
    : Math.round(((stepIdx + (feedback?.isCorrect ? 1 : 0)) / Math.max(1, totalSteps)) * 100);

  // ─── Victory Screen ────────────────────────────────────────────────────────
  if (showVictory) {
    const bonusXp = hearts === MAX_HEARTS && answeredCount > 0 ? 15 : 0;
    const totalEarned = stage.xpReward + bonusXp;
    const stageMoves = stage.patternIds
      .map((id) => MOVE_MAP[id])
      .filter((m): m is NonNullable<typeof m> => Boolean(m));

    return (
      <div className="fixed inset-0 z-50 flex flex-col overflow-y-auto atelier-canvas text-[#141624] dark:text-[#F5F2EB]">
        <div className="mx-auto my-auto flex w-full max-w-lg flex-col items-center px-5 py-8 text-center pt-safe pb-safe">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 360, damping: 24 }}
            className="mb-5 flex h-24 w-24 items-center justify-center rounded-3xl bg-gradient-to-br from-amber-400 via-amber-500 to-indigo-600 text-white shadow-xl"
          >
            <Trophy className="h-12 w-12" />
          </motion.div>

          <SectionPill color="gold" className="mb-2">
            <Sparkles className="h-3 w-3" />
            Stage Cleared
          </SectionPill>

          <h1 className="font-editorial text-4xl leading-tight text-[#141624] dark:text-[#F5F2EB]">
            {stage.title}
          </h1>
          <p className="mt-2 max-w-sm text-sm text-[#52576E] dark:text-[#A4AAC0]">
            Clean execution. Every rep sharpens how fast you reframe under real pressure.
          </p>

          {/* 3-Stat Victory Strip */}
          <div className="mt-6 grid w-full grid-cols-3 gap-2.5">
            <AtelierCard padding="sm" className="text-center">
              <div className="font-mono-code text-[10px] font-bold uppercase tracking-wider text-[#52576E] dark:text-[#A4AAC0]">
                XP Earned
              </div>
              <div className="mt-1 font-mono-code text-xl font-extrabold text-amber-600 dark:text-amber-300">
                +{totalEarned}
              </div>
              {bonusXp > 0 && (
                <div className="mt-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                  +{bonusXp} Flawless
                </div>
              )}
            </AtelierCard>

            <AtelierCard padding="sm" className="text-center">
              <div className="font-mono-code text-[10px] font-bold uppercase tracking-wider text-[#52576E] dark:text-[#A4AAC0]">
                Accuracy
              </div>
              <div className="mt-1 font-mono-code text-xl font-extrabold text-emerald-700 dark:text-emerald-300">
                {accuracyPct}%
              </div>
              <div className="mt-0.5 text-[10px] font-medium text-[#52576E] dark:text-[#A4AAC0]">
                {correctCount}/{Math.max(1, answeredCount)} hits
              </div>
            </AtelierCard>

            <AtelierCard padding="sm" className="text-center">
              <div className="font-mono-code text-[10px] font-bold uppercase tracking-wider text-[#52576E] dark:text-[#A4AAC0]">
                Focus Left
              </div>
              <div className="mt-1 flex items-center justify-center gap-1 font-mono-code text-xl font-extrabold text-rose-600 dark:text-rose-400">
                <Heart className="h-4 w-4 fill-current" />
                {hearts}/{MAX_HEARTS}
              </div>
              <div className="mt-0.5 text-[10px] font-medium text-[#52576E] dark:text-[#A4AAC0]">
                Composure
              </div>
            </AtelierCard>
          </div>

          {/* Leveled-Up Move Badges */}
          {stageMoves.length > 0 && (
            <AtelierCard padding="md" className="mt-4 w-full text-left">
              <div className="mb-2.5 flex items-center justify-between">
                <span className="font-mono-code text-[10px] font-bold uppercase tracking-[0.14em] text-[#52576E] dark:text-[#A4AAC0]">
                  Moves Trained
                </span>
                {missedMoves.size > 0 && (
                  <span className="text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                    {missedMoves.size} queued for Daily Review
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {stageMoves.map((move) => {
                  const accent = ACCENT_STYLES[move.color];
                  const wasMissed = missedMoves.has(move.id);
                  return (
                    <div
                      key={move.id}
                      className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-bold ${accent.badge}`}
                    >
                      <PatternGlyph patternId={move.id} size={15} />
                      <span>{move.name}</span>
                      <span className="font-mono-code text-[10px] opacity-80">
                        {wasMissed ? 'Review' : '+1 Mastery'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </AtelierCard>
          )}

          <div className="mt-7 w-full">
            <Button3D variant="emerald" size="lg" fullWidth onClick={handleFinishVictory}>
              <span>Claim Reward & Continue</span>
              <ArrowRight className="h-4 w-4" />
            </Button3D>
          </div>
        </div>
      </div>
    );
  }

  // ─── Step Renderers ────────────────────────────────────────────────────────

  const renderConceptStep = (step: ConceptStep) => {
    const linkedMove = step.patternId ? MOVE_MAP[step.patternId] : undefined;
    const accent = linkedMove ? ACCENT_STYLES[linkedMove.color] : ACCENT_STYLES.indigo;

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <SectionPill color={linkedMove?.color ?? 'indigo'}>{step.badge}</SectionPill>
          {linkedMove && (
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${accent.badge}`}
            >
              <PatternGlyph patternId={linkedMove.id} size={13} />
              {linkedMove.name}
            </span>
          )}
        </div>

        <AtelierCard variant="hero" padding="lg" className="space-y-4">
          <div className="flex items-start gap-3">
            {step.patternId && (
              <span
                className={`mt-1 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border ${accent.badge}`}
              >
                <PatternGlyph patternId={step.patternId} size={22} />
              </span>
            )}
            <h2 className="font-editorial text-[1.9rem] leading-[1.12] text-[#141624] sm:text-4xl dark:text-[#F5F2EB]">
              {step.title}
            </h2>
          </div>

          <p className="text-[15px] leading-[1.6] text-[#141624]/90 dark:text-[#F5F2EB]/90">
            {renderInlineText(step.body)}
          </p>

          {/* WHY IT WORKS */}
          <div className="rounded-2xl border border-indigo-200/80 bg-indigo-50/60 dark:border-indigo-400/25 dark:bg-indigo-500/10">
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                setShowDeepDive((v) => !v);
              }}
              className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left"
            >
              <span className="flex items-center gap-2 font-mono-code text-[11px] font-bold uppercase tracking-[0.14em] text-indigo-800 dark:text-indigo-200">
                <Lightbulb className="h-3.5 w-3.5" />
                Why It Works
              </span>
              {showDeepDive ? (
                <ChevronUp className="h-4 w-4 text-indigo-700 dark:text-indigo-300" />
              ) : (
                <ChevronDown className="h-4 w-4 text-indigo-700 dark:text-indigo-300" />
              )}
            </button>
            {showDeepDive && (
              <div className="border-t border-indigo-200/60 px-4 pb-3.5 pt-2.5 text-[13.5px] leading-relaxed text-[#52576E] dark:border-indigo-400/20 dark:text-[#A4AAC0]">
                {renderInlineText(step.deepDive)}
              </div>
            )}
          </div>

          {/* KEY ARCHITECTURE Bullets */}
          {step.keyPoints && step.keyPoints.length > 0 && (
            <div className="rounded-2xl border border-[#E5DFD3] bg-[#F8F6F1] p-4 dark:border-[#282D3E] dark:bg-[#1E2230]">
              <div className="mb-2.5 font-mono-code text-[10px] font-bold uppercase tracking-[0.14em] text-[#52576E] dark:text-[#A4AAC0]">
                Key Architecture
              </div>
              <ul className="space-y-2">
                {step.keyPoints.map((pt, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-[13.5px] leading-relaxed text-[#141624] dark:text-[#F5F2EB]">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-600 dark:bg-amber-400" />
                    <span>{renderInlineText(pt)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Before / After Comparison Cards */}
          {step.compare && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-rose-200/90 bg-rose-50/70 p-3.5 dark:border-rose-500/30 dark:bg-rose-500/10">
                <div className="mb-1 font-mono-code text-[10px] font-bold uppercase tracking-wider text-rose-700 dark:text-rose-300">
                  {step.compare.beforeLabel}
                </div>
                <p className="text-[13.5px] font-semibold leading-relaxed text-[#141624] dark:text-[#F5F2EB]">
                  “{step.compare.beforeText}”
                </p>
              </div>
              <div className="rounded-2xl border border-emerald-200/90 bg-emerald-50/75 p-3.5 dark:border-emerald-500/30 dark:bg-emerald-500/10">
                <div className="mb-1 font-mono-code text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                  {step.compare.afterLabel}
                </div>
                <p className="text-[13.5px] font-semibold leading-relaxed text-[#141624] dark:text-[#F5F2EB]">
                  “{step.compare.afterText}”
                </p>
              </div>
            </div>
          )}
        </AtelierCard>
      </div>
    );
  };

  const renderSwapStep = (step: SwapStep) => {
    const first = swapFlipped ? step.clauseSecond : step.clauseFirst;
    const second = swapFlipped ? step.clauseFirst : step.clauseSecond;
    const connectives: Array<'but' | 'and' | 'even though'> = ['but', 'and', 'even though'];

    const isEvenThough = swapConnective === 'even though';
    const isBut = swapConnective === 'but';

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <SectionPill color="gold">{step.badge}</SectionPill>
          {step.allowFlip && (
            <button
              type="button"
              disabled={Boolean(feedback)}
              onClick={() => {
                sound.playSwap();
                setSwapFlipped((f) => !f);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#D5CCB9] bg-white px-3 py-1.5 text-xs font-bold text-[#141624] shadow-xs transition hover:border-indigo-400 disabled:opacity-50 dark:border-[#373D54] dark:bg-[#171A24] dark:text-[#F5F2EB]"
            >
              <ArrowLeftRight className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-300" />
              Flip Order
            </button>
          )}
        </div>

        <h2 className="font-editorial text-2xl leading-snug text-[#141624] sm:text-3xl dark:text-[#F5F2EB]">
          {step.prompt}
        </h2>

        {/* Interactive Foreground / Background Spotlight Preview */}
        <AtelierCard variant="hero" padding="lg" className="space-y-4">
          <div className="flex items-center justify-between text-[10px] font-mono-code font-bold uppercase tracking-wider">
            <span className="text-[#52576E] dark:text-[#A4AAC0]">Live Spotlight Preview</span>
            <span
              className={
                isEvenThough
                  ? 'text-emerald-700 dark:text-emerald-300'
                  : isBut
                  ? 'text-rose-700 dark:text-rose-300'
                  : 'text-indigo-700 dark:text-indigo-300'
              }
            >
              {isEvenThough
                ? 'Clause 1 → Background · Clause 2 → Foreground'
                : isBut
                ? 'Clauses Colliding in Tension'
                : 'Balanced Coexistence'}
            </span>
          </div>

          <div className="rounded-2xl border border-[#E5DFD3] bg-[#F8F6F1] p-4 text-[17px] leading-relaxed sm:text-lg dark:border-[#282D3E] dark:bg-[#1E2230]">
            {isEvenThough ? (
              <p className="space-x-1.5">
                <span className="inline-block rounded-lg bg-emerald-600 px-2.5 py-0.5 font-bold text-white dark:bg-emerald-500">
                  Even though
                </span>
                <span className="rounded-md bg-slate-200/75 px-1.5 py-0.5 text-[#52576E] dark:bg-slate-700/50 dark:text-[#A4AAC0]">
                  {first},
                </span>{' '}
                <span className="rounded-md bg-emerald-100/90 px-2 py-0.5 font-extrabold text-emerald-950 ring-1 ring-emerald-300 dark:bg-emerald-500/20 dark:text-emerald-100 dark:ring-emerald-400/40">
                  {second}.
                </span>
              </p>
            ) : (
              <p className="space-x-1.5">
                <span
                  className={`rounded-md px-1.5 py-0.5 ${
                    isBut
                      ? 'text-[#52576E] line-through decoration-rose-400/80 dark:text-[#A4AAC0]'
                      : 'font-semibold text-[#141624] dark:text-[#F5F2EB]'
                  }`}
                >
                  {first},
                </span>{' '}
                <span
                  className={`inline-block rounded-lg px-2.5 py-0.5 font-bold text-white ${
                    isBut ? 'bg-rose-600 dark:bg-rose-500' : 'bg-indigo-600 dark:bg-indigo-500'
                  }`}
                >
                  {swapConnective}
                </span>{' '}
                <span
                  className={`rounded-md px-2 py-0.5 font-extrabold ${
                    isBut
                      ? 'bg-rose-100/90 text-rose-950 ring-1 ring-rose-300 dark:bg-rose-500/20 dark:text-rose-100 dark:ring-rose-400/40'
                      : 'bg-indigo-100/85 text-indigo-950 ring-1 ring-indigo-300 dark:bg-indigo-500/20 dark:text-indigo-100 dark:ring-indigo-400/40'
                  }`}
                >
                  {second}.
                </span>
              </p>
            )}
          </div>

          {/* Tactile 3D Connective Pills */}
          <div className="grid grid-cols-3 gap-2.5">
            {connectives.map((conn) => {
              const active = swapConnective === conn;
              return (
                <Button3D
                  key={conn}
                  variant={active ? (conn === 'but' ? 'rose' : conn === 'and' ? 'primary' : 'emerald') : 'neutral'}
                  size="md"
                  silent
                  disabled={Boolean(feedback)}
                  onClick={() => {
                    sound.playSwap();
                    setSwapConnective(conn);
                  }}
                  className="capitalize"
                >
                  {conn}
                </Button3D>
              );
            })}
          </div>

          {/* Instant Live Explanation */}
          <div className="rounded-xl border border-[#E5DFD3] bg-white px-3.5 py-2.5 text-xs leading-relaxed text-[#52576E] dark:border-[#282D3E] dark:bg-[#171A24] dark:text-[#A4AAC0]">
            <strong className="font-bold text-[#141624] dark:text-[#F5F2EB]">
              Effect of “{swapConnective}”:{' '}
            </strong>
            {step.explanations[swapConnective]}
          </div>
        </AtelierCard>
      </div>
    );
  };

  const renderDialStep = (step: DialStep) => {
    const activeOpt = step.options[dialIndex] ?? step.options[0];
    const slantStyles = {
      negative: {
        highlight:
          'bg-rose-100 text-rose-900 border-rose-300 dark:bg-rose-500/25 dark:text-rose-100 dark:border-rose-400/40',
        dot: 'bg-rose-500',
        label: 'Heated / Negative',
      },
      neutral: {
        highlight:
          'bg-amber-100 text-amber-950 border-amber-300 dark:bg-amber-400/20 dark:text-amber-100 dark:border-amber-400/40',
        dot: 'bg-amber-500',
        label: 'Balanced / Neutral',
      },
      positive: {
        highlight:
          'bg-emerald-100 text-emerald-950 border-emerald-300 dark:bg-emerald-500/25 dark:text-emerald-100 dark:border-emerald-400/40',
        dot: 'bg-emerald-500',
        label: 'Empowering / Positive',
      },
    };

    const currentSlant = slantStyles[activeOpt.slant];

    return (
      <div className="space-y-4">
        <SectionPill color="gold">{step.badge}</SectionPill>
        <h2 className="font-editorial text-2xl leading-snug text-[#141624] sm:text-3xl dark:text-[#F5F2EB]">
          {step.prompt}
        </h2>

        {/* Live Inline Highlighted Sentence */}
        <AtelierCard variant="hero" padding="lg" className="space-y-3">
          <div className="flex items-center justify-between font-mono-code text-[10px] font-bold uppercase tracking-wider text-[#52576E] dark:text-[#A4AAC0]">
            <span>Live Sentence</span>
            <span className="inline-flex items-center gap-1.5">
              <span className={`h-2 w-2 rounded-full ${currentSlant.dot}`} />
              {currentSlant.label}
            </span>
          </div>

          <p className="text-lg font-medium leading-relaxed text-[#141624] sm:text-xl dark:text-[#F5F2EB]">
            {step.sentencePrefix}
            <motion.span
              key={activeOpt.word}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              className={`mx-1 inline-block rounded-xl border px-2.5 py-0.5 font-extrabold ${currentSlant.highlight}`}
            >
              {activeOpt.word}
            </motion.span>
            {step.sentenceSuffix}
          </p>

          <p className="rounded-xl bg-[#F8F6F1] px-3.5 py-2.5 text-xs leading-relaxed text-[#52576E] dark:bg-[#1E2230] dark:text-[#A4AAC0]">
            {activeOpt.note}
          </p>
        </AtelierCard>

        {/* 3-Slant Tactile Dial Cards */}
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {step.options.map((opt, idx) => {
            const active = dialIndex === idx;
            const slantMeta = slantStyles[opt.slant];
            return (
              <button
                key={opt.word}
                type="button"
                disabled={Boolean(feedback)}
                onClick={() => {
                  sound.playSwap();
                  setDialIndex(idx);
                }}
                className={`rounded-2xl border-2 p-3.5 text-left transition-all active:translate-y-[2px] disabled:cursor-default ${
                  active
                    ? 'border-indigo-600 bg-white shadow-[0_4px_0_#312E81] dark:border-amber-400 dark:bg-[#171A24] dark:shadow-[0_4px_0_#854D0E]'
                    : 'border-[#E5DFD3] bg-white/85 hover:border-[#D5CCB9] dark:border-[#282D3E] dark:bg-[#171A24]/80 dark:hover:border-[#373D54]'
                }`}
              >
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-mono-code text-[10px] font-bold uppercase tracking-wider text-[#52576E] dark:text-[#A4AAC0]">
                    <span className={`h-2 w-2 rounded-full ${slantMeta.dot}`} />
                    {opt.tag}
                  </span>
                  {active && <Check className="h-3.5 w-3.5 text-indigo-600 dark:text-amber-400" />}
                </div>
                <div className="text-sm font-extrabold text-[#141624] dark:text-[#F5F2EB]">
                  “{opt.word}”
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  const renderChoiceStep = (step: ChoiceStep) => {
    const linkedMove = step.patternId ? MOVE_MAP[step.patternId] : undefined;

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <SectionPill color={linkedMove?.color ?? 'indigo'}>{step.badge}</SectionPill>
          {linkedMove && (
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${ACCENT_STYLES[linkedMove.color].badge}`}
            >
              <PatternGlyph patternId={linkedMove.id} size={13} />
              {linkedMove.name}
            </span>
          )}
        </div>

        {step.incomingQuote && (
          <div className="rounded-2xl border border-rose-200/90 bg-rose-50/70 p-4 dark:border-rose-500/30 dark:bg-rose-500/10">
            <div className="mb-1 font-mono-code text-[10px] font-bold uppercase tracking-wider text-rose-700 dark:text-rose-300">
              Incoming Statement
            </div>
            <p className="font-editorial text-[1.45rem] leading-snug text-[#141624] sm:text-2xl dark:text-[#F5F2EB]">
              “{step.incomingQuote}”
            </p>
          </div>
        )}

        <h2 className="text-base font-extrabold leading-snug text-[#141624] sm:text-lg dark:text-[#F5F2EB]">
          {renderInlineText(step.prompt)}
        </h2>

        <div className="space-y-2.5">
          {step.options.map((opt, idx) => {
            const isSelected = selectedChoiceId === opt.id;
            const letter = String.fromCharCode(65 + idx);
            let cardClass =
              'border-[#E5DFD3] bg-white hover:border-indigo-300 dark:border-[#282D3E] dark:bg-[#171A24] dark:hover:border-indigo-400/50';

            if (feedback && isSelected) {
              cardClass = opt.correct
                ? 'border-emerald-500 bg-emerald-50/85 dark:border-emerald-400 dark:bg-emerald-500/15'
                : 'border-rose-500 bg-rose-50/85 dark:border-rose-400 dark:bg-rose-500/15';
            } else if (isSelected) {
              cardClass =
                'border-indigo-600 bg-indigo-50/75 shadow-[0_3px_0_#312E81] dark:border-indigo-400 dark:bg-indigo-500/15 dark:shadow-[0_3px_0_#312E81]';
            }

            return (
              <button
                key={opt.id}
                type="button"
                disabled={Boolean(feedback)}
                onClick={() => {
                  sound.playClick();
                  setSelectedChoiceId(opt.id);
                }}
                className={`flex w-full items-start gap-3 rounded-2xl border-2 p-3.5 text-left transition-all active:translate-y-[2px] disabled:cursor-default ${cardClass}`}
              >
                <span
                  className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono-code text-xs font-extrabold ${
                    isSelected
                      ? 'bg-indigo-600 text-white dark:bg-indigo-500'
                      : 'bg-[#F1EDE5] text-[#52576E] dark:bg-[#1E2230] dark:text-[#A4AAC0]'
                  }`}
                >
                  {letter}
                </span>
                <div className="min-w-0 flex-1">
                  {feedback && opt.tag && (
                    <span className="mb-1 inline-block rounded-md bg-[#F1EDE5] px-2 py-0.5 font-mono-code text-[10px] font-bold uppercase tracking-wider text-[#52576E] dark:bg-[#1E2230] dark:text-[#A4AAC0]">
                      {opt.tag}
                    </span>
                  )}
                  <p className="text-[14.5px] font-semibold leading-snug text-[#141624] dark:text-[#F5F2EB]">
                    {opt.text}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  const renderBuildStep = (step: BuildStep) => {
    const linkedMove = step.patternId ? MOVE_MAP[step.patternId] : undefined;
    const selectedSet = new Set(selectedChipIds);

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <SectionPill color={linkedMove?.color ?? 'emerald'}>{step.badge}</SectionPill>
          {linkedMove && (
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${ACCENT_STYLES[linkedMove.color].badge}`}
            >
              <PatternGlyph patternId={linkedMove.id} size={13} />
              {linkedMove.name}
            </span>
          )}
        </div>

        <div className="rounded-2xl border border-rose-200/90 bg-rose-50/70 p-4 dark:border-rose-500/30 dark:bg-rose-500/10">
          <div className="mb-1 font-mono-code text-[10px] font-bold uppercase tracking-wider text-rose-700 dark:text-rose-300">
            Incoming Pushback
          </div>
          <p className="font-editorial text-[1.45rem] leading-snug text-[#141624] sm:text-2xl dark:text-[#F5F2EB]">
            “{step.incomingQuote}”
          </p>
        </div>

        <h2 className="text-base font-extrabold leading-snug text-[#141624] sm:text-lg dark:text-[#F5F2EB]">
          {renderInlineText(step.prompt)}
        </h2>

        {/* Forged Comeback Tray */}
        <AtelierCard padding="md" className="min-h-[104px] space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="font-mono-code text-[10px] font-bold uppercase tracking-wider text-[#52576E] dark:text-[#A4AAC0]">
              Your Comeback ({selectedChipIds.length}/{step.correctSequence.length} phrases)
            </span>
            {selectedChipIds.length > 0 && !feedback && (
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setSelectedChipIds([]);
                }}
                className="inline-flex items-center gap-1 text-xs font-bold text-rose-600 hover:underline dark:text-rose-400"
              >
                <RotateCcw className="h-3 w-3" />
                Clear
              </button>
            )}
          </div>

          {selectedChipIds.length === 0 ? (
            <p className="py-3 text-center text-xs font-medium text-[#52576E] dark:text-[#A4AAC0]">
              Tap phrase chips below in order to forge your comeback.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {selectedChipIds.map((chipId) => {
                const chip = buildChips.find((c) => c.id === chipId);
                if (!chip) return null;
                return (
                  <button
                    key={chip.id}
                    type="button"
                    disabled={Boolean(feedback)}
                    onClick={() => {
                      sound.playClick();
                      setSelectedChipIds((prev) => prev.filter((id) => id !== chip.id));
                    }}
                    className="rounded-xl border-2 border-indigo-500 bg-indigo-50 px-3 py-2 text-left text-xs font-bold text-indigo-900 shadow-xs transition active:translate-y-[2px] dark:border-indigo-400 dark:bg-indigo-500/20 dark:text-indigo-100"
                  >
                    {chip.text}
                  </button>
                );
              })}
            </div>
          )}
        </AtelierCard>

        {/* Word-Bank Chip Tray */}
        <div className="flex flex-wrap gap-2">
          {buildChips.map((chip) => {
            const used = selectedSet.has(chip.id);
            return (
              <button
                key={chip.id}
                type="button"
                disabled={used || Boolean(feedback)}
                onClick={() => {
                  sound.playSwap();
                  setSelectedChipIds((prev) => [...prev, chip.id]);
                }}
                className={`rounded-xl border-2 px-3.5 py-2 text-left text-xs font-bold transition-all active:translate-y-[2px] ${
                  used
                    ? 'border-dashed border-[#D5CCB9] bg-[#F1EDE5]/60 text-transparent select-none dark:border-[#282D3E] dark:bg-[#1E2230]/50'
                    : 'border-[#D5CCB9] bg-white text-[#141624] shadow-[0_3px_0_#D0C7B5] hover:border-indigo-400 dark:border-[#373D54] dark:bg-[#171A24] dark:text-[#F5F2EB] dark:shadow-[0_3px_0_#0B0D13] dark:hover:border-indigo-400'
                }`}
              >
                {chip.text}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  const renderDissectStep = (step: DissectStep) => {
    const linkedMove = step.patternId ? MOVE_MAP[step.patternId] : undefined;

    const blocks: Array<{
      id: 'partA' | 'connector' | 'partB';
      eyebrow: string;
      text: string;
    }> = [
      { id: 'partA', eyebrow: 'Part A · Trigger', text: step.partA },
      { id: 'connector', eyebrow: 'Connector · Glue', text: step.connector },
      { id: 'partB', eyebrow: 'Part B · Verdict', text: step.partB },
    ];

    const getBlockClass = (id: 'partA' | 'connector' | 'partB') => {
      const isSelected = selectedHotspotId === id;
      const hotspot = step.hotspots.find((h) => h.id === id);

      if (feedback && isSelected) {
        return hotspot?.correct
          ? 'border-emerald-400 bg-emerald-500/20 text-white ring-2 ring-emerald-400/50'
          : 'border-rose-400 bg-rose-500/20 text-white ring-2 ring-rose-400/50';
      }
      if (isSelected) {
        return 'border-amber-400 bg-amber-400/20 text-white shadow-[0_0_24px_rgba(251,191,36,0.28)] ring-2 ring-amber-400/60';
      }
      return 'border-slate-600/80 bg-slate-900/75 text-slate-100 hover:border-indigo-400 hover:bg-indigo-500/15';
    };

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <SectionPill color="violet">{step.badge}</SectionPill>
          {linkedMove && (
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${ACCENT_STYLES[linkedMove.color].badge}`}
            >
              <PatternGlyph patternId={linkedMove.id} size={13} />
              {linkedMove.name}
            </span>
          )}
        </div>

        <h2 className="text-base font-extrabold leading-snug text-[#141624] sm:text-lg dark:text-[#F5F2EB]">
          {renderInlineText(step.prompt)}
        </h2>

        {/* Interactive Blueprint Equation Dissector */}
        <div className="blueprint-grid relative overflow-hidden rounded-3xl border-2 border-slate-700/80 p-4 text-slate-100 shadow-xl sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-mono-code text-[10px] font-bold uppercase tracking-[0.14em] text-amber-300">
              <Zap className="h-3.5 w-3.5" />
              Tap a Glowing Hotspot Block
            </span>
            <span className="font-mono-code text-[10px] font-semibold text-slate-400">
              [A] ──(link)──▶ [B]
            </span>
          </div>

          <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
            {blocks.map((block, idx) => {
              const isSelected = selectedHotspotId === block.id;
              const isConnector = block.id === 'connector';

              return (
                <React.Fragment key={block.id}>
                  <button
                    type="button"
                    disabled={Boolean(feedback)}
                    onClick={() => {
                      sound.playSwap();
                      setSelectedHotspotId(block.id);
                    }}
                    className={`group relative rounded-2xl border-2 p-3.5 text-left transition-all active:scale-[0.98] disabled:cursor-default ${
                      isConnector ? 'sm:min-w-[138px] sm:text-center' : 'flex-1'
                    } ${getBlockClass(block.id)}`}
                  >
                    <div
                      className={`mb-1 flex items-center gap-1.5 font-mono-code text-[9.5px] font-bold uppercase tracking-widest ${
                        isConnector ? 'sm:justify-center' : 'justify-between'
                      } ${isSelected ? 'text-amber-300' : 'text-slate-400'}`}
                    >
                      <span>{block.eyebrow}</span>
                      {isSelected && <span className="h-2 w-2 rounded-full bg-amber-300" />}
                    </div>
                    <div
                      className={`leading-snug ${
                        isConnector
                          ? 'font-mono-code text-sm font-extrabold text-amber-200'
                          : 'text-[14px] font-bold text-white'
                      }`}
                    >
                      {block.text}
                    </div>
                  </button>

                  {idx < blocks.length - 1 && (
                    <div
                      aria-hidden="true"
                      className="flex items-center justify-center font-mono-code text-xs font-bold text-indigo-300/80"
                    >
                      <span className="hidden sm:inline">{idx === 0 ? '──' : '──▶'}</span>
                      <span className="sm:hidden">{idx === 0 ? '│' : '▼'}</span>
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>

          <div className="mt-4 flex items-center justify-between rounded-xl border border-slate-700/80 bg-slate-900/75 px-3.5 py-2 text-xs text-slate-300">
            <span>
              {selectedHotspotId
                ? `Selected: ${
                    blocks.find((b) => b.id === selectedHotspotId)?.eyebrow
                  }`
                : 'Select Part A, Connector, or Part B above to inspect it.'}
            </span>
          </div>
        </div>
      </div>
    );
  };

  const renderRepunctuateStep = (step: RepunctuateStep) => {
    return (
      <div className="space-y-4">
        <SectionPill color="rose">{step.badge}</SectionPill>
        <h2 className="text-base font-extrabold leading-snug text-[#141624] sm:text-lg dark:text-[#F5F2EB]">
          {renderInlineText(step.prompt)}
        </h2>

        {/* Interactive Circular Blame-Loop Diagram */}
        <AtelierCard variant="hero" padding="md" className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 font-mono-code text-[10px] font-bold uppercase tracking-[0.14em] text-rose-700 dark:text-rose-300">
              <RefreshCw className="h-3.5 w-3.5 animate-spin [animation-duration:9s]" />
              Circular Blame Loop
            </span>
            <span className="font-mono-code text-[10px] font-semibold text-[#52576E] dark:text-[#A4AAC0]">
              A ⇄ B Tug-of-War
            </span>
          </div>

          {/* 2-Node Animated Loop Track */}
          <div className="grid grid-cols-1 items-center gap-2.5 sm:grid-cols-[1fr_auto_1fr]">
            <div className="rounded-2xl border-2 border-indigo-200 bg-indigo-50/80 p-3 text-center dark:border-indigo-400/35 dark:bg-indigo-500/12">
              <div className="font-mono-code text-[10px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                Behavior A
              </div>
              <div className="mt-1 text-sm font-extrabold text-[#141624] dark:text-[#F5F2EB]">
                {step.cycleA}
              </div>
            </div>

            <div className="flex items-center justify-center gap-1 py-0.5 text-rose-600 dark:text-rose-400">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-rose-200 bg-rose-50 dark:border-rose-500/35 dark:bg-rose-500/15">
                <ArrowLeftRight className="h-4 w-4" />
              </span>
            </div>

            <div className="rounded-2xl border-2 border-rose-200 bg-rose-50/80 p-3 text-center dark:border-rose-400/35 dark:bg-rose-500/12">
              <div className="font-mono-code text-[10px] font-bold uppercase tracking-wider text-rose-700 dark:text-rose-300">
                Behavior B
              </div>
              <div className="mt-1 text-sm font-extrabold text-[#141624] dark:text-[#F5F2EB]">
                {step.cycleB}
              </div>
            </div>
          </div>

          {/* Side-by-side Speaker Quotes */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div className="rounded-xl border border-[#E5DFD3] bg-[#F8F6F1] p-3 dark:border-[#282D3E] dark:bg-[#1E2230]">
              <div className="mb-1 font-mono-code text-[10px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                Speaker A’s Story
              </div>
              <p className="text-xs font-semibold italic leading-relaxed text-[#141624] dark:text-[#F5F2EB]">
                “{step.speakerAQuote}”
              </p>
            </div>
            <div className="rounded-xl border border-[#E5DFD3] bg-[#F8F6F1] p-3 dark:border-[#282D3E] dark:bg-[#1E2230]">
              <div className="mb-1 font-mono-code text-[10px] font-bold uppercase tracking-wider text-rose-700 dark:text-rose-300">
                Speaker B’s Story
              </div>
              <p className="text-xs font-semibold italic leading-relaxed text-[#141624] dark:text-[#F5F2EB]">
                “{step.speakerBQuote}”
              </p>
            </div>
          </div>
        </AtelierCard>

        {/* Tactile Repunctuation Choice Cards */}
        <div className="space-y-2.5">
          {step.options.map((opt, idx) => {
            const isSelected = selectedRepunctId === opt.id;
            const letter = String.fromCharCode(65 + idx);
            let cardClass =
              'border-[#E5DFD3] bg-white hover:border-indigo-300 dark:border-[#282D3E] dark:bg-[#171A24] dark:hover:border-indigo-400/50';

            if (feedback && isSelected) {
              cardClass = opt.correct
                ? 'border-emerald-500 bg-emerald-50/85 dark:border-emerald-400 dark:bg-emerald-500/15'
                : 'border-rose-500 bg-rose-50/85 dark:border-rose-400 dark:bg-rose-500/15';
            } else if (isSelected) {
              cardClass =
                'border-indigo-600 bg-indigo-50/75 shadow-[0_3px_0_#312E81] dark:border-indigo-400 dark:bg-indigo-500/15';
            }

            return (
              <button
                key={opt.id}
                type="button"
                disabled={Boolean(feedback)}
                onClick={() => {
                  sound.playClick();
                  setSelectedRepunctId(opt.id);
                }}
                className={`flex w-full items-start gap-3 rounded-2xl border-2 p-3.5 text-left transition-all active:translate-y-[2px] disabled:cursor-default ${cardClass}`}
              >
                <span
                  className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono-code text-xs font-extrabold ${
                    isSelected
                      ? 'bg-indigo-600 text-white dark:bg-indigo-500'
                      : 'bg-[#F1EDE5] text-[#52576E] dark:bg-[#1E2230] dark:text-[#A4AAC0]'
                  }`}
                >
                  {letter}
                </span>
                <p className="text-[14px] font-semibold leading-snug text-[#141624] dark:text-[#F5F2EB]">
                  {opt.text}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col atelier-canvas text-[#141624] dark:text-[#F5F2EB]">
      {/* Top Distraction-Free Progress Header */}
      <header className="shrink-0 border-b border-[#E5DFD3] bg-[#F8F6F1]/95 px-4 pb-3 pt-3 backdrop-blur-md pt-safe dark:border-[#282D3E] dark:bg-[#0F1117]/95">
        <div className="mx-auto flex w-full max-w-2xl items-center gap-3">
          <button
            type="button"
            onClick={handleExitPress}
            aria-label="Exit and save progress"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#D5CCB9] bg-white text-[#52576E] shadow-[0_2px_0_#D0C7B5] transition active:translate-y-[2px] hover:text-[#141624] dark:border-[#30364B] dark:bg-[#171A24] dark:text-[#A4AAC0] dark:shadow-[0_2px_0_#0B0D13] dark:hover:text-[#F5F2EB]"
          >
            <X className="h-5 w-5" />
          </button>

          {/* Chunky Progress Bar */}
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex items-center justify-between text-[10px] font-mono-code font-bold text-[#52576E] dark:text-[#A4AAC0]">
              <span className="truncate pr-2">{stage.title}</span>
              <span className="shrink-0">
                {String(stepIdx + 1).padStart(2, '0')} / {String(totalSteps).padStart(2, '0')}
              </span>
            </div>
            <div className="h-3 w-full overflow-hidden rounded-full bg-[#E5DFD3] dark:bg-[#282D3E]">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-indigo-600 via-violet-500 to-emerald-500 dark:from-indigo-400 dark:via-violet-400 dark:to-emerald-400"
                initial={false}
                animate={{ width: `${Math.max(8, progressPct)}%` }}
                transition={{ type: 'spring', stiffness: 300, damping: 28 }}
              />
            </div>
          </div>

          {/* 5 Focus Hearts */}
          <div
            className="flex shrink-0 items-center gap-0.5 rounded-xl border border-[#E5DFD3] bg-white px-2.5 py-1.5 dark:border-[#282D3E] dark:bg-[#171A24]"
            aria-label={`${hearts} of ${MAX_HEARTS} focus hearts remaining`}
          >
            {Array.from({ length: MAX_HEARTS }).map((_, idx) => {
              const filled = idx < hearts;
              return (
                <Heart
                  key={idx}
                  className={`h-4 w-4 transition-all ${
                    filled
                      ? 'fill-rose-500 text-rose-500 dark:fill-rose-400 dark:text-rose-400'
                      : 'text-[#D5CCB9] dark:text-[#373D54]'
                  }`}
                />
              );
            })}
          </div>
        </div>
      </header>

      {/* Scrollable Body with my-auto (zero mobile top-clipping!) */}
      <main className="flex flex-1 flex-col overflow-y-auto px-4 py-5">
        <motion.div
          key={`${stage.id}-${stepIdx}-${shakeTrigger}`}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          className={`mx-auto my-auto w-full max-w-2xl ${
            shakeTrigger > 0 && feedback && !feedback.isCorrect ? 'animate-shake-soft' : ''
          }`}
        >
          {currentStep?.type === 'concept' && renderConceptStep(currentStep)}
          {currentStep?.type === 'swap' && renderSwapStep(currentStep)}
          {currentStep?.type === 'dial' && renderDialStep(currentStep)}
          {currentStep?.type === 'choice' && renderChoiceStep(currentStep)}
          {currentStep?.type === 'build' && renderBuildStep(currentStep)}
          {currentStep?.type === 'dissect' && renderDissectStep(currentStep)}
          {currentStep?.type === 'repunctuate' && renderRepunctuateStep(currentStep)}
        </motion.div>
      </main>

      {/* Bottom Action Footer OR Slide-Up Feedback Drawer */}
      <div className="shrink-0">
        <AnimatePresence mode="wait">
          {feedback ? (
            <motion.div
              key="feedback-drawer"
              initial={{ y: 48, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 48, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 380, damping: 28 }}
              className={`border-t-2 px-4 pt-4 pb-4 pb-safe ${
                feedback.isCorrect
                  ? 'border-emerald-300 bg-emerald-50/98 dark:border-emerald-500/45 dark:bg-[#10221C]'
                  : 'border-rose-300 bg-rose-50/98 dark:border-rose-500/45 dark:bg-[#241218]'
              }`}
            >
              <div className="mx-auto flex w-full max-w-2xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  {feedback.isCorrect ? (
                    <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <XCircle className="mt-0.5 h-6 w-6 shrink-0 text-rose-600 dark:text-rose-400" />
                  )}
                  <div className="min-w-0">
                    <div
                      className={`text-sm font-extrabold ${
                        feedback.isCorrect
                          ? 'text-emerald-900 dark:text-emerald-200'
                          : 'text-rose-900 dark:text-rose-200'
                      }`}
                    >
                      {feedback.title}
                    </div>
                    <p
                      className={`mt-0.5 text-xs leading-relaxed ${
                        feedback.isCorrect
                          ? 'text-emerald-800 dark:text-emerald-100/90'
                          : 'text-rose-800 dark:text-rose-100/90'
                      }`}
                    >
                      {feedback.message}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  {!feedback.isCorrect && (
                    <Button3D
                      variant="neutral"
                      size="md"
                      onClick={() => {
                        setFeedback(null);
                      }}
                    >
                      Try Again
                    </Button3D>
                  )}
                  <Button3D
                    variant={feedback.isCorrect ? 'emerald' : 'rose'}
                    size="md"
                    onClick={advanceToNext}
                    className="flex-1 sm:flex-none sm:min-w-[150px]"
                  >
                    <span>{stepIdx + 1 >= totalSteps ? 'Finish Stage' : 'Continue'}</span>
                    <ArrowRight className="h-4 w-4" />
                  </Button3D>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="action-footer"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="border-t border-[#E5DFD3] bg-[#F8F6F1]/95 px-4 pt-3 pb-3 backdrop-blur-md pb-safe dark:border-[#282D3E] dark:bg-[#0F1117]/95"
            >
              <div className="mx-auto flex w-full max-w-2xl items-center justify-between gap-3">
                {hearts === 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      sound.playSuccess();
                      setHearts(MAX_HEARTS);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-900 dark:border-amber-400/35 dark:bg-amber-400/15 dark:text-amber-200"
                  >
                    <Heart className="h-3.5 w-3.5 fill-current text-rose-500" />
                    Refill Focus
                  </button>
                )}

                {currentStep?.type === 'concept' ? (
                  <Button3D
                    variant="primary"
                    size="lg"
                    fullWidth
                    onClick={advanceToNext}
                  >
                    <span>{stepIdx + 1 >= totalSteps ? 'Complete Stage' : 'Got It — Continue'}</span>
                    <ArrowRight className="h-4 w-4" />
                  </Button3D>
                ) : (
                  <Button3D
                    variant="primary"
                    size="lg"
                    fullWidth
                    disabled={!canCheckCurrentStep()}
                    onClick={handleCheckAnswer}
                  >
                    <span>Check Answer</span>
                  </Button3D>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Pause & Save Checkpoint Modal */}
      <AnimatePresence>
        {showExitModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#141624]/60 p-4 backdrop-blur-sm dark:bg-black/70"
            role="dialog"
            aria-modal="true"
            aria-label="Pause and Save Progress"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              className="atelier-card w-full max-w-sm p-5 text-center"
            >
              <h3 className="font-editorial text-2xl text-[#141624] dark:text-[#F5F2EB]">
                Pause & save your spot?
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#52576E] dark:text-[#A4AAC0]">
                We’ll save your exact checkpoint at screen{' '}
                <span className="font-mono-code font-bold text-[#141624] dark:text-[#F5F2EB]">
                  {stepIdx + 1} of {totalSteps}
                </span>{' '}
                so you can pick right back up anytime.
              </p>

              <div className="mt-5 flex flex-col gap-2.5">
                <Button3D
                  variant="primary"
                  size="md"
                  fullWidth
                  onClick={() => setShowExitModal(false)}
                >
                  Keep Playing
                </Button3D>
                <Button3D
                  variant="neutral"
                  size="md"
                  fullWidth
                  onClick={() => onExitAndSave(stepIdx)}
                >
                  Save Checkpoint & Exit
                </Button3D>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
