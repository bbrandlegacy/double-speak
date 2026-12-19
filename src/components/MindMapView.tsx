import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ZoomIn, ZoomOut, RotateCcw, Sparkles, ArrowRight, Lock } from 'lucide-react';
import { MIND_MAP_EDGES, MIND_MAP_NODES, type MindNode } from '../data/mindMapNodes';
import { GAME_SECTIONS } from '../data/curriculum';
import { ACCENT_STYLES, PATTERN_MAP } from '../data/patterns';
import { BeliefTransformDiagram, PatternGlyph } from './PatternShapeSVG';
import { sound } from '../lib/sound';

interface MindMapViewProps {
  moveMastery: Record<string, number>;
  completedStages: string[];
  onPracticePattern: (patternId: string) => void;
  onJumpToSection: (sectionNum: number) => void;
}

const CLUSTERS = [
  { id: 'all', label: 'Full Atlas' },
  { id: 'reframe', label: 'Core Moves' },
  { id: 'chunking', label: 'Zoom Axes' },
  { id: 'perspective', label: 'Perspectives' },
  { id: 'meta', label: 'Meta-Logic' },
  { id: 'foundations', label: 'Foundations' },
] as const;

export const MindMapView: React.FC<MindMapViewProps> = ({
  moveMastery,
  completedStages,
  onPracticePattern,
  onJumpToSection,
}) => {
  const [selectedId, setSelectedId] = useState<string>('belief-core');
  const [filter, setFilter] = useState<string>('all');
  const [zoom, setZoom] = useState<number>(1);

  const nodeMap = useMemo(() => Object.fromEntries(MIND_MAP_NODES.map((n) => [n.id, n])), []);
  const selectedNode: MindNode = nodeMap[selectedId] ?? MIND_MAP_NODES[0];
  const selectedPattern = selectedNode.patternId ? PATTERN_MAP[selectedNode.patternId] : null;

  const isNodeHighlighted = (node: MindNode) => {
    if (filter === 'all') return true;
    if (node.id === 'belief-core') return true;
    return node.cluster === filter;
  };

  const getMasteryPct = (node: MindNode): number => {
    if (node.patternId) return Math.min(100, moveMastery[node.patternId] || 0);
    if (node.sectionNum) {
      const sec = GAME_SECTIONS.find((s) => s.number === node.sectionNum);
      const total = sec?.stages.length || 3;
      const doneInSection = completedStages.filter((id) => id.startsWith(`s${node.sectionNum}-`)).length;
      return Math.min(100, Math.round((doneInSection / total) * 100));
    }
    return 0;
  };

  return (
    <div className="space-y-4">
      {/* Header & Controls */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono-tech text-[11px] font-bold uppercase tracking-[0.22em] text-indigo-600 dark:text-amber-300">
            MENTIS LABS · NEURAL ATLAS
          </p>
          <h2 className="font-editorial text-3xl tracking-tight text-slate-900 sm:text-4xl dark:text-[#F5F2EB]">
            The Neural Atlas
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Every belief link and all 14 Frame-Craft Moves mapped in one interactive constellation. Tap any glowing node to inspect its geometric shift.
          </p>
        </div>

        <div className="flex items-center gap-1.5 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setZoom((z) => Math.max(0.75, Number((z - 0.15).toFixed(2))));
            }}
            className="btn-3d-neutral rounded-xl p-2 text-slate-600 dark:text-slate-300"
            aria-label="Zoom out"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <span className="font-mono-tech w-12 text-center text-xs font-bold text-slate-600 dark:text-slate-400">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setZoom((z) => Math.min(1.5, Number((z + 0.15).toFixed(2))));
            }}
            className="btn-3d-neutral rounded-xl p-2 text-slate-600 dark:text-slate-300"
            aria-label="Zoom in"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setZoom(1);
              setFilter('all');
            }}
            className="btn-3d-neutral rounded-xl p-2 text-slate-600 dark:text-slate-300"
            aria-label="Reset view"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Cluster filter pills */}
      <div className="flex flex-wrap gap-1.5">
        {CLUSTERS.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => {
              sound.playClick();
              setFilter(c.id);
            }}
            className={`rounded-full border-2 px-3.5 py-1.5 text-xs font-bold transition ${
              filter === c.id
                ? 'border-indigo-600 bg-indigo-600 text-white shadow-xs dark:border-amber-400 dark:bg-amber-400 dark:text-slate-950'
                : 'border-[#E6E0D5] bg-white text-slate-600 hover:border-[#CFC6B5] dark:border-slate-700/70 dark:bg-[#171A24] dark:text-slate-300'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* Main Split: Architectural Constellation Plate + Editorial Inspector */}
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="relative overflow-auto rounded-3xl border-2 border-[#D8D1C4] bg-[#131724] p-2 shadow-lg lg:col-span-7 xl:col-span-8 dark:border-slate-800 dark:bg-[#0D101A]">
          <div
            className="min-w-[640px] origin-top-left transition-transform duration-200"
            style={{ transform: `scale(${zoom})`, width: `${100 / Math.min(1, zoom)}%` }}
          >
            <svg viewBox="0 0 1000 760" className="h-auto w-full select-none">
              <defs>
                <radialGradient id="hubHalo" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#818CF8" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#818CF8" stopOpacity="0" />
                </radialGradient>
                <filter id="nodeGlow" x="-40%" y="-40%" width="180%" height="180%">
                  <feGaussianBlur stdDeviation="5" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Center radar rings */}
              <circle cx="500" cy="360" r="155" fill="none" stroke="#252C40" strokeWidth="1" strokeDasharray="4 6" />
              <circle cx="500" cy="360" r="305" fill="none" stroke="#252C40" strokeWidth="1" strokeDasharray="4 8" />
              <circle cx="500" cy="360" r="120" fill="url(#hubHalo)" />

              {/* Edges */}
              {MIND_MAP_EDGES.map((edge, idx) => {
                const a = nodeMap[edge.from];
                const b = nodeMap[edge.to];
                if (!a || !b) return null;
                const active = selectedId === a.id || selectedId === b.id;
                const dimmed = !isNodeHighlighted(a) || !isNodeHighlighted(b);
                const strokeColor = active ? ACCENT_STYLES[selectedNode.color].hex : '#475569';

                return (
                  <line
                    key={idx}
                    x1={a.x}
                    y1={a.y}
                    x2={b.x}
                    y2={b.y}
                    stroke={strokeColor}
                    strokeWidth={active ? 2.5 : 1.2}
                    strokeOpacity={dimmed ? 0.14 : active ? 0.95 : 0.45}
                    strokeDasharray={edge.dashed ? '5 5' : undefined}
                  />
                );
              })}

              {/* Nodes */}
              {MIND_MAP_NODES.map((node) => {
                const isSelected = selectedId === node.id;
                const hex = ACCENT_STYLES[node.color].hex;
                const highlighted = isNodeHighlighted(node);
                const mastery = getMasteryPct(node);
                const isCore = node.id === 'belief-core';
                const radius = isCore ? 48 : node.futureModule ? 34 : 30;
                const circumference = 2 * Math.PI * (radius + 5);

                return (
                  <g
                    key={node.id}
                    transform={`translate(${node.x}, ${node.y})`}
                    onClick={() => {
                      sound.playSwap();
                      setSelectedId(node.id);
                    }}
                    className="cursor-pointer"
                    opacity={highlighted ? 1 : 0.22}
                  >
                    {isSelected && (
                      <circle
                        r={radius + 11}
                        fill="none"
                        stroke={hex}
                        strokeWidth="2"
                        strokeOpacity="0.7"
                        strokeDasharray="4 4"
                      />
                    )}

                    {mastery > 0 && !node.futureModule && (
                      <circle
                        r={radius + 5}
                        fill="none"
                        stroke={hex}
                        strokeWidth="2.8"
                        strokeDasharray={circumference}
                        strokeDashoffset={circumference * (1 - mastery / 100)}
                        transform="rotate(-90)"
                        opacity="0.9"
                      />
                    )}

                    {isCore ? (
                      <polygon
                        points="0,-50 44,-25 44,25 0,50 -44,25 -44,-25"
                        fill="#1A2036"
                        stroke="#F0C45C"
                        strokeWidth={isSelected ? 3 : 2.2}
                        filter="url(#nodeGlow)"
                      />
                    ) : node.shape === 'diamond' ? (
                      <polygon
                        points="0,-32 32,0 0,32 -32,0"
                        fill={isSelected ? `${hex}35` : '#171C2E'}
                        stroke={hex}
                        strokeWidth={isSelected ? 2.6 : 1.8}
                        filter={isSelected ? 'url(#nodeGlow)' : undefined}
                      />
                    ) : node.shape === 'enclave' || node.shape === 'aperture' ? (
                      <rect
                        x="-30"
                        y="-26"
                        width="60"
                        height="52"
                        rx="10"
                        fill={isSelected ? `${hex}35` : '#171C2E'}
                        stroke={hex}
                        strokeWidth={isSelected ? 2.6 : 1.8}
                        strokeDasharray={node.futureModule ? '4 3' : undefined}
                        filter={isSelected ? 'url(#nodeGlow)' : undefined}
                      />
                    ) : (
                      <circle
                        r={radius}
                        fill={isSelected ? `${hex}35` : '#171C2E'}
                        stroke={hex}
                        strokeWidth={isSelected ? 2.6 : 1.8}
                        strokeDasharray={node.futureModule ? '5 4' : undefined}
                        filter={isSelected ? 'url(#nodeGlow)' : undefined}
                      />
                    )}

                    <text
                      y={isCore ? -4 : 4}
                      textAnchor="middle"
                      fill="#ffffff"
                      fontSize={isCore ? 11 : 12}
                      fontWeight="700"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {isCore
                        ? 'A → B'
                        : node.patternId
                          ? `#${PATTERN_MAP[node.patternId].number}`
                          : node.futureModule
                            ? 'NLP+'
                            : `S${node.sectionNum ?? ''}`}
                    </text>
                    {isCore && (
                      <text y="14" textAnchor="middle" fill="#CBD5E1" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
                        A = B
                      </text>
                    )}

                    <g transform={`translate(0, ${radius + 19})`}>
                      <rect
                        x="-68"
                        y="-10"
                        width="136"
                        height="20"
                        rx="6"
                        fill="#0C101B"
                        fillOpacity="0.92"
                        stroke={isSelected ? hex : '#2D354C'}
                        strokeWidth="1"
                      />
                      <text
                        y="3.5"
                        textAnchor="middle"
                        fill={isSelected ? '#ffffff' : '#E2E8F0'}
                        fontSize="10.5"
                        fontWeight={isSelected ? '700' : '500'}
                      >
                        {node.label}
                      </text>
                    </g>
                  </g>
                );
              })}
            </svg>
          </div>
          <p className="mt-1 text-center font-mono-tech text-[10px] text-slate-400 sm:hidden">
            ← Swipe canvas horizontally to explore all 14 Move nodes →
          </p>
        </div>

        {/* Right Inspector Panel */}
        <div className="lg:col-span-5 xl:col-span-4">
          <AnimatePresence mode="wait">
            <motion.div
              key={selectedNode.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="glass-panel flex h-full flex-col justify-between gap-4 rounded-3xl p-5"
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono-tech text-[10px] font-bold uppercase tracking-wider ${ACCENT_STYLES[selectedNode.color].badge}`}
                    >
                      {selectedNode.futureModule && <Lock className="h-3 w-3" />}
                      {selectedNode.sublabel}
                    </span>
                    <h3 className="mt-2 font-editorial text-2xl text-slate-900 sm:text-3xl dark:text-[#F5F2EB]">
                      {selectedNode.label}
                    </h3>
                  </div>
                  {selectedNode.patternId && (
                    <PatternGlyph patternId={selectedNode.patternId} size={44} />
                  )}
                </div>

                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {selectedNode.summary}
                </p>

                {selectedPattern ? (
                  <>
                    <BeliefTransformDiagram
                      partA="Held belief a long time"
                      connector="means"
                      partB="Hard to change"
                      patternId={selectedPattern.id}
                    />

                    <div className="rounded-2xl border border-[#E6E0D5] bg-[#FAF8F4] p-3.5 space-y-2.5 dark:border-slate-700/60 dark:bg-slate-950/70">
                      <div>
                        <p className="font-mono-tech text-[10px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                          Key Question Trigger
                        </p>
                        <p className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-white">
                          {selectedPattern.keyQuestion}
                        </p>
                      </div>
                      <div className="border-t border-[#E6E0D5] pt-2 dark:border-slate-800">
                        <p className="font-mono-tech text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                          Live Argument Flip
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                          Claim: “{selectedPattern.debateClaim}”
                        </p>
                        <p className="mt-1 text-xs font-semibold text-slate-900 dark:text-slate-100">
                          Reframe: “{selectedPattern.debateReframe}”
                        </p>
                      </div>
                    </div>

                    <div>
                      <div className="mb-1 flex items-center justify-between font-mono-tech text-[11px] font-semibold">
                        <span className="text-slate-500 dark:text-slate-400">MOVE MASTERY</span>
                        <span className={ACCENT_STYLES[selectedPattern.color].text}>
                          {moveMastery[selectedPattern.id] || 0}%
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-[#E8E2D6] dark:bg-slate-800">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${Math.min(100, moveMastery[selectedPattern.id] || 0)}%`,
                            backgroundColor: ACCENT_STYLES[selectedPattern.color].hex,
                          }}
                        />
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="rounded-2xl border border-[#E6E0D5] bg-[#FAF8F4] p-4 space-y-2 dark:border-slate-700/60 dark:bg-slate-950/60">
                    <p className="font-mono-tech text-[10px] font-bold uppercase tracking-wider text-indigo-700 dark:text-amber-300">
                      {selectedNode.futureModule ? 'PHASE 2 EXPANSION SLOT' : 'STRUCTURAL PRINCIPLE'}
                    </p>
                    <p className="text-sm text-slate-700 dark:text-slate-200">
                      {selectedNode.formula ||
                        'Every section along the Skill Path trains this move with hands-on drills until it becomes pure reflex.'}
                    </p>
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-2.5 pt-2">
                {selectedPattern && (
                  <button
                    type="button"
                    onClick={() => {
                      sound.playSwap();
                      onPracticePattern(selectedPattern.id);
                    }}
                    className="btn-3d-primary flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3 text-xs font-extrabold uppercase tracking-wider"
                  >
                    <Sparkles className="h-4 w-4" />
                    Practice {selectedPattern.shortName} in Word Forge
                  </button>
                )}
                {selectedNode.sectionNum && (
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      onJumpToSection(selectedNode.sectionNum!);
                    }}
                    className="btn-3d-neutral flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-bold text-slate-700 dark:text-slate-200"
                  >
                    Play Section {selectedNode.sectionNum} on Skill Path
                    <ArrowRight className="h-4 w-4" />
                  </button>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
