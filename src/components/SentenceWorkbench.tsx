import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeftRight,
  BookmarkCheck,
  Layers,
  Plus,
  Sparkles,
  Trash2,
  Wand2,
  GitBranch,
  Sliders,
} from 'lucide-react';
import { WORKBENCH_SENTENCES, type WorkbenchSentence } from '../data/workbenchData';
import { ACCENT_STYLES, FRAME_MOVES, PATTERN_MAP } from '../data/patterns';
import { BeliefTransformDiagram, PatternGlyph } from './PatternShapeSVG';
import {
  deleteCustomReframe,
  loadCustomReframes,
  saveCustomReframe,
  type CustomReframe,
} from '../lib/api';
import { sound } from '../lib/sound';

interface SentenceWorkbenchProps {
  initialPatternId?: string;
  isAuthenticated: boolean;
  onGainXp: (xp: number, patternId?: string, label?: string) => void;
}

type WorkbenchMode = 'patterns' | 'connectives' | 'word-swap' | 'levels' | 'chunking';

export const SentenceWorkbench: React.FC<SentenceWorkbenchProps> = ({
  initialPatternId,
  isAuthenticated,
  onGainXp,
}) => {
  const [selectedSentenceId, setSelectedSentenceId] = useState<string>(WORKBENCH_SENTENCES[0].id);
  const [mode, setMode] = useState<WorkbenchMode>('patterns');
  const [activePatternId, setActivePatternId] = useState<string>(initialPatternId || 'redefining');

  const [useCustom, setUseCustom] = useState(false);
  const [customA, setCustomA] = useState('Making a mistake in public');
  const [customConn, setCustomConn] = useState('means');
  const [customB, setCustomB] = useState('people will lose respect for me');

  const [connective, setConnective] = useState<'but' | 'and' | 'evenThough'>('but');
  const [clausesFlipped, setClausesFlipped] = useState(false);
  const [slotSelections, setSlotSelections] = useState<Record<string, number>>({});
  const [levelIdx, setLevelIdx] = useState<number>(4);
  const [chunkDir, setChunkDir] = useState<'up' | 'down' | 'lateral'>('down');

  const [draftReframe, setDraftReframe] = useState('');
  const [vault, setVault] = useState<CustomReframe[]>([]);
  const [saving, setSaving] = useState(false);
  const [justSaved, setJustSaved] = useState(false);

  useEffect(() => {
    if (initialPatternId && PATTERN_MAP[initialPatternId]) {
      setActivePatternId(initialPatternId);
      setMode('patterns');
    }
  }, [initialPatternId]);

  useEffect(() => {
    loadCustomReframes(isAuthenticated).then(setVault);
  }, [isAuthenticated]);

  const sentence: WorkbenchSentence =
    WORKBENCH_SENTENCES.find((s) => s.id === selectedSentenceId) ?? WORKBENCH_SENTENCES[0];

  const activePattern = PATTERN_MAP[activePatternId] ?? FRAME_MOVES[0];
  const displayA = useCustom ? customA || 'Premise A' : sentence.partA;
  const displayConn = useCustom ? customConn : sentence.connector;
  const displayB = useCustom ? customB || 'Conclusion B' : sentence.partB;

  const handleSaveReframe = async () => {
    if (!draftReframe.trim()) return;
    setSaving(true);
    sound.playSuccess();
    const saved = await saveCustomReframe(
      {
        beliefA: displayA,
        connector: displayConn,
        beliefB: displayB,
        patternId: activePatternId,
        reframeText: draftReframe.trim(),
      },
      isAuthenticated
    );
    setVault((prev) => [saved, ...prev]);
    setDraftReframe('');
    setSaving(false);
    setJustSaved(true);
    onGainXp(35, activePatternId, `Forged ${activePattern.shortName} reframe`);
    setTimeout(() => setJustSaved(false), 2200);
  };

  const handleDeleteReframe = async (id: string) => {
    sound.playClick();
    await deleteCustomReframe(id, isAuthenticated);
    setVault((prev) => prev.filter((item) => item.id !== id));
  };

  const levelsOrder = [
    { key: 'environment', label: 'Environment', question: 'Where / When?', heat: 20, color: 'emerald' as const },
    { key: 'behavior', label: 'Behavior', question: 'What action?', heat: 40, color: 'cyan' as const },
    { key: 'capability', label: 'Capability', question: 'How / Skill?', heat: 60, color: 'violet' as const },
    { key: 'beliefs', label: 'Beliefs & Values', question: 'Why?', heat: 80, color: 'gold' as const },
    { key: 'identity', label: 'Identity', question: 'Who am I?', heat: 100, color: 'crimson' as const },
  ] as const;

  const currentLevel = levelsOrder[levelIdx];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono-tech text-[11px] font-bold uppercase tracking-[0.22em] text-indigo-600 dark:text-amber-300">
            MENTIS LABS · SANDBOX LAB
          </p>
          <h2 className="font-editorial text-3xl tracking-tight text-slate-900 sm:text-4xl dark:text-[#F5F2EB]">
            The Word Forge
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Take any objection or limiting claim and test all 14 Frame-Craft Moves, swap connectives, spin loaded words, or shift emotional altitude.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            sound.playSwap();
            setUseCustom((v) => !v);
          }}
          className={`inline-flex items-center gap-2 self-start rounded-xl border-2 px-3.5 py-2 text-xs font-bold transition sm:self-auto ${
            useCustom
              ? 'border-amber-400 bg-amber-50 text-amber-800 dark:bg-amber-400/15 dark:text-amber-200'
              : 'btn-3d-neutral text-slate-700 dark:text-slate-200'
          }`}
        >
          <Plus className="h-3.5 w-3.5" />
          {useCustom ? 'Using Custom Belief' : 'Enter Your Own Sentence'}
        </button>
      </div>

      {/* Sentence Selector Strip OR Custom Belief Equation Editor */}
      {useCustom ? (
        <div className="glass-panel-glow rounded-3xl p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono-tech text-[11px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
              CUSTOM BELIEF EQUATION · [A] + CONNECTOR + [B]
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Type any objection, debate claim, or limiting belief
            </span>
          </div>
          <div className="grid gap-3 md:grid-cols-12">
            <div className="md:col-span-5">
              <label className="mb-1 block font-mono-tech text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
                Premise / Trigger [A]
              </label>
              <input
                value={customA}
                onChange={(e) => setCustomA(e.target.value)}
                className="w-full rounded-xl border border-[#DFD8CA] bg-[#FAF8F4] px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950/90 dark:text-white dark:focus:border-amber-400"
                placeholder="e.g. Speaking up in meetings"
              />
            </div>
            <div className="md:col-span-2">
              <label className="mb-1 block font-mono-tech text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
                Link
              </label>
              <select
                value={customConn}
                onChange={(e) => {
                  sound.playClick();
                  setCustomConn(e.target.value);
                }}
                className="w-full rounded-xl border border-[#DFD8CA] bg-[#FAF8F4] px-3 py-2 text-sm font-semibold text-indigo-700 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950/90 dark:text-amber-300"
              >
                <option value="means">means (=)</option>
                <option value="causes">causes (→)</option>
                <option value="therefore">therefore (→)</option>
                <option value="because">because (←)</option>
              </select>
            </div>
            <div className="md:col-span-5">
              <label className="mb-1 block font-mono-tech text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
                Judgment / Effect [B]
              </label>
              <input
                value={customB}
                onChange={(e) => setCustomB(e.target.value)}
                className="w-full rounded-xl border border-[#DFD8CA] bg-[#FAF8F4] px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950/90 dark:text-white dark:focus:border-amber-400"
                placeholder="e.g. I will look foolish"
              />
            </div>
          </div>
        </div>
      ) : (
        <div className="flex gap-2.5 overflow-x-auto pb-1">
          {WORKBENCH_SENTENCES.map((item) => {
            const active = item.id === sentence.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  sound.playClick();
                  setSelectedSentenceId(item.id);
                  setSlotSelections({});
                }}
                className={`min-w-[215px] shrink-0 rounded-2xl border-2 p-3.5 text-left transition ${
                  active
                    ? 'border-indigo-500 bg-indigo-50/90 shadow-sm dark:border-amber-400/70 dark:bg-amber-400/12'
                    : 'border-[#E6E0D5] bg-white hover:border-[#CFC6B5] dark:border-slate-800 dark:bg-[#171A24] dark:hover:border-slate-600'
                }`}
              >
                <span className="font-mono-tech text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-amber-300">
                  {item.category}
                </span>
                <p className="mt-0.5 line-clamp-1 text-sm font-bold text-slate-900 dark:text-white">
                  {item.title}
                </p>
                <p className="mt-1 line-clamp-1 text-xs text-slate-500 dark:text-slate-400">
                  “{item.partA} {item.connector} {item.partB}”
                </p>
              </button>
            );
          })}
        </div>
      )}

      {/* Active Sentence Hero Pill Display */}
      <div className="glass-panel rounded-3xl p-4 sm:p-5">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono-tech text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
            ACTIVE BELIEF STRUCTURE · {useCustom ? 'CUSTOM EQUATION' : sentence.beliefType.toUpperCase()}
          </span>
          <span className="rounded-full border border-[#E5DFD3] bg-[#F7F4ED] px-2.5 py-0.5 font-mono-tech text-[10px] font-semibold text-indigo-700 dark:border-slate-700 dark:bg-slate-900/90 dark:text-amber-300">
            [A] ──({displayConn})──▶ [B]
          </span>
        </div>
        <p className="font-editorial text-2xl leading-snug text-slate-900 sm:text-3xl dark:text-[#F5F2EB]">
          “<span className="text-indigo-700 dark:text-indigo-300">{displayA}</span>{' '}
          <span className="rounded-lg bg-violet-100 px-2 py-0.5 font-mono-tech text-base font-bold text-violet-800 sm:text-lg dark:bg-violet-500/20 dark:text-violet-300">
            {displayConn}
          </span>{' '}
          <span className="text-amber-700 dark:text-amber-300">{displayB}</span>.”
        </p>
      </div>

      {/* Mode Switcher Tabs */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
        {[
          { id: 'patterns', label: '14 Moves', icon: Sparkles },
          { id: 'connectives', label: 'Spotlight Switch', icon: ArrowLeftRight },
          { id: 'word-swap', label: 'Slant Dial', icon: Sliders },
          { id: 'levels', label: 'Heat Elevator', icon: Layers },
          { id: 'chunking', label: 'Zoom Matrix', icon: GitBranch },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = mode === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                sound.playClick();
                setMode(tab.id as WorkbenchMode);
              }}
              className={`flex items-center justify-center gap-2 rounded-2xl border-2 px-3 py-2.5 text-xs font-bold transition ${
                active
                  ? 'border-indigo-600 bg-indigo-600 text-white shadow-[0_3px_0_#3730A3] dark:border-amber-400 dark:bg-amber-400 dark:text-slate-950 dark:shadow-[0_3px_0_#9A6E14]'
                  : 'btn-3d-neutral text-slate-600 dark:text-slate-300'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* MODE 1: ALL 14 FRAME-CRAFT MOVES */}
      {mode === 'patterns' && (
        <div className="grid gap-4 lg:grid-cols-12">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:col-span-5 lg:grid-cols-2">
            {FRAME_MOVES.map((p) => {
              const selected = p.id === activePatternId;
              const style = ACCENT_STYLES[p.color];
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    sound.playSwap();
                    setActivePatternId(p.id);
                  }}
                  className={`flex items-center gap-2.5 rounded-2xl border-2 p-2.5 text-left transition ${
                    selected
                      ? `${style.border} ${style.bg} shadow-sm`
                      : 'border-[#E6E0D5] bg-white hover:border-[#CFC6B5] dark:border-slate-800/90 dark:bg-[#171A24] dark:hover:border-slate-600'
                  }`}
                >
                  <PatternGlyph patternId={p.id} size={30} className="shrink-0" />
                  <div className="min-w-0">
                    <p className="font-mono-tech text-[10px] font-semibold text-slate-400">#{p.number}</p>
                    <p className="truncate text-xs font-bold text-slate-900 dark:text-white">{p.shortName}</p>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="space-y-4 lg:col-span-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={`${selectedSentenceId}-${activePatternId}-${useCustom}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="space-y-4"
              >
                <BeliefTransformDiagram
                  partA={displayA}
                  connector={displayConn}
                  partB={displayB}
                  patternId={activePatternId}
                />

                <div className="glass-panel rounded-3xl p-4 sm:p-5 space-y-3.5">
                  <div>
                    <span
                      className={`inline-block rounded-full border px-2.5 py-0.5 font-mono-tech text-[10px] font-bold uppercase ${ACCENT_STYLES[activePattern.color].badge}`}
                    >
                      MOVE #{activePattern.number} · {activePattern.name} ({activePattern.subtitle})
                    </span>
                    <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400">
                      {activePattern.keyQuestion}
                    </p>
                  </div>

                  {!useCustom && (
                    <div className="rounded-2xl border border-indigo-200 bg-indigo-50/75 p-4 dark:border-indigo-400/30 dark:bg-indigo-950/25">
                      <p className="font-mono-tech text-[10px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                        MODEL REFRAME OUTPUT
                      </p>
                      <p className="mt-1.5 text-base font-medium leading-relaxed text-slate-900 dark:text-white">
                        “{sentence.patternReframes[activePatternId]}”
                      </p>
                    </div>
                  )}

                  <div className="rounded-2xl border border-[#E6E0D5] bg-[#F7F4ED] p-3.5 space-y-2.5 dark:border-slate-800 dark:bg-slate-950/70">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-tech text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                        YOUR TURN · FORGE YOUR OWN REFRAME (+35 XP)
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          sound.playClick();
                          setDraftReframe(activePattern.formulaTemplate);
                        }}
                        className="inline-flex items-center gap-1 font-mono-tech text-[10px] font-bold text-indigo-700 hover:underline dark:text-indigo-300"
                      >
                        <Wand2 className="h-3 w-3" />
                        Insert Formula
                      </button>
                    </div>
                    <textarea
                      rows={3}
                      value={draftReframe}
                      onChange={(e) => setDraftReframe(e.target.value)}
                      placeholder={activePattern.formulaTemplate}
                      className="w-full rounded-xl border border-[#DFD8CA] bg-white p-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-indigo-500 dark:border-slate-700/80 dark:bg-slate-900/90 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-amber-400"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">
                        {isAuthenticated
                          ? `Synced to your Arsenal & boosts ${activePattern.shortName} mastery.`
                          : `Saved to your local Arsenal & boosts ${activePattern.shortName} mastery.`}
                      </span>
                      <button
                        type="button"
                        disabled={!draftReframe.trim() || saving}
                        onClick={handleSaveReframe}
                        className="btn-3d-primary inline-flex shrink-0 items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold disabled:opacity-40"
                      >
                        <BookmarkCheck className="h-4 w-4" />
                        {justSaved ? 'Saved +35 XP!' : saving ? 'Saving...' : 'Lock In Reframe'}
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      )}

      {/* MODE 2: SPOTLIGHT SWITCH */}
      {mode === 'connectives' && (
        <div className="glass-panel rounded-3xl p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-mono-tech text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-amber-300">
                SPOTLIGHT SWITCH · FOREGROUND VS. BACKGROUND ENGINE
              </p>
              <h3 className="font-editorial text-2xl text-slate-900 dark:text-[#F5F2EB]">
                Swap Connectives & Reverse Clause Sequence
              </h3>
            </div>
            <button
              type="button"
              onClick={() => {
                sound.playSwap();
                setClausesFlipped((f) => !f);
                onGainXp(5);
              }}
              className="btn-3d-neutral inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold text-indigo-700 dark:text-indigo-300"
            >
              <ArrowLeftRight className="h-4 w-4" />
              Flip Clause Order
            </button>
          </div>

          <div className="rounded-2xl border border-[#E6E0D5] bg-[#FAF8F4] p-5 dark:border-slate-700/70 dark:bg-slate-950/90">
            <div className="flex flex-wrap items-center gap-2 text-lg leading-relaxed sm:text-2xl">
              <motion.span
                layout
                className={`rounded-xl border-2 px-3 py-1.5 font-medium transition-all ${
                  connective === 'evenThough'
                    ? 'border-indigo-500 bg-indigo-50 text-indigo-950 dark:border-indigo-400 dark:bg-indigo-500/20 dark:text-white'
                    : connective === 'but'
                      ? 'border-[#E6E0D5] bg-[#F1EDE5] text-slate-400 line-through decoration-rose-500 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-500'
                      : 'border-emerald-300 bg-emerald-50 text-emerald-950 dark:border-emerald-400/50 dark:bg-emerald-500/15 dark:text-emerald-100'
                }`}
              >
                {clausesFlipped ? sentence.clausePair.second : sentence.clausePair.first}
              </motion.span>

              <span className="rounded-full border border-amber-300 bg-amber-100 px-3.5 py-1 font-mono-tech text-sm font-extrabold uppercase text-amber-900 dark:border-amber-400/60 dark:bg-amber-400/20 dark:text-amber-200">
                {connective === 'evenThough' ? 'even though' : connective}
              </span>

              <motion.span
                layout
                className={`rounded-xl border-2 px-3 py-1.5 font-medium transition-all ${
                  connective === 'but'
                    ? 'border-rose-400 bg-rose-50 text-rose-950 dark:border-rose-400 dark:bg-rose-500/20 dark:text-white'
                    : connective === 'evenThough'
                      ? 'border-[#E6E0D5] bg-[#F1EDE5] text-slate-500 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-400'
                      : 'border-emerald-300 bg-emerald-50 text-emerald-950 dark:border-emerald-400/50 dark:bg-emerald-500/15 dark:text-emerald-100'
                }`}
              >
                {clausesFlipped ? sentence.clausePair.first : sentence.clausePair.second}
              </motion.span>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-[#E6E0D5] bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900/70">
                <p className="font-mono-tech text-[10px] font-bold uppercase text-indigo-700 dark:text-indigo-300">
                  CONNECTIVE EFFECT ({connective === 'evenThough' ? 'EVEN THOUGH' : connective.toUpperCase()})
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {sentence.clausePair.connectiveNotes[connective]}
                </p>
              </div>
              <div className="rounded-xl border border-[#E6E0D5] bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900/70">
                <p className="font-mono-tech text-[10px] font-bold uppercase text-violet-700 dark:text-violet-300">
                  CLAUSE SEQUENCE EFFECT ({clausesFlipped ? 'REVERSED' : 'ORIGINAL'})
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {clausesFlipped ? sentence.clausePair.reversedOrderNote : sentence.clausePair.normalOrderNote}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: 'but', label: 'BUT', desc: 'Discounts first clause', accent: 'crimson' },
                { id: 'and', label: 'AND', desc: 'Equal balance', accent: 'emerald' },
                { id: 'evenThough', label: 'EVEN THOUGH', desc: 'Locks first in foreground', accent: 'cyan' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  sound.playSwap();
                  setConnective(opt.id);
                }}
                className={`rounded-2xl border-2 p-3 text-left transition ${
                  connective === opt.id
                    ? `${ACCENT_STYLES[opt.accent].border} ${ACCENT_STYLES[opt.accent].bg}`
                    : 'border-[#E6E0D5] bg-white hover:border-[#CFC6B5] dark:border-slate-800 dark:bg-slate-900/50 dark:hover:border-slate-600'
                }`}
              >
                <p className="font-mono-tech text-sm font-extrabold text-slate-900 dark:text-white">
                  {opt.label}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">{opt.desc}</p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* MODE 3: SLANT DIAL */}
      {mode === 'word-swap' && (
        <div className="glass-panel rounded-3xl p-5 space-y-4">
          <div>
            <p className="font-mono-tech text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-amber-300">
              SLANT DIAL · ONE-WORD MEANING SHIFTER
            </p>
            <h3 className="font-editorial text-2xl text-slate-900 dark:text-[#F5F2EB]">
              Spin Loaded Words to Feel the Semantic Shift
            </h3>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              Same underlying reality, radically different emotional pull. Tap each slant option below.
            </p>
          </div>

          <div className="space-y-4">
            {sentence.swappableSlots.map((slot) => {
              const selectedIdx = slotSelections[slot.id] ?? 0;
              const currentOpt = slot.options[selectedIdx];
              return (
                <div
                  key={slot.id}
                  className="rounded-2xl border border-[#E6E0D5] bg-[#FAF8F4] p-4 space-y-3 dark:border-slate-700/70 dark:bg-slate-950/80"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono-tech text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      ORIGINAL TERM:{' '}
                      <span className="text-slate-800 line-through dark:text-slate-200">
                        “{slot.original}”
                      </span>
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 font-mono-tech text-[10px] font-bold uppercase ${
                        currentOpt.slant === 'positive'
                          ? ACCENT_STYLES.emerald.badge
                          : currentOpt.slant === 'negative'
                            ? ACCENT_STYLES.crimson.badge
                            : ACCENT_STYLES.cyan.badge
                      }`}
                    >
                      {currentOpt.slant} SLANT
                    </span>
                  </div>

                  <div className="grid gap-2 sm:grid-cols-3">
                    {slot.options.map((opt, idx) => {
                      const active = selectedIdx === idx;
                      return (
                        <button
                          key={opt.word}
                          type="button"
                          onClick={() => {
                            sound.playSwap();
                            setSlotSelections((prev) => ({ ...prev, [slot.id]: idx }));
                          }}
                          className={`rounded-xl border-2 p-3 text-left transition ${
                            active
                              ? opt.slant === 'positive'
                                ? 'border-emerald-400 bg-emerald-50 text-emerald-950 dark:bg-emerald-400/15 dark:text-emerald-100'
                                : opt.slant === 'negative'
                                  ? 'border-rose-400 bg-rose-50 text-rose-950 dark:bg-rose-500/15 dark:text-rose-100'
                                  : 'border-indigo-400 bg-indigo-50 text-indigo-950 dark:bg-indigo-400/15 dark:text-indigo-100'
                              : 'border-[#E6E0D5] bg-white text-slate-700 hover:border-[#CFC6B5] dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-300 dark:hover:border-slate-600'
                          }`}
                        >
                          <p className="font-mono-tech text-[10px] font-bold uppercase opacity-70">
                            {opt.slant}
                          </p>
                          <p className="mt-1 text-sm font-bold">“{opt.word}”</p>
                        </button>
                      );
                    })}
                  </div>

                  <p className="rounded-xl border border-[#E6E0D5] bg-white px-3.5 py-2.5 text-xs text-slate-700 dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-300">
                    <span className="font-bold text-indigo-700 dark:text-indigo-300">Implication Shift:</span>{' '}
                    {currentOpt.shiftNote}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* MODE 4: HEAT ELEVATOR */}
      {mode === 'levels' && (
        <div className="glass-panel rounded-3xl p-5 space-y-4">
          <div>
            <p className="font-mono-tech text-[11px] font-bold uppercase tracking-wider text-violet-700 dark:text-violet-300">
              HEAT ELEVATOR · EMOTIONAL ALTITUDE LADDER
            </p>
            <h3 className="font-editorial text-2xl text-slate-900 dark:text-[#F5F2EB]">
              Move the Same Claim Up or Down the Emotional Ladder
            </h3>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              Cool down attacks by stepping DOWN from Identity to Capability or Behavior. Elevate breakthroughs UP to Identity.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-12">
            <div className="flex flex-col-reverse gap-2 md:col-span-5">
              {levelsOrder.map((lvl, idx) => {
                const active = levelIdx === idx;
                const style = ACCENT_STYLES[lvl.color];
                return (
                  <button
                    key={lvl.key}
                    type="button"
                    onClick={() => {
                      sound.playSwap();
                      setLevelIdx(idx);
                    }}
                    className={`flex items-center justify-between rounded-2xl border-2 px-3.5 py-2.5 text-left transition ${
                      active
                        ? `${style.border} ${style.bg} shadow-xs`
                        : 'border-[#E6E0D5] bg-white hover:border-[#CFC6B5] dark:border-slate-800 dark:bg-slate-900/50 dark:hover:border-slate-600'
                    }`}
                  >
                    <div>
                      <p className="text-xs font-bold text-slate-900 dark:text-white">
                        L{idx + 1} · {lvl.label}
                      </p>
                      <p className="font-mono-tech text-[10px] text-slate-500 dark:text-slate-400">
                        {lvl.question}
                      </p>
                    </div>
                    <span className={`font-mono-tech text-xs font-extrabold ${style.text}`}>
                      {lvl.heat}% charge
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-[#E6E0D5] bg-[#FAF8F4] p-5 md:col-span-7 dark:border-slate-700/70 dark:bg-slate-950/85">
              <div className="space-y-3">
                <span
                  className={`inline-block rounded-full border px-3 py-0.5 font-mono-tech text-[10px] font-bold uppercase ${ACCENT_STYLES[currentLevel.color].badge}`}
                >
                  LEVEL {levelIdx + 1} · {currentLevel.label} ({currentLevel.question})
                </span>
                <p className="font-editorial text-2xl leading-snug text-slate-900 sm:text-3xl dark:text-[#F5F2EB]">
                  “{sentence.logicalLevels[currentLevel.key]}”
                </p>
              </div>

              <div className="mt-6 space-y-2">
                <div className="flex justify-between font-mono-tech text-[11px] font-semibold">
                  <span className="text-slate-500 dark:text-slate-400">EMOTIONAL TERRITORY / CHARGE</span>
                  <span className={ACCENT_STYLES[currentLevel.color].text}>{currentLevel.heat}%</span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-[#E8E2D6] dark:bg-slate-800">
                  <motion.div
                    className="h-full rounded-full"
                    animate={{ width: `${currentLevel.heat}%` }}
                    style={{ backgroundColor: ACCENT_STYLES[currentLevel.color].hex }}
                  />
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  {levelIdx >= 4
                    ? 'Highest emotional heat: Identity attacks trigger defensiveness. Shift down to Capability or Behavior to unlock solutions.'
                    : levelIdx <= 1
                      ? 'Lowest emotional threat: Specific behaviors and environments are immediately editable without bruising ego.'
                      : 'Mid-tier leverage: Capabilities ("how") and Beliefs ("why") let you coach new strategies cleanly.'}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODE 5: ZOOM MATRIX */}
      {mode === 'chunking' && (
        <div className="glass-panel rounded-3xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-mono-tech text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-amber-300">
                ZOOM MATRIX · ASCEND · SHATTER · MIRROR LEAP
              </p>
              <h3 className="font-editorial text-2xl text-slate-900 dark:text-[#F5F2EB]">
                Target Term:{' '}
                <span className="text-indigo-700 dark:text-amber-300">“{sentence.chunking.targetWord}”</span>
              </h3>
            </div>
            <div className="flex gap-1.5">
              {(
                [
                  { id: 'up', label: '↑ Ascend' },
                  { id: 'down', label: '↓ Shatter' },
                  { id: 'lateral', label: '↔ Mirror Leap' },
                ] as const
              ).map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => {
                    sound.playSwap();
                    setChunkDir(d.id);
                  }}
                  className={`rounded-xl border-2 px-3 py-1.5 text-xs font-bold transition ${
                    chunkDir === d.id
                      ? 'border-indigo-600 bg-indigo-600 text-white dark:border-amber-400 dark:bg-amber-400 dark:text-slate-950'
                      : 'btn-3d-neutral text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {sentence.chunking[chunkDir].map((item, idx) => (
              <motion.div
                key={`${chunkDir}-${idx}`}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.06 }}
                className="rounded-2xl border border-[#E6E0D5] bg-[#FAF8F4] p-4 dark:border-slate-700/80 dark:bg-slate-950/80"
              >
                <span className="font-mono-tech text-[10px] font-bold uppercase text-amber-700 dark:text-amber-300">
                  {chunkDir === 'up'
                    ? `PARENT CLASS ${idx + 1}`
                    : chunkDir === 'down'
                      ? `MICRO-COMPONENT ${idx + 1}`
                      : `ISOMORPHISM ${idx + 1}`}
                </span>
                <p className="mt-1.5 text-sm font-semibold text-slate-900 dark:text-white">{item}</p>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Personal Saved Reframe Arsenal */}
      <div className="glass-panel rounded-3xl p-4 sm:p-5 space-y-3">
        <div>
          <p className="font-mono-tech text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
            THE ARSENAL · {isAuthenticated ? 'CLOUD SYNCED' : 'LOCAL DEVICE'}
          </p>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Your Forged Reframes ({vault.length})
          </h3>
        </div>

        {vault.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-[#D8D1C4] p-4 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
            No custom reframes locked in yet. Pick any Move above, write your own twist, and tap “Lock In Reframe” to build your personal Arsenal.
          </p>
        ) : (
          <div className="grid gap-2.5 sm:grid-cols-2">
            {vault.slice(0, 8).map((item) => {
              const pat = PATTERN_MAP[item.pattern_id];
              return (
                <div
                  key={item.id}
                  className="flex flex-col justify-between rounded-2xl border border-[#E6E0D5] bg-[#FAF8F4] p-3.5 dark:border-slate-800 dark:bg-slate-950/70"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`rounded-full border px-2 py-0.5 font-mono-tech text-[10px] font-bold ${
                          pat ? ACCENT_STYLES[pat.color].badge : 'border-slate-300 text-slate-600'
                        }`}
                      >
                        {pat ? `#${pat.number} ${pat.shortName}` : item.pattern_id}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDeleteReframe(item.id)}
                        className="text-slate-400 transition hover:text-rose-600 dark:hover:text-rose-400"
                        aria-label="Delete reframe"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <p className="mt-2 text-[11px] text-slate-500">
                      Belief: “{item.belief_a} {item.connector} {item.belief_b}”
                    </p>
                    <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
                      “{item.reframe_text}”
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
