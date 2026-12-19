import React, { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Compass,
  Copy,
  Flame,
  HelpCircle,
  Layers,
  Sparkles,
  Target,
} from 'lucide-react';
import { FRAME_MOVES, MOVE_MAP, QUADRANTS } from '../../data/moves';
import { FORGE_SCENARIOS } from '../../data/forgeData';
import { GAME_SECTIONS } from '../../data/courses';
import { sound } from '../../lib/sound';
import {
  ACCENT_STYLES,
  AtelierCard,
  Button3D,
  SectionPill,
} from '../ui/Primitives';
import { BeliefTransformDiagram, PatternGlyph } from '../ui/PatternGlyph';
import type { FrameMove, QuadrantMeta } from '../../types/game';

export interface StrategyAtlasViewProps {
  moveMastery: Record<string, number>;
  completedStages: string[];
  onPracticeInForge: (moveId: string, scenarioId?: string) => void;
  onJumpToSection: (sectionId: number) => void;
}

const MASTERY_CAP = 5;

function getMasteryLabel(score: number): string {
  if (score >= 5) return 'Sovereign';
  if (score >= 4) return 'Fluent';
  if (score >= 3) return 'Sharp';
  if (score >= 1) return 'Practicing';
  return 'Unexplored';
}

export const StrategyAtlasView: React.FC<StrategyAtlasViewProps> = ({
  moveMastery,
  completedStages,
  onPracticeInForge,
  onJumpToSection,
}) => {
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>(
    FORGE_SCENARIOS[0]?.id ?? 'price-objection'
  );
  const [selectedMoveId, setSelectedMoveId] = useState<string>(
    FRAME_MOVES[0]?.id ?? 'intention'
  );
  const [copiedReframe, setCopiedReframe] = useState(false);

  const inspectorRef = useRef<HTMLDivElement | null>(null);

  const selectedScenario = useMemo(
    () =>
      FORGE_SCENARIOS.find((s) => s.id === selectedScenarioId) ??
      FORGE_SCENARIOS[0],
    [selectedScenarioId]
  );

  const selectedMove: FrameMove = useMemo(
    () => MOVE_MAP[selectedMoveId] ?? FRAME_MOVES[0],
    [selectedMoveId]
  );

  const selectedQuadrant: QuadrantMeta = useMemo(
    () =>
      QUADRANTS.find((q) => q.id === selectedMove.quadrant) ?? QUADRANTS[0],
    [selectedMove]
  );

  const practicedCount = useMemo(
    () => FRAME_MOVES.filter((m) => (moveMastery[m.id] ?? 0) > 0).length,
    [moveMastery]
  );

  const sectionProgressByNumber = useMemo(() => {
    const completedSet = new Set(completedStages);
    const map: Record<number, { title: string; done: number; total: number }> =
      {};
    for (const sec of GAME_SECTIONS) {
      const done = sec.stages.filter((st) => completedSet.has(st.id)).length;
      map[sec.id] = { title: sec.title, done, total: sec.stages.length };
    }
    return map;
  }, [completedStages]);

  const handleSelectScenario = (scenarioId: string) => {
    if (scenarioId === selectedScenarioId) return;
    sound.playSwap();
    setSelectedScenarioId(scenarioId);
  };

  const handleSelectMove = (moveId: string, scrollOnMobile = false) => {
    sound.playClick();
    setSelectedMoveId(moveId);
    setCopiedReframe(false);
    if (
      scrollOnMobile &&
      typeof window !== 'undefined' &&
      window.innerWidth < 1024 &&
      inspectorRef.current
    ) {
      window.setTimeout(() => {
        inspectorRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      }, 60);
    }
  };

  const activeAccent = ACCENT_STYLES[selectedMove.color] ?? ACCENT_STYLES.indigo;
  const activeMastery = moveMastery[selectedMove.id] ?? 0;
  const masteryPct = Math.min(100, Math.round((activeMastery / MASTERY_CAP) * 100));
  const liveReframe =
    selectedScenario.patternReframes[selectedMove.id] ??
    selectedMove.exampleReframe;
  const activeSectionMeta = sectionProgressByNumber[selectedMove.section];

  const handleCopyReframe = async () => {
    try {
      await navigator.clipboard.writeText(liveReframe);
      sound.playSuccess();
      setCopiedReframe(true);
      window.setTimeout(() => setCopiedReframe(false), 1800);
    } catch {
      // Clipboard unavailable in restricted context
    }
  };

  const renderMoveTile = (
    move: FrameMove,
    quadrantAccent: (typeof ACCENT_STYLES)[keyof typeof ACCENT_STYLES],
    isMobile: boolean
  ) => {
    const isSelected = move.id === selectedMove.id;
    const moveAccent = ACCENT_STYLES[move.color] ?? quadrantAccent;
    const count = moveMastery[move.id] ?? 0;
    const pct = Math.min(100, Math.round((count / MASTERY_CAP) * 100));

    return (
      <button
        key={move.id}
        type="button"
        onClick={() => handleSelectMove(move.id, isMobile)}
        className={`group relative w-full rounded-xl border p-2.5 text-left transition-all duration-150 ${
          isSelected
            ? `${moveAccent.bg} ${moveAccent.border} ring-2 ${moveAccent.ring} shadow-sm`
            : 'border-[#E5DFD3] bg-[#FCFBF8] hover:border-[#CFC5B2] hover:bg-white dark:border-[#282D3E] dark:bg-[#141722] dark:hover:border-[#3E4661] dark:hover:bg-[#1B2030]'
        }`}
      >
        <div className="flex items-center gap-2.5">
          <span
            className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-colors ${
              isSelected
                ? `${moveAccent.pill} border-transparent shadow-xs`
                : `${moveAccent.badge}`
            }`}
          >
            <PatternGlyph patternId={move.id} size={17} />
          </span>

          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-1.5">
              <span className="truncate text-[13px] font-bold text-[#141624] dark:text-[#F5F2EB]">
                {move.name}
              </span>
              <span className="shrink-0 font-mono-code text-[10px] font-semibold text-[#52576E] dark:text-[#A4AAC0]">
                #{move.number}
              </span>
            </div>
            <p className="truncate text-[11px] text-[#52576E] dark:text-[#A4AAC0]">
              {move.subtitle}
            </p>
          </div>
        </div>

        {/* Mastery micro-progress bar */}
        <div className="mt-2 flex items-center gap-2">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#EAE4D8] dark:bg-[#24293B]">
            <div
              className={`h-full rounded-full transition-all duration-300 ${moveAccent.bgSolid}`}
              style={{ width: `${Math.max(pct, count > 0 ? 18 : 0)}%` }}
            />
          </div>
          <span className="shrink-0 font-mono-code text-[10px] font-semibold text-[#52576E] dark:text-[#A4AAC0]">
            {count}/{MASTERY_CAP}
          </span>
        </div>
      </button>
    );
  };

  return (
    <div className="mx-auto w-full max-w-6xl space-y-5 pb-10">
      {/* ─── Plain-English Intro Banner ─── */}
      <AtelierCard variant="hero" padding="lg" className="relative overflow-hidden">
        <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-indigo-500/8 blur-3xl dark:bg-amber-400/10" />
        <div className="relative z-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <SectionPill color="indigo">
                <Compass className="h-3.5 w-3.5" />
                Strategy Atlas
              </SectionPill>
              <SectionPill color="gold">
                {practicedCount} / {FRAME_MOVES.length} Moves Practiced
              </SectionPill>
            </div>
            <h1 className="font-editorial text-3xl leading-tight text-[#141624] sm:text-4xl dark:text-[#F5F2EB]">
              The 4-Quadrant Frame Compass
            </h1>
            <p className="text-sm leading-relaxed text-[#52576E] sm:text-[15px] dark:text-[#C5CADB]">
              Every argument or limiting belief connects two ideas:{' '}
              <span className="font-mono-code font-bold text-[#141624] dark:text-[#F5F2EB]">
                [A] → [B]
              </span>
              . Tap any of the 4 tactical angles below to see how all 14 Moves
              shift that exact link.
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2 text-xs font-semibold text-[#52576E] dark:text-[#A4AAC0]">
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5DFD3] bg-[#F8F6F1] px-3 py-1.5 dark:border-[#282D3E] dark:bg-[#1E2230]">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              {completedStages.length} Stages Cleared
            </span>
          </div>
        </div>

        {/* ─── Live Real-World Scenario Switcher ─── */}
        <div className="relative z-10 mt-5 border-t border-[#E5DFD3] pt-4 dark:border-[#282D3E]">
          <div className="mb-2.5 flex items-center justify-between gap-2">
            <span className="font-mono-code text-[11px] font-bold uppercase tracking-wider text-[#52576E] dark:text-[#A4AAC0]">
              Live Real-World Scenario
            </span>
            <span className="text-[11px] font-medium text-[#52576E] dark:text-[#A4AAC0]">
              Tap to test every move live
            </span>
          </div>
          <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
            {FORGE_SCENARIOS.map((scenario) => {
              const active = scenario.id === selectedScenario.id;
              return (
                <button
                  key={scenario.id}
                  type="button"
                  onClick={() => handleSelectScenario(scenario.id)}
                  className={`shrink-0 rounded-xl border px-3 py-2 text-left transition-all ${
                    active
                      ? 'border-indigo-500 bg-indigo-600 text-white shadow-[0_3px_0_#312E81] dark:border-indigo-400 dark:bg-indigo-500'
                      : 'border-[#E5DFD3] bg-white text-[#141624] hover:border-[#C9BFA9] dark:border-[#282D3E] dark:bg-[#171A24] dark:text-[#F5F2EB] dark:hover:border-[#3D4560]'
                  }`}
                >
                  <div
                    className={`text-[10px] font-bold uppercase tracking-wider ${
                      active
                        ? 'text-indigo-100'
                        : 'text-[#52576E] dark:text-[#A4AAC0]'
                    }`}
                  >
                    {scenario.category}
                  </div>
                  <div className="text-xs font-bold">{scenario.title}</div>
                </button>
              );
            })}
          </div>
        </div>
      </AtelierCard>

      {/* ─── Main 2-Column Desktop Workspace / Vertical Mobile Tree ─── */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* LEFT COLUMN: Central Claim Hub + 4-Quadrant Strategy Map (ZERO crossing lines!) */}
        <div className="min-w-0 space-y-4 lg:col-span-7">
          {/* Central Claim Hub */}
          <AtelierCard
            variant="default"
            padding="md"
            className="border-indigo-200/90 bg-gradient-to-b from-white to-[#FAF8F3] dark:border-indigo-500/35 dark:from-[#1B1F2E] dark:to-[#151824]"
          >
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-600 text-white dark:bg-indigo-500">
                  <Target className="h-3.5 w-3.5" />
                </span>
                <span className="font-mono-code text-[11px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                  Active Claim Under Examination
                </span>
              </div>
              <span className="rounded-full border border-[#E5DFD3] bg-[#F8F6F1] px-2.5 py-0.5 font-mono-code text-[10px] font-semibold text-[#52576E] dark:border-[#282D3E] dark:bg-[#1E2230] dark:text-[#A4AAC0]">
                {selectedScenario.beliefType === 'cause-effect'
                  ? 'Cause → Effect'
                  : 'Meaning Link (A = B)'}
              </span>
            </div>

            {/* Clean [A] —(connector)— [B] Claim Display */}
            <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-[1fr_auto_1fr]">
              <div className="rounded-xl border border-[#E5DFD3] bg-white px-3.5 py-2.5 dark:border-[#2B3145] dark:bg-[#121520]">
                <div className="mb-0.5 font-mono-code text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-300">
                  Idea [A]
                </div>
                <p className="text-[13px] font-semibold leading-snug text-[#141624] dark:text-[#F5F2EB]">
                  {selectedScenario.partA}
                </p>
              </div>

              <div className="flex justify-center">
                <span className="inline-flex items-center gap-1 rounded-full border border-amber-300/80 bg-amber-50 px-3 py-1 font-mono-code text-[11px] font-bold text-amber-800 dark:border-amber-400/35 dark:bg-amber-400/15 dark:text-amber-200">
                  <span>—</span>
                  <span>{selectedScenario.connector}</span>
                  <span>→</span>
                </span>
              </div>

              <div className="rounded-xl border border-[#E5DFD3] bg-white px-3.5 py-2.5 dark:border-[#2B3145] dark:bg-[#121520]">
                <div className="mb-0.5 font-mono-code text-[10px] font-bold uppercase tracking-wider text-rose-600 dark:text-rose-300">
                  Conclusion [B]
                </div>
                <p className="text-[13px] font-semibold leading-snug text-[#141624] dark:text-[#F5F2EB]">
                  {selectedScenario.partB}
                </p>
              </div>
            </div>
          </AtelierCard>

          {/* Clean Orthogonal Architectural Connector Spine (Desktop lg+) */}
          <div
            className="hidden lg:block"
            aria-hidden="true"
          >
            <svg
              viewBox="0 0 600 34"
              className="mx-auto h-8 w-full text-[#C9BFA9] dark:text-[#353C54]"
              fill="none"
            >
              {/* Center vertical trunk from Claim Hub */}
              <line
                x1="300"
                y1="0"
                x2="300"
                y2="16"
                stroke="currentColor"
                strokeWidth="2"
              />
              {/* Clean horizontal rail */}
              <line
                x1="150"
                y1="16"
                x2="450"
                y2="16"
                stroke="currentColor"
                strokeWidth="2"
              />
              {/* Left branch drop */}
              <line
                x1="150"
                y1="16"
                x2="150"
                y2="34"
                stroke="currentColor"
                strokeWidth="2"
              />
              {/* Right branch drop */}
              <line
                x1="450"
                y1="16"
                x2="450"
                y2="34"
                stroke="currentColor"
                strokeWidth="2"
              />
              <circle cx="300" cy="16" r="4" fill="#4F46E5" />
              <circle cx="150" cy="16" r="3.5" fill="currentColor" />
              <circle cx="450" cy="16" r="3.5" fill="currentColor" />
            </svg>
          </div>

          {/* ─── DESKTOP (lg+): Spacious 2×2 Quadrant Compass Grid ─── */}
          <div className="hidden grid-cols-2 gap-4 lg:grid">
            {QUADRANTS.map((quadrant, idx) => {
              const qAccent = ACCENT_STYLES[quadrant.color];
              const qMoves = quadrant.moveIds
                .map((id) => MOVE_MAP[id])
                .filter((m): m is FrameMove => Boolean(m));
              const hasSelected = qMoves.some((m) => m.id === selectedMove.id);

              return (
                <AtelierCard
                  key={quadrant.id}
                  padding="md"
                  className={`relative overflow-hidden transition-all ${
                    hasSelected
                      ? `${qAccent.border} ring-1 ${qAccent.ring}`
                      : ''
                  }`}
                >
                  {/* Top accent bar */}
                  <div
                    className={`absolute inset-x-0 top-0 h-1 ${qAccent.bgSolid}`}
                  />

                  <div className="mb-3 pt-1">
                    <div className="flex items-center justify-between gap-2">
                      <SectionPill color={quadrant.color}>
                        0{idx + 1} · {quadrant.title}
                      </SectionPill>
                      <span className="font-mono-code text-[10px] font-bold text-[#52576E] dark:text-[#A4AAC0]">
                        {qMoves.length} moves
                      </span>
                    </div>
                    <p className="mt-2 text-xs font-semibold text-[#141624] dark:text-[#F5F2EB]">
                      {quadrant.tagline}
                    </p>
                  </div>

                  <div className="space-y-2">
                    {qMoves.map((move) => renderMoveTile(move, qAccent, false))}
                  </div>
                </AtelierCard>
              );
            })}
          </div>

          {/* ─── MOBILE (<lg): Native Vertical Visual Strategy Tree (Zero Horizontal Scroll) ─── */}
          <div className="relative pl-5 lg:hidden">
            {/* Subtle vertical trunk line connecting Central Claim Hub down to all 4 branches */}
            <div
              className="pointer-events-none absolute bottom-6 left-2 top-0 w-0.5 rounded-full bg-gradient-to-b from-indigo-500 via-[#D5CCB9] to-[#D5CCB9] dark:from-indigo-400 dark:via-[#2F364C] dark:to-[#2F364C]"
              aria-hidden="true"
            />

            <div className="space-y-4">
              {QUADRANTS.map((quadrant, idx) => {
                const qAccent = ACCENT_STYLES[quadrant.color];
                const qMoves = quadrant.moveIds
                  .map((id) => MOVE_MAP[id])
                  .filter((m): m is FrameMove => Boolean(m));
                const hasSelected = qMoves.some(
                  (m) => m.id === selectedMove.id
                );

                return (
                  <div key={quadrant.id} className="relative">
                    {/* Horizontal branch stub + node dot */}
                    <span
                      className={`pointer-events-none absolute -left-[18px] top-6 h-3 w-3 rounded-full border-2 border-[#F8F6F1] dark:border-[#0F1117] ${qAccent.bgSolid}`}
                      aria-hidden="true"
                    />
                    <span
                      className="pointer-events-none absolute -left-2.5 top-[29px] h-0.5 w-2.5 bg-[#D5CCB9] dark:bg-[#353C54]"
                      aria-hidden="true"
                    />

                    <AtelierCard
                      padding="sm"
                      className={`relative overflow-hidden ${
                        hasSelected
                          ? `${qAccent.border} ring-1 ${qAccent.ring}`
                          : ''
                      }`}
                    >
                      <div
                        className={`absolute inset-y-0 left-0 w-1 ${qAccent.bgSolid}`}
                      />
                      <div className="pl-2">
                        <div className="mb-2.5 flex items-center justify-between gap-2">
                          <SectionPill color={quadrant.color}>
                            0{idx + 1} · {quadrant.title}
                          </SectionPill>
                          <span className="font-mono-code text-[10px] font-semibold text-[#52576E] dark:text-[#A4AAC0]">
                            {qMoves.length} moves
                          </span>
                        </div>
                        <p className="mb-2.5 text-xs font-semibold text-[#141624] dark:text-[#F5F2EB]">
                          {quadrant.tagline}
                        </p>

                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          {qMoves.map((move) =>
                            renderMoveTile(move, qAccent, true)
                          )}
                        </div>
                      </div>
                    </AtelierCard>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Sticky Actionable Plain-English Inspector Panel */}
        <div
          ref={inspectorRef}
          className="min-w-0 scroll-mt-20 lg:sticky lg:top-20 lg:col-span-5"
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={`${selectedMove.id}-${selectedScenario.id}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ type: 'spring', stiffness: 380, damping: 28 }}
            >
              <AtelierCard
                variant="hero"
                padding="lg"
                className="space-y-4 overflow-hidden"
              >
                {/* Header: Badge + Glyph + Move Name */}
                <div className="flex items-start gap-3.5">
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border shadow-sm ${activeAccent.pill} border-transparent`}
                  >
                    <PatternGlyph patternId={selectedMove.id} size={26} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <SectionPill color={selectedMove.color}>
                        MOVE #{selectedMove.number} · {selectedQuadrant.title}
                      </SectionPill>
                    </div>
                    <h2 className="mt-1.5 font-editorial text-3xl leading-none text-[#141624] dark:text-[#F5F2EB]">
                      {selectedMove.name}
                    </h2>
                    <p className="mt-1 text-xs font-medium text-[#52576E] dark:text-[#A4AAC0]">
                      {selectedMove.subtitle}
                    </p>
                  </div>
                </div>

                {/* Plain-English What It Does */}
                <div className="rounded-2xl border border-[#E5DFD3] bg-white/85 p-3.5 dark:border-[#282D3E] dark:bg-[#141722]/90">
                  <div className="mb-1 flex items-center gap-1.5 font-mono-code text-[10px] font-bold uppercase tracking-wider text-[#52576E] dark:text-[#A4AAC0]">
                    <Layers className="h-3.5 w-3.5" />
                    What It Does
                  </div>
                  <p className="text-sm leading-relaxed text-[#141624] dark:text-[#F5F2EB]">
                    {selectedMove.plainMeaning}
                  </p>
                </div>

                {/* Highlighted "Best Time to Use This" Callout */}
                <div
                  className={`rounded-2xl border p-3.5 ${activeAccent.bg} ${activeAccent.border}`}
                >
                  <div
                    className={`mb-1 flex items-center gap-1.5 font-mono-code text-[10px] font-bold uppercase tracking-wider ${activeAccent.textStrong}`}
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Best Time to Use This
                  </div>
                  <p className="text-sm font-medium leading-relaxed text-[#141624] dark:text-[#F5F2EB]">
                    {selectedMove.whenToUse}
                  </p>
                  <div className="mt-2.5 flex items-start gap-2 border-t border-black/10 pt-2 text-xs text-[#52576E] dark:border-white/10 dark:text-[#C5CADB]">
                    <HelpCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>
                      <strong className="text-[#141624] dark:text-[#F5F2EB]">
                        Ask yourself:{' '}
                      </strong>
                      {selectedMove.keyQuestion}
                    </span>
                  </div>
                </div>

                {/* Live Comeback on the Selected Scenario */}
                <div className="space-y-2.5 rounded-2xl border border-[#E5DFD3] bg-[#F8F6F1] p-3.5 dark:border-[#282D3E] dark:bg-[#121520]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-code text-[10px] font-bold uppercase tracking-wider text-[#52576E] dark:text-[#A4AAC0]">
                      Live Comeback · {selectedScenario.title}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyReframe}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#E5DFD3] bg-white px-2 py-1 text-[11px] font-semibold text-[#52576E] hover:text-[#141624] dark:border-[#2C3247] dark:bg-[#1C202E] dark:text-[#A4AAC0] dark:hover:text-[#F5F2EB]"
                    >
                      {copiedReframe ? (
                        <>
                          <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          Copy
                        </>
                      )}
                    </button>
                  </div>

                  <div className="rounded-xl border border-[#E5DFD3] bg-white/80 px-3 py-2 text-xs leading-relaxed text-[#52576E] dark:border-[#252B3D] dark:bg-[#181C28] dark:text-[#A4AAC0]">
                    <span className="font-mono-code text-[10px] font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                      Claim:{' '}
                    </span>
                    “{selectedScenario.partA} {selectedScenario.connector}{' '}
                    {selectedScenario.partB}.”
                  </div>

                  <div
                    className={`rounded-xl border px-3.5 py-2.5 text-sm font-medium leading-relaxed text-[#141624] dark:text-[#F5F2EB] ${activeAccent.bg} ${activeAccent.border}`}
                  >
                    <span
                      className={`mb-0.5 block font-mono-code text-[10px] font-bold uppercase tracking-wider ${activeAccent.textStrong}`}
                    >
                      Reframe ({selectedMove.name}):
                    </span>
                    “{liveReframe}”
                  </div>
                </div>

                {/* Animated Architectural BeliefTransformDiagram Blueprint Plate */}
                <BeliefTransformDiagram
                  partA={selectedScenario.partA}
                  connector={selectedScenario.connector}
                  partB={selectedScenario.partB}
                  patternId={selectedMove.id}
                  patternName={selectedMove.name}
                  shapeLabel={selectedMove.shapeLabel}
                  accentColor={selectedMove.color}
                />

                {/* Mastery Bar */}
                <div className="rounded-2xl border border-[#E5DFD3] bg-white/80 p-3 dark:border-[#282D3E] dark:bg-[#141722]">
                  <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
                    <span className="flex items-center gap-1.5 font-bold text-[#141624] dark:text-[#F5F2EB]">
                      <Flame className="h-3.5 w-3.5 text-amber-500" />
                      Move Mastery · {getMasteryLabel(activeMastery)}
                    </span>
                    <span className="font-mono-code text-[11px] font-bold text-[#52576E] dark:text-[#A4AAC0]">
                      {activeMastery} / {MASTERY_CAP} reps
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#ECE6D9] dark:bg-[#23283A]">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.max(masteryPct, activeMastery > 0 ? 12 : 0)}%` }}
                      transition={{ type: 'spring', stiffness: 300, damping: 28 }}
                      className={`h-full rounded-full ${activeAccent.bgSolid}`}
                    />
                  </div>
                  {activeSectionMeta && (
                    <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#52576E] dark:text-[#A4AAC0]">
                      <span>
                        Taught in Section {selectedMove.section}:{' '}
                        <strong className="text-[#141624] dark:text-[#F5F2EB]">
                          {activeSectionMeta.title}
                        </strong>
                      </span>
                      <span className="font-mono-code">
                        {activeSectionMeta.done}/{activeSectionMeta.total} stages
                      </span>
                    </div>
                  )}
                </div>

                {/* 2 Tactile 3D CTAs */}
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <Button3D
                    variant={activeAccent.buttonVariant}
                    size="md"
                    fullWidth
                    onClick={() =>
                      onPracticeInForge(selectedMove.id, selectedScenario.id)
                    }
                  >
                    <span>Try in Word Forge</span>
                    <ArrowRight className="h-4 w-4" />
                  </Button3D>

                  <Button3D
                    variant="neutral"
                    size="md"
                    fullWidth
                    onClick={() => onJumpToSection(selectedMove.section)}
                  >
                    <BookOpen className="h-4 w-4" />
                    <span>Learn in Section {selectedMove.section}</span>
                  </Button3D>
                </div>
              </AtelierCard>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
