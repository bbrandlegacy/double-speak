import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowDown,
  ArrowLeftRight,
  ArrowUp,
  Bookmark,
  Check,
  Cloud,
  Copy,
  Edit3,
  Flame,
  Hammer,
  HardDrive,
  Layers,
  Sliders,
  Sparkles,
  Trash2,
  Wand2,
} from 'lucide-react';
import { FRAME_MOVES, MOVE_MAP, QUADRANTS } from '../../data/moves';
import { FORGE_SCENARIOS } from '../../data/forgeData';
import {
  deleteCustomReframe,
  loadCustomReframes,
  saveCustomReframe,
} from '../../lib/api';
import { sound } from '../../lib/sound';
import {
  ACCENT_STYLES,
  AtelierCard,
  Button3D,
  SectionPill,
} from '../ui/Primitives';
import { BeliefTransformDiagram, PatternGlyph } from '../ui/PatternGlyph';
import type { CustomReframe, ForgeLogicalLevel, ForgeSwappableSlot } from '../../types/game';

export interface WordForgeViewProps {
  initialMoveId?: string;
  initialScenarioId?: string;
  isAuthenticated: boolean;
  onGainXp: (xp: number, moveId?: string, label?: string) => void;
}

type ForgeMode = 'moves' | 'spotlight' | 'slant' | 'elevator' | 'zoom';
type ConnectiveKey = 'but' | 'and' | 'even though';
type SlantLevel = 'negative' | 'neutral' | 'positive';
type ZoomDirection = 'up' | 'down' | 'sideways';

const CONNECTOR_PRESETS = ['it means', 'it proves', 'it causes', 'it will ruin', 'so therefore'];

const FLOOR_COACHING: Record<number, { title: string; cue: string }> = {
  1: {
    title: 'Environment · When & Where',
    cue: 'Lowest emotional heat. Ground the issue in time, room, or setup so nobody feels personally attacked.',
  },
  2: {
    title: 'Behavior · Specific Action',
    cue: 'Focus on one observable action that can be adjusted today without judging anyone’s character.',
  },
  3: {
    title: 'Capabilities · Skills & Systems',
    cue: 'Reframe the friction as a learnable skill, tool, or checklist anyone can upgrade.',
  },
  4: {
    title: 'Beliefs & Values · Why It Matters',
    cue: 'Anchor the conversation in shared principles and priorities both sides already care about.',
  },
  5: {
    title: 'Identity · Who We Are',
    cue: 'High-heat altitude. Never attack someone here—only elevate who they are at their best.',
  },
  6: {
    title: 'Purpose · Bigger Mission',
    cue: 'Peak uniting altitude. Connect the moment to the larger impact you are building together.',
  },
};

function buildCustomFloors(partA: string, partB: string): ForgeLogicalLevel[] {
  const a = partA.trim() || 'this moment';
  const b = partB.trim() || 'the outcome';
  return [
    {
      level: 'Environment',
      floor: 1,
      label: 'Floor 1 · Environment',
      reframe: `Look at the setting first: when ${a}, the room, timing, or constraints made things harder than usual.`,
    },
    {
      level: 'Behavior',
      floor: 2,
      label: 'Floor 2 · Behavior',
      reframe: `Separate the single action from the person: what exact next behavior changes the path away from ${b}?`,
    },
    {
      level: 'Capabilities',
      floor: 3,
      label: 'Floor 3 · Capabilities',
      reframe: `This isn’t a permanent flaw—it’s just a skill or system we can sharpen so ${a} leads somewhere stronger.`,
    },
    {
      level: 'Beliefs & Values',
      floor: 4,
      label: 'Floor 4 · Beliefs & Values',
      reframe: `What higher standard do we actually value more than letting ${a} automatically dictate ${b}?`,
    },
    {
      level: 'Identity',
      floor: 5,
      label: 'Floor 5 · Identity',
      reframe: `You’re someone who adapts and stays composed under pressure—not someone defined by ${b}.`,
    },
    {
      level: 'Purpose',
      floor: 6,
      label: 'Floor 6 · Purpose',
      reframe: `Zooming all the way up: handling ${a} with calm clarity serves the bigger mission we care most about.`,
    },
  ];
}

function buildCustomZoom(partA: string, partB: string) {
  const a = partA.trim() || 'this claim';
  const b = partB.trim() || 'that conclusion';
  return {
    up: `At a higher level, ${a} isn’t a dead end—it’s part of a larger process of learning, alignment, and steady improvement.`,
    down: `Let’s zoom down into specifics: which single concrete part of "${a}" actually links to "${b}", and which parts don’t?`,
    sideways: `Think of an everyday parallel: just like a pilot adjusting course mid-flight isn’t failing to fly, navigating "${a}" is simply how you reach the destination safely.`,
  };
}

function buildCustomMoveModel(moveId: string, partA: string, partB: string): string {
  const move = MOVE_MAP[moveId];
  const a = partA.trim() || 'that situation';
  const b = partB.trim() || 'that conclusion';
  if (!move) return '';
  return move.formulaTemplate
    .replace(/\[A\]/g, a)
    .replace(/\[B\]/g, b)
    .replace(/\[claim\]/g, `"${a}"`)
    .replace(/\[narrow claim\]/g, `"${a}"`);
}

export const WordForgeView: React.FC<WordForgeViewProps> = ({
  initialMoveId,
  initialScenarioId,
  isAuthenticated,
  onGainXp,
}) => {
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>(
    initialScenarioId && FORGE_SCENARIOS.some((s) => s.id === initialScenarioId)
      ? initialScenarioId
      : FORGE_SCENARIOS[0].id
  );
  const [isCustomMode, setIsCustomMode] = useState(false);
  const [customPartA, setCustomPartA] = useState(
    'Because I missed one deadline this week,'
  );
  const [customConnector, setCustomConnector] = useState('it means');
  const [customPartB, setCustomPartB] = useState(
    'my team cannot rely on me anymore'
  );

  const [mode, setMode] = useState<ForgeMode>('moves');
  const [selectedMoveId, setSelectedMoveId] = useState<string>(
    initialMoveId && MOVE_MAP[initialMoveId] ? initialMoveId : FRAME_MOVES[0].id
  );
  const [deckLayout, setDeckLayout] = useState<'quadrant' | 'numbered'>('quadrant');

  // 14 Moves composer state
  const [draftReframe, setDraftReframe] = useState('');
  const [draftNotes, setDraftNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedToast, setSavedToast] = useState<string | null>(null);

  // Spotlight Switch state
  const [connective, setConnective] = useState<ConnectiveKey>('even though');
  const [clausesFlipped, setClausesFlipped] = useState(false);

  // Slant Dial state
  const [slantSelections, setSlantSelections] = useState<SlantLevel[]>([
    'positive',
    'positive',
    'positive',
  ]);
  const [customSlotNeg, setCustomSlotNeg] = useState('unreliable slip-up');
  const [customSlotNeu, setCustomSlotNeu] = useState('one delayed deliverable');
  const [customSlotPos, setCustomSlotPos] = useState('honest capacity signal');

  // Heat Elevator state (floor 1..6)
  const [activeFloor, setActiveFloor] = useState<number>(4);

  // Zoom Matrix state
  const [zoomDir, setZoomDir] = useState<ZoomDirection>('down');

  // Personal Arsenal state
  const [arsenal, setArsenal] = useState<CustomReframe[]>([]);
  const [arsenalLoading, setArsenalLoading] = useState(true);
  const [copiedArsenalId, setCopiedArsenalId] = useState<string | null>(null);

  // Sync incoming navigation props from Atlas
  useEffect(() => {
    if (initialMoveId && MOVE_MAP[initialMoveId]) {
      setSelectedMoveId(initialMoveId);
      setMode('moves');
    }
  }, [initialMoveId]);

  useEffect(() => {
    if (initialScenarioId && FORGE_SCENARIOS.some((s) => s.id === initialScenarioId)) {
      setSelectedScenarioId(initialScenarioId);
      setIsCustomMode(false);
    }
  }, [initialScenarioId]);

  // Load Arsenal
  useEffect(() => {
    let active = true;
    setArsenalLoading(true);
    void loadCustomReframes(isAuthenticated).then((items) => {
      if (active) {
        setArsenal(items);
        setArsenalLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  const activeScenario = useMemo(
    () =>
      FORGE_SCENARIOS.find((s) => s.id === selectedScenarioId) ??
      FORGE_SCENARIOS[0],
    [selectedScenarioId]
  );

  const selectedMove = useMemo(
    () => MOVE_MAP[selectedMoveId] ?? FRAME_MOVES[0],
    [selectedMoveId]
  );

  const activePartA = isCustomMode ? customPartA : activeScenario.partA;
  const activeConnector = isCustomMode
    ? customConnector
    : activeScenario.connector;
  const activePartB = isCustomMode ? customPartB : activeScenario.partB;

  const activeBeliefText = `${activePartA.trim()} ${activeConnector.trim()} ${activePartB.trim()}`.trim();

  // Spotlight clauses
  const spotlightFirst = isCustomMode
    ? customPartA.replace(/^because\s+/i, '').replace(/,\s*$/, '') ||
      'we hit an unexpected snag'
    : activeScenario.clausePair.first;
  const spotlightSecond = isCustomMode
    ? `we can address ${customPartB.trim() || 'the next step'} directly and come back stronger`
    : activeScenario.clausePair.second;

  const shownClause1 = clausesFlipped ? spotlightSecond : spotlightFirst;
  const shownClause2 = clausesFlipped ? spotlightFirst : spotlightSecond;

  // Slant slots
  const activeSlots: ForgeSwappableSlot[] = useMemo(() => {
    if (!isCustomMode) return activeScenario.swappableSlots;
    return [
      {
        label: 'Key Label',
        negative: customSlotNeg || 'harsh mistake',
        neutral: customSlotNeu || 'missed item',
        positive: customSlotPos || 'clear calibration moment',
      },
    ];
  }, [isCustomMode, activeScenario, customSlotNeg, customSlotNeu, customSlotPos]);

  // Logical Levels (Heat Elevator)
  const activeFloors = useMemo(() => {
    const raw = isCustomMode
      ? buildCustomFloors(activePartA, activePartB)
      : activeScenario.logicalLevels;
    return raw.map((item, idx) => ({
      ...item,
      floor: item.floor ?? idx + 1,
    }));
  }, [isCustomMode, activePartA, activePartB, activeScenario]);

  const selectedFloorObj =
    activeFloors.find((f) => f.floor === activeFloor) ?? activeFloors[0];

  // Zoom Matrix content
  const activeZoom = useMemo(
    () =>
      isCustomMode
        ? buildCustomZoom(activePartA, activePartB)
        : activeScenario.chunking,
    [isCustomMode, activePartA, activePartB, activeScenario]
  );

  const modelMoveReframe = useMemo(() => {
    if (isCustomMode) {
      return buildCustomMoveModel(selectedMove.id, activePartA, activePartB);
    }
    return (
      activeScenario.patternReframes[selectedMove.id] ??
      selectedMove.exampleReframe
    );
  }, [isCustomMode, selectedMove, activePartA, activePartB, activeScenario]);

  const showToast = (msg: string) => {
    setSavedToast(msg);
    window.setTimeout(() => {
      setSavedToast((prev) => (prev === msg ? null : prev));
    }, 2600);
  };

  const handleSaveToArsenal = async (
    reframeText: string,
    patternId: string,
    xpAmount: number,
    notes?: string
  ) => {
    const cleaned = reframeText.trim();
    if (!cleaned || saving) return;

    setSaving(true);
    try {
      const created = await saveCustomReframe(
        {
          belief: activeBeliefText,
          patternId,
          reframe: cleaned,
          notes: notes?.trim() || undefined,
        },
        isAuthenticated
      );
      if (created) {
        sound.playSuccess();
        setArsenal((prev) => [
          created,
          ...prev.filter((item) => item.id !== created.id),
        ]);
        const moveName = MOVE_MAP[patternId]?.name ?? 'Frame Move';
        onGainXp(xpAmount, patternId, `Forged ${moveName}`);
        showToast(`Locked into The Arsenal (+${xpAmount} XP)`);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteArsenalItem = async (id: string) => {
    sound.playClick();
    setArsenal((prev) => prev.filter((item) => item.id !== id));
    await deleteCustomReframe(id, isAuthenticated);
  };

  const handleCopyArsenalItem = async (item: CustomReframe) => {
    try {
      await navigator.clipboard.writeText(item.reframe);
      sound.playClick();
      setCopiedArsenalId(item.id);
      window.setTimeout(() => setCopiedArsenalId(null), 1600);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleSwitchMode = (next: ForgeMode) => {
    if (next === mode) return;
    sound.playSwap();
    setMode(next);
  };

  const activeMoveAccent =
    ACCENT_STYLES[selectedMove.color] ?? ACCENT_STYLES.indigo;

  const spotlightSentence =
    connective === 'even though'
      ? `Even though ${shownClause1}, ${shownClause2}.`
      : `${shownClause1.charAt(0).toUpperCase()}${shownClause1.slice(1)}, ${connective} ${shownClause2}.`;

  const spotlightAnalysis = useMemo(() => {
    if (connective === 'but') {
      return {
        tone: 'rose' as const,
        headline: 'Spotlight erases the first half',
        detail:
          '"But" magnetically cancels whatever came before it. Whichever clause sits AFTER "but" becomes the emotional truth the listener remembers.',
      };
    }
    if (connective === 'and') {
      return {
        tone: 'indigo' as const,
        headline: 'Both realities stand side by side',
        detail:
          '"And" keeps both truths intact without fighting—lowering defensiveness because the listener feels heard while hearing your pivot.',
      };
    }
    return {
      tone: 'emerald' as const,
      headline: 'Softened opener → empowered landing',
      detail:
        '"Even though" acknowledges the first reality gently up front, then hands 100% of the closing momentum to the second clause.',
    };
  }, [connective]);

  const slantScore = useMemo(() => {
    const relevant = slantSelections.slice(0, activeSlots.length);
    if (relevant.length === 0) return 50;
    const sum = relevant.reduce(
      (acc, lvl) => acc + (lvl === 'positive' ? 100 : lvl === 'neutral' ? 55 : 15),
      0
    );
    return Math.round(sum / relevant.length);
  }, [slantSelections, activeSlots.length]);

  const assembledSlantSummary = useMemo(() => {
    const chosenWords = activeSlots.map((slot, idx) => {
      const level = slantSelections[idx] ?? 'positive';
      return slot[level];
    });
    if (chosenWords.length === 1) {
      return `Instead of a harsh label, frame it as "${chosenWords[0]}".`;
    }
    return `Reframed framing: ${chosenWords.map((w) => `"${w}"`).join(' · ')}.`;
  }, [activeSlots, slantSelections]);

  const MODE_TABS: Array<{
    id: ForgeMode;
    label: string;
    short: string;
    icon: React.ReactNode;
  }> = [
    { id: 'moves', label: '14 Moves', short: '14 Moves', icon: <Sparkles className="h-3.5 w-3.5" /> },
    { id: 'spotlight', label: 'Spotlight Switch', short: 'Spotlight', icon: <ArrowLeftRight className="h-3.5 w-3.5" /> },
    { id: 'slant', label: 'Slant Dial', short: 'Slant Dial', icon: <Sliders className="h-3.5 w-3.5" /> },
    { id: 'elevator', label: 'Heat Elevator', short: 'Elevator', icon: <Layers className="h-3.5 w-3.5" /> },
    { id: 'zoom', label: 'Zoom Matrix', short: 'Zoom', icon: <Wand2 className="h-3.5 w-3.5" /> },
  ];

  return (
    <div className="mx-auto w-full max-w-5xl space-y-5 pb-10">
      {/* ─── Studio Header & Scenario Carousel ─── */}
      <AtelierCard variant="hero" padding="lg" className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <SectionPill color="gold">
                <Hammer className="h-3.5 w-3.5" />
                The Word Forge
              </SectionPill>
              <SectionPill color="indigo">Interactive Sandbox</SectionPill>
            </div>
            <h1 className="font-editorial text-3xl leading-tight text-[#141624] sm:text-4xl dark:text-[#F5F2EB]">
              Shape Any Sentence Live
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-[#52576E] dark:text-[#C5CADB]">
              Pick an everyday tense moment—or type your own—then twist the
              connective, dial the wording, ride the altitude elevator, or apply
              any of the 14 Moves.
            </p>
          </div>

          <Button3D
            variant={isCustomMode ? 'gold' : 'neutral'}
            size="sm"
            onClick={() => {
              sound.playSwap();
              setIsCustomMode((prev) => !prev);
            }}
            className="shrink-0"
          >
            <Edit3 className="h-3.5 w-3.5" />
            <span>
              {isCustomMode ? 'Using Custom Sentence' : 'Enter Your Own Sentence'}
            </span>
          </Button3D>
        </div>

        {/* Scenario Carousel (6 Scenarios) */}
        <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
          {FORGE_SCENARIOS.map((scenario) => {
            const active = !isCustomMode && scenario.id === activeScenario.id;
            return (
              <button
                key={scenario.id}
                type="button"
                onClick={() => {
                  sound.playSwap();
                  setIsCustomMode(false);
                  setSelectedScenarioId(scenario.id);
                }}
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

        {/* Custom Sentence Editor Drawer */}
        <AnimatePresence initial={false}>
          {isCustomMode && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="space-y-3 rounded-2xl border border-amber-300/70 bg-amber-50/70 p-4 dark:border-amber-400/30 dark:bg-amber-400/10">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-code text-[11px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-200">
                    Custom Claim Builder · [A] → [B]
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsCustomMode(false)}
                    className="text-xs font-semibold text-[#52576E] underline hover:text-[#141624] dark:text-[#A4AAC0] dark:hover:text-[#F5F2EB]"
                  >
                    Back to presets
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
                  <label className="block md:col-span-5">
                    <span className="mb-1 block font-mono-code text-[10px] font-bold uppercase tracking-wider text-[#52576E] dark:text-[#C5CADB]">
                      Trigger / Fact [A]
                    </span>
                    <input
                      type="text"
                      value={customPartA}
                      onChange={(e) => setCustomPartA(e.target.value)}
                      placeholder="e.g. Because they pushed back on price,"
                      className="w-full rounded-xl border border-[#D8D0C0] bg-white px-3 py-2 text-sm text-[#141624] outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-[#343B52] dark:bg-[#141722] dark:text-[#F5F2EB]"
                    />
                  </label>

                  <label className="block md:col-span-2">
                    <span className="mb-1 block font-mono-code text-[10px] font-bold uppercase tracking-wider text-[#52576E] dark:text-[#C5CADB]">
                      Link
                    </span>
                    <input
                      type="text"
                      value={customConnector}
                      onChange={(e) => setCustomConnector(e.target.value)}
                      placeholder="it means"
                      className="w-full rounded-xl border border-[#D8D0C0] bg-white px-3 py-2 font-mono-code text-sm font-semibold text-[#141624] outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-[#343B52] dark:bg-[#141722] dark:text-[#F5F2EB]"
                    />
                  </label>

                  <label className="block md:col-span-5">
                    <span className="mb-1 block font-mono-code text-[10px] font-bold uppercase tracking-wider text-[#52576E] dark:text-[#C5CADB]">
                      Conclusion [B]
                    </span>
                    <input
                      type="text"
                      value={customPartB}
                      onChange={(e) => setCustomPartB(e.target.value)}
                      placeholder="e.g. they don't value my work"
                      className="w-full rounded-xl border border-[#D8D0C0] bg-white px-3 py-2 text-sm text-[#141624] outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-[#343B52] dark:bg-[#141722] dark:text-[#F5F2EB]"
                    />
                  </label>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-semibold text-[#52576E] dark:text-[#A4AAC0]">
                    Quick links:
                  </span>
                  {CONNECTOR_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        sound.playClick();
                        setCustomConnector(preset);
                      }}
                      className={`rounded-full border px-2.5 py-0.5 font-mono-code text-[11px] font-semibold transition-colors ${
                        customConnector === preset
                          ? 'border-indigo-500 bg-indigo-600 text-white'
                          : 'border-[#D8D0C0] bg-white text-[#52576E] hover:text-[#141624] dark:border-[#343B52] dark:bg-[#171A24] dark:text-[#A4AAC0]'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </AtelierCard>

      {/* ─── Active [A] ──(connector)──▶ [B] Editorial Display Card ─── */}
      <AtelierCard
        padding="md"
        className="border-indigo-200/80 bg-white dark:border-indigo-500/30 dark:bg-[#171A24]"
      >
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono-code text-[11px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
            Active Claim Equation · [A] ──({activeConnector || 'means'})──▶ [B]
          </span>
          <span className="rounded-full border border-[#E5DFD3] bg-[#F8F6F1] px-2.5 py-0.5 font-mono-code text-[10px] font-semibold text-[#52576E] dark:border-[#282D3E] dark:bg-[#1E2230] dark:text-[#A4AAC0]">
            {isCustomMode
              ? 'Custom Sentence'
              : activeScenario.beliefType === 'cause-effect'
              ? 'Cause → Effect'
              : 'Meaning Link (A = B)'}
          </span>
        </div>

        <div className="grid grid-cols-1 items-center gap-2.5 sm:grid-cols-[1fr_auto_1fr]">
          <div className="rounded-xl border border-indigo-200/70 bg-indigo-50/50 px-3.5 py-2.5 dark:border-indigo-500/30 dark:bg-indigo-500/10">
            <div className="font-mono-code text-[10px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
              [A] Trigger
            </div>
            <p className="mt-0.5 text-sm font-semibold text-[#141624] dark:text-[#F5F2EB]">
              {activePartA || 'Enter trigger idea...'}
            </p>
          </div>

          <div className="flex justify-center">
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-3 py-1 font-mono-code text-xs font-bold text-amber-800 dark:border-amber-400/35 dark:bg-amber-400/15 dark:text-amber-200">
              <span>──</span>
              <span>{activeConnector || 'means'}</span>
              <span>▶</span>
            </span>
          </div>

          <div className="rounded-xl border border-rose-200/70 bg-rose-50/50 px-3.5 py-2.5 dark:border-rose-500/30 dark:bg-rose-500/10">
            <div className="font-mono-code text-[10px] font-bold uppercase tracking-wider text-rose-700 dark:text-rose-300">
              [B] Assumed Conclusion
            </div>
            <p className="mt-0.5 text-sm font-semibold text-[#141624] dark:text-[#F5F2EB]">
              {activePartB || 'Enter conclusion...'}
            </p>
          </div>
        </div>
      </AtelierCard>

      {/* ─── 5 Tactile 3D Mode Pills ─── */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
        {MODE_TABS.map((tab) => {
          const active = mode === tab.id;
          return (
            <Button3D
              key={tab.id}
              variant={active ? 'primary' : 'neutral'}
              size="sm"
              fullWidth
              silent
              onClick={() => handleSwitchMode(tab.id)}
              className="whitespace-nowrap"
            >
              {tab.icon}
              <span className="hidden md:inline">{tab.label}</span>
              <span className="md:hidden">{tab.short}</span>
            </Button3D>
          );
        })}
      </div>

      {/* Live Save Toast */}
      <AnimatePresence>
        {savedToast && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="flex items-center justify-center gap-2 rounded-2xl border border-emerald-300 bg-emerald-50 px-4 py-2.5 text-sm font-bold text-emerald-800 shadow-sm dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-200"
          >
            <Check className="h-4 w-4" />
            <span>{savedToast}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ─── MODE WORKSPACE ─── */}
      <AnimatePresence mode="wait">
        {/* ═══ MODE 1: 14 MOVES ═══ */}
        {mode === 'moves' && (
          <motion.div
            key="mode-moves"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12"
          >
            {/* Move Deck Selector */}
            <AtelierCard padding="md" className="space-y-3 lg:col-span-5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono-code text-[11px] font-bold uppercase tracking-wider text-[#52576E] dark:text-[#A4AAC0]">
                  Select a Move (1–14)
                </span>
                <div className="inline-flex rounded-lg border border-[#E5DFD3] bg-[#F8F6F1] p-0.5 dark:border-[#282D3E] dark:bg-[#141722]">
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      setDeckLayout('quadrant');
                    }}
                    className={`rounded-md px-2 py-0.5 text-[11px] font-bold transition-colors ${
                      deckLayout === 'quadrant'
                        ? 'bg-white text-[#141624] shadow-xs dark:bg-[#23283A] dark:text-[#F5F2EB]'
                        : 'text-[#52576E] dark:text-[#A4AAC0]'
                    }`}
                  >
                    Quadrants
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      setDeckLayout('numbered');
                    }}
                    className={`rounded-md px-2 py-0.5 text-[11px] font-bold transition-colors ${
                      deckLayout === 'numbered'
                        ? 'bg-white text-[#141624] shadow-xs dark:bg-[#23283A] dark:text-[#F5F2EB]'
                        : 'text-[#52576E] dark:text-[#A4AAC0]'
                    }`}
                  >
                    1–14
                  </button>
                </div>
              </div>

              {deckLayout === 'quadrant' ? (
                <div className="space-y-3">
                  {QUADRANTS.map((q) => {
                    const qAccent = ACCENT_STYLES[q.color];
                    return (
                      <div key={q.id} className="space-y-1.5">
                        <div
                          className={`font-mono-code text-[10px] font-bold uppercase tracking-wider ${qAccent.text}`}
                        >
                          {q.title}
                        </div>
                        <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 lg:grid-cols-1">
                          {q.moveIds.map((id) => {
                            const m = MOVE_MAP[id];
                            if (!m) return null;
                            const isSel = m.id === selectedMove.id;
                            const mAccent = ACCENT_STYLES[m.color];
                            return (
                              <button
                                key={m.id}
                                type="button"
                                onClick={() => {
                                  sound.playClick();
                                  setSelectedMoveId(m.id);
                                }}
                                className={`flex w-full items-center gap-2.5 rounded-xl border px-2.5 py-2 text-left transition-all ${
                                  isSel
                                    ? `${mAccent.bg} ${mAccent.border} ring-2 ${mAccent.ring}`
                                    : 'border-[#E5DFD3] bg-[#FCFBF8] hover:border-[#CFC5B2] dark:border-[#282D3E] dark:bg-[#141722] dark:hover:border-[#3D4560]'
                                }`}
                              >
                                <span
                                  className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border ${
                                    isSel
                                      ? `${mAccent.pill} border-transparent`
                                      : mAccent.badge
                                  }`}
                                >
                                  <PatternGlyph patternId={m.id} size={15} />
                                </span>
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center justify-between gap-1">
                                    <span className="truncate text-xs font-bold text-[#141624] dark:text-[#F5F2EB]">
                                      {m.name}
                                    </span>
                                    <span className="font-mono-code text-[10px] text-[#52576E] dark:text-[#A4AAC0]">
                                      #{m.number}
                                    </span>
                                  </div>
                                  <div className="truncate text-[11px] text-[#52576E] dark:text-[#A4AAC0]">
                                    {m.shapeLabel}
                                  </div>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-1.5">
                  {FRAME_MOVES.map((m) => {
                    const isSel = m.id === selectedMove.id;
                    const mAccent = ACCENT_STYLES[m.color];
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          sound.playClick();
                          setSelectedMoveId(m.id);
                        }}
                        className={`flex items-center gap-2 rounded-xl border px-2.5 py-2 text-left transition-all ${
                          isSel
                            ? `${mAccent.bg} ${mAccent.border} ring-2 ${mAccent.ring}`
                            : 'border-[#E5DFD3] bg-[#FCFBF8] hover:border-[#CFC5B2] dark:border-[#282D3E] dark:bg-[#141722] dark:hover:border-[#3D4560]'
                        }`}
                      >
                        <span
                          className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border ${
                            isSel
                              ? `${mAccent.pill} border-transparent`
                              : mAccent.badge
                          }`}
                        >
                          <PatternGlyph patternId={m.id} size={13} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-xs font-bold text-[#141624] dark:text-[#F5F2EB]">
                            {m.number}. {m.shortName}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </AtelierCard>

            {/* Right Forge Anvil */}
            <div className="space-y-4 lg:col-span-7">
              <AtelierCard variant="hero" padding="lg" className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span
                      className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${activeMoveAccent.pill}`}
                    >
                      <PatternGlyph patternId={selectedMove.id} size={24} />
                    </span>
                    <div>
                      <SectionPill color={selectedMove.color}>
                        Move #{selectedMove.number} · {selectedMove.shapeLabel}
                      </SectionPill>
                      <h2 className="mt-1 font-editorial text-3xl leading-none text-[#141624] dark:text-[#F5F2EB]">
                        {selectedMove.name}
                      </h2>
                    </div>
                  </div>
                </div>

                {/* Live BeliefTransformDiagram */}
                <BeliefTransformDiagram
                  partA={activePartA}
                  connector={activeConnector}
                  partB={activePartB}
                  patternId={selectedMove.id}
                  patternName={selectedMove.name}
                  shapeLabel={selectedMove.shapeLabel}
                  accentColor={selectedMove.color}
                />

                {/* Model Reframe Output */}
                <div
                  className={`rounded-2xl border p-4 ${activeMoveAccent.bg} ${activeMoveAccent.border}`}
                >
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <span
                      className={`font-mono-code text-[10px] font-bold uppercase tracking-wider ${activeMoveAccent.textStrong}`}
                    >
                      {isCustomMode
                        ? 'Suggested Pattern Scaffold'
                        : `Studio Model Comeback · ${activeScenario.title}`}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        sound.playClick();
                        setDraftReframe(modelMoveReframe);
                      }}
                      className="rounded-lg border border-black/10 bg-white/80 px-2.5 py-1 text-[11px] font-bold text-[#141624] hover:bg-white dark:border-white/15 dark:bg-[#171A24] dark:text-[#F5F2EB]"
                    >
                      Load into Editor
                    </button>
                  </div>
                  <p className="text-sm font-medium leading-relaxed text-[#141624] dark:text-[#F5F2EB]">
                    “{modelMoveReframe}”
                  </p>
                  <p className="mt-2 text-xs text-[#52576E] dark:text-[#C5CADB]">
                    <strong>Key question:</strong> {selectedMove.keyQuestion}
                  </p>
                </div>

                {/* User Composer + Insert Formula + Lock In Reframe (+35 XP) */}
                <div className="space-y-3 rounded-2xl border border-[#E5DFD3] bg-white p-4 dark:border-[#282D3E] dark:bg-[#141722]">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono-code text-[11px] font-bold uppercase tracking-wider text-[#141624] dark:text-[#F5F2EB]">
                      Forge Your Own Comeback
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        sound.playSwap();
                        setDraftReframe(selectedMove.formulaTemplate);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-700 hover:bg-indigo-100 dark:border-indigo-500/35 dark:bg-indigo-500/15 dark:text-indigo-200 dark:hover:bg-indigo-500/25"
                    >
                      <Wand2 className="h-3.5 w-3.5" />
                      Insert Formula
                    </button>
                  </div>

                  <textarea
                    rows={3}
                    value={draftReframe}
                    onChange={(e) => setDraftReframe(e.target.value)}
                    placeholder={`Write your ${selectedMove.name} comeback in your own natural voice...`}
                    className="w-full resize-none rounded-xl border border-[#D8D0C0] bg-[#FCFBF8] px-3.5 py-2.5 text-sm leading-relaxed text-[#141624] outline-none placeholder:text-[#7A8098] focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 dark:border-[#2F364C] dark:bg-[#10131C] dark:text-[#F5F2EB] dark:placeholder:text-[#6E7590] dark:focus:border-indigo-400"
                  />

                  <input
                    type="text"
                    value={draftNotes}
                    onChange={(e) => setDraftNotes(e.target.value)}
                    placeholder="Optional note (e.g. 'Use in client pricing call')"
                    className="w-full rounded-xl border border-[#E5DFD3] bg-[#FCFBF8] px-3.5 py-2 text-xs text-[#141624] outline-none placeholder:text-[#7A8098] focus:border-indigo-500 dark:border-[#282D3E] dark:bg-[#10131C] dark:text-[#F5F2EB]"
                  />

                  <Button3D
                    variant="emerald"
                    size="lg"
                    fullWidth
                    disabled={!draftReframe.trim() || saving}
                    onClick={async () => {
                      await handleSaveToArsenal(
                        draftReframe,
                        selectedMove.id,
                        35,
                        draftNotes
                      );
                      setDraftReframe('');
                      setDraftNotes('');
                    }}
                  >
                    <Flame className="h-4 w-4" />
                    <span>
                      {saving ? 'Locking In...' : 'Lock In Reframe (+35 XP)'}
                    </span>
                  </Button3D>
                </div>
              </AtelierCard>
            </div>
          </motion.div>
        )}

        {/* ═══ MODE 2: SPOTLIGHT SWITCH ═══ */}
        {mode === 'spotlight' && (
          <motion.div
            key="mode-spotlight"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
          >
            <AtelierCard variant="hero" padding="lg" className="space-y-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <SectionPill color="indigo">
                    <ArrowLeftRight className="h-3.5 w-3.5" />
                    Spotlight Switch
                  </SectionPill>
                  <h2 className="mt-1.5 font-editorial text-3xl text-[#141624] dark:text-[#F5F2EB]">
                    Feel How One Linking Word Shifts Attention
                  </h2>
                  <p className="mt-1 text-sm text-[#52576E] dark:text-[#C5CADB]">
                    Toggle the connector and flip the clause order to hear which
                    half keeps the emotional spotlight.
                  </p>
                </div>

                <Button3D
                  variant="gold"
                  size="sm"
                  onClick={() => {
                    sound.playSwap();
                    setClausesFlipped((prev) => !prev);
                  }}
                >
                  <ArrowLeftRight className="h-4 w-4" />
                  <span>Flip Clause Order</span>
                </Button3D>
              </div>

              {/* Connective Selector */}
              <div className="grid grid-cols-3 gap-2.5">
                {(['but', 'and', 'even though'] as ConnectiveKey[]).map(
                  (conn) => {
                    const active = connective === conn;
                    return (
                      <Button3D
                        key={conn}
                        variant={
                          active
                            ? conn === 'but'
                              ? 'rose'
                              : conn === 'and'
                              ? 'primary'
                              : 'emerald'
                            : 'neutral'
                        }
                        size="md"
                        fullWidth
                        silent
                        onClick={() => {
                          sound.playSwap();
                          setConnective(conn);
                        }}
                      >
                        <span className="font-mono-code lowercase">
                          “{conn}”
                        </span>
                      </Button3D>
                    );
                  }
                )}
              </div>

              {/* Live Illuminated Sentence Stage */}
              <div className="rounded-2xl border border-[#D8D0C0] bg-white p-5 shadow-xs dark:border-[#2C3348] dark:bg-[#121520]">
                <div className="mb-2 flex items-center justify-between gap-2 font-mono-code text-[10px] font-bold uppercase tracking-wider text-[#52576E] dark:text-[#A4AAC0]">
                  <span>Live Spoken Output</span>
                  <span>
                    {clausesFlipped ? 'Order: B → A (Flipped)' : 'Order: A → B'}
                  </span>
                </div>

                <p className="font-editorial text-2xl leading-snug text-[#141624] sm:text-3xl dark:text-[#F5F2EB]">
                  {connective === 'even though' && (
                    <span className="mr-1.5 inline-block rounded-lg bg-emerald-100 px-2 py-0.5 font-mono-code text-base font-bold text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200">
                      Even though
                    </span>
                  )}
                  <span
                    className={`transition-opacity duration-300 ${
                      connective === 'but'
                        ? 'opacity-45 line-through decoration-rose-400/70'
                        : connective === 'even though'
                        ? 'opacity-75'
                        : 'opacity-100'
                    }`}
                  >
                    {shownClause1}
                  </span>
                  {connective !== 'even though' ? (
                    <span
                      className={`mx-2 inline-block rounded-lg px-2 py-0.5 font-mono-code text-base font-bold ${
                        connective === 'but'
                          ? 'bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-200'
                          : 'bg-indigo-100 text-indigo-800 dark:bg-indigo-500/20 dark:text-indigo-200'
                      }`}
                    >
                      {connective}
                    </span>
                  ) : (
                    <span>, </span>
                  )}
                  <span className="rounded-md bg-amber-100/70 px-1 text-[#141624] dark:bg-amber-400/15 dark:text-[#F5F2EB]">
                    {shownClause2}.
                  </span>
                </p>
              </div>

              {/* Coaching Readout */}
              <div
                className={`rounded-2xl border p-4 ${ACCENT_STYLES[spotlightAnalysis.tone].bg} ${ACCENT_STYLES[spotlightAnalysis.tone].border}`}
              >
                <div
                  className={`text-sm font-bold ${ACCENT_STYLES[spotlightAnalysis.tone].textStrong}`}
                >
                  {spotlightAnalysis.headline}
                </div>
                <p className="mt-1 text-sm leading-relaxed text-[#141624] dark:text-[#F5F2EB]">
                  {spotlightAnalysis.detail}
                </p>
              </div>

              <div className="flex justify-end">
                <Button3D
                  variant="emerald"
                  size="md"
                  disabled={saving}
                  onClick={() =>
                    handleSaveToArsenal(
                      spotlightSentence,
                      'redefining',
                      20,
                      `Spotlight Switch ("${connective}")`
                    )
                  }
                >
                  <Bookmark className="h-4 w-4" />
                  <span>Save Spotlight Sentence (+20 XP)</span>
                </Button3D>
              </div>
            </AtelierCard>
          </motion.div>
        )}

        {/* ═══ MODE 3: SLANT DIAL ═══ */}
        {mode === 'slant' && (
          <motion.div
            key="mode-slant"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
          >
            <AtelierCard variant="hero" padding="lg" className="space-y-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <SectionPill color="gold">
                    <Sliders className="h-3.5 w-3.5" />
                    Slant Dial · 3-Tone Word Shifter
                  </SectionPill>
                  <h2 className="mt-1.5 font-editorial text-3xl text-[#141624] dark:text-[#F5F2EB]">
                    Dial Emotional Heat Without Changing the Facts
                  </h2>
                  <p className="mt-1 text-sm text-[#52576E] dark:text-[#C5CADB]">
                    Every loaded word carries a hidden emotional slant. Shift
                    each slot across Harsh, Neutral, and Empowering tones.
                  </p>
                </div>

                {/* Emotional Temperature Gauge */}
                <div className="min-w-[170px] rounded-2xl border border-[#E5DFD3] bg-white p-3 dark:border-[#282D3E] dark:bg-[#141722]">
                  <div className="mb-1 flex items-center justify-between font-mono-code text-[10px] font-bold uppercase tracking-wider text-[#52576E] dark:text-[#A4AAC0]">
                    <span>Clarity Tone</span>
                    <span>{slantScore}%</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#ECE6D9] dark:bg-[#24293B]">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        slantScore >= 75
                          ? 'bg-emerald-500'
                          : slantScore >= 45
                          ? 'bg-indigo-500'
                          : 'bg-rose-500'
                      }`}
                      style={{ width: `${slantScore}%` }}
                    />
                  </div>
                </div>
              </div>

              {isCustomMode && (
                <div className="grid grid-cols-1 gap-2.5 rounded-2xl border border-[#E5DFD3] bg-[#F8F6F1] p-3.5 sm:grid-cols-3 dark:border-[#282D3E] dark:bg-[#141722]">
                  <label className="block">
                    <span className="mb-1 block font-mono-code text-[10px] font-bold uppercase text-rose-600 dark:text-rose-300">
                      Harsh Word
                    </span>
                    <input
                      value={customSlotNeg}
                      onChange={(e) => setCustomSlotNeg(e.target.value)}
                      className="w-full rounded-lg border border-[#D8D0C0] bg-white px-2.5 py-1.5 text-xs text-[#141624] dark:border-[#2F364C] dark:bg-[#10131C] dark:text-[#F5F2EB]"
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1 block font-mono-code text-[10px] font-bold uppercase text-indigo-600 dark:text-indigo-300">
                      Neutral Word
                    </span>
                    <input
                      value={customSlotNeu}
                      onChange={(e) => setCustomSlotNeu(e.target.value)}
                      className="w-full rounded-lg border border-[#D8D0C0] bg-white px-2.5 py-1.5 text-xs text-[#141624] dark:border-[#2F364C] dark:bg-[#10131C] dark:text-[#F5F2EB]"
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1 block font-mono-code text-[10px] font-bold uppercase text-emerald-600 dark:text-emerald-300">
                      Empowering Word
                    </span>
                    <input
                      value={customSlotPos}
                      onChange={(e) => setCustomSlotPos(e.target.value)}
                      className="w-full rounded-lg border border-[#D8D0C0] bg-white px-2.5 py-1.5 text-xs text-[#141624] dark:border-[#2F364C] dark:bg-[#10131C] dark:text-[#F5F2EB]"
                    />
                  </label>
                </div>
              )}

              {/* Interactive Slot Dials */}
              <div className="space-y-3">
                {activeSlots.map((slot, slotIdx) => {
                  const chosen = slantSelections[slotIdx] ?? 'positive';
                  return (
                    <div
                      key={slot.label}
                      className="rounded-2xl border border-[#E5DFD3] bg-white p-4 dark:border-[#282D3E] dark:bg-[#141722]"
                    >
                      <div className="mb-2.5 flex items-center justify-between gap-2">
                        <span className="font-mono-code text-[11px] font-bold uppercase tracking-wider text-[#52576E] dark:text-[#A4AAC0]">
                          Dial {slotIdx + 1} · {slot.label}
                        </span>
                        <SectionPill
                          color={
                            chosen === 'positive'
                              ? 'emerald'
                              : chosen === 'neutral'
                              ? 'indigo'
                              : 'rose'
                          }
                        >
                          {chosen === 'positive'
                            ? 'Empowering'
                            : chosen === 'neutral'
                            ? 'Neutral'
                            : 'Harsh'}
                        </SectionPill>
                      </div>

                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                        {(
                          [
                            {
                              key: 'negative' as const,
                              label: 'Harsh',
                              text: slot.negative,
                              color: 'rose' as const,
                            },
                            {
                              key: 'neutral' as const,
                              label: 'Neutral',
                              text: slot.neutral,
                              color: 'indigo' as const,
                            },
                            {
                              key: 'positive' as const,
                              label: 'Empowering',
                              text: slot.positive,
                              color: 'emerald' as const,
                            },
                          ] as const
                        ).map((opt) => {
                          const isSel = chosen === opt.key;
                          const token = ACCENT_STYLES[opt.color];
                          return (
                            <button
                              key={opt.key}
                              type="button"
                              onClick={() => {
                                sound.playSwap();
                                setSlantSelections((prev) => {
                                  const next = [...prev];
                                  next[slotIdx] = opt.key;
                                  return next;
                                });
                              }}
                              className={`rounded-xl border p-3 text-left transition-all ${
                                isSel
                                  ? `${token.bg} ${token.border} ring-2 ${token.ring}`
                                  : 'border-[#E5DFD3] bg-[#FCFBF8] hover:border-[#CFC5B2] dark:border-[#282D3E] dark:bg-[#10131C] dark:hover:border-[#3D4560]'
                              }`}
                            >
                              <div
                                className={`font-mono-code text-[10px] font-bold uppercase tracking-wider ${token.text}`}
                              >
                                {opt.label}
                              </div>
                              <div className="mt-1 text-sm font-bold text-[#141624] dark:text-[#F5F2EB]">
                                “{opt.text}”
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Live Synthesized Output */}
              <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/70 p-4 dark:border-emerald-500/30 dark:bg-emerald-500/10">
                <div className="font-mono-code text-[10px] font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-200">
                  Active Word-Slant Lineup
                </div>
                <p className="mt-1 text-sm font-semibold text-[#141624] dark:text-[#F5F2EB]">
                  {assembledSlantSummary}
                </p>
              </div>

              <div className="flex justify-end">
                <Button3D
                  variant="emerald"
                  size="md"
                  disabled={saving}
                  onClick={() =>
                    handleSaveToArsenal(
                      assembledSlantSummary,
                      'redefining',
                      20,
                      'Word-Slant Dial'
                    )
                  }
                >
                  <Bookmark className="h-4 w-4" />
                  <span>Save Slant Shift (+20 XP)</span>
                </Button3D>
              </div>
            </AtelierCard>
          </motion.div>
        )}

        {/* ═══ MODE 4: HEAT ELEVATOR ═══ */}
        {mode === 'elevator' && (
          <motion.div
            key="mode-elevator"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
          >
            <AtelierCard variant="hero" padding="lg" className="space-y-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <SectionPill color="violet">
                    <Layers className="h-3.5 w-3.5" />
                    Heat Elevator · 6-Floor Altitude Ladder
                  </SectionPill>
                  <h2 className="mt-1.5 font-editorial text-3xl text-[#141624] dark:text-[#F5F2EB]">
                    Ride Up to Unite, or Drop Down to Cool Heat
                  </h2>
                  <p className="mt-1 text-sm text-[#52576E] dark:text-[#C5CADB]">
                    Arguments catch fire when criticism hits Floor 5 (Identity).
                    Step down to Behavior to solve calmly, or rise to Purpose to
                    rally everyone.
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <Button3D
                    variant="neutral"
                    size="sm"
                    disabled={activeFloor >= 6}
                    onClick={() => {
                      sound.playSwap();
                      setActiveFloor((f) => Math.min(6, f + 1));
                    }}
                  >
                    <ArrowUp className="h-4 w-4" />
                    <span>Up</span>
                  </Button3D>
                  <Button3D
                    variant="neutral"
                    size="sm"
                    disabled={activeFloor <= 1}
                    onClick={() => {
                      sound.playSwap();
                      setActiveFloor((f) => Math.max(1, f - 1));
                    }}
                  >
                    <ArrowDown className="h-4 w-4" />
                    <span>Down</span>
                  </Button3D>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-12">
                {/* 6-Floor Visual Shaft (Floor 6 top → Floor 1 bottom) */}
                <div className="space-y-2 md:col-span-5">
                  {[...activeFloors].reverse().map((fl) => {
                    const fNum = fl.floor ?? 1;
                    const active = fNum === activeFloor;
                    const floorColor =
                      fNum >= 5
                        ? 'gold'
                        : fNum >= 3
                        ? 'violet'
                        : 'emerald';
                    const token = ACCENT_STYLES[floorColor];
                    return (
                      <button
                        key={fNum}
                        type="button"
                        onClick={() => {
                          sound.playSwap();
                          setActiveFloor(fNum);
                        }}
                        className={`flex w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-all ${
                          active
                            ? `${token.bg} ${token.border} ring-2 ${token.ring}`
                            : 'border-[#E5DFD3] bg-white hover:border-[#CFC5B2] dark:border-[#282D3E] dark:bg-[#141722] dark:hover:border-[#3D4560]'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`inline-flex h-7 w-7 items-center justify-center rounded-lg font-mono-code text-xs font-extrabold ${
                              active ? token.pill : token.badge
                            }`}
                          >
                            F{fNum}
                          </span>
                          <span className="text-sm font-bold text-[#141624] dark:text-[#F5F2EB]">
                            {fl.level}
                          </span>
                        </div>
                        {active && (
                          <span
                            className={`font-mono-code text-[10px] font-bold uppercase ${token.textStrong}`}
                          >
                            Active
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Selected Floor Readout */}
                <div className="flex flex-col justify-between space-y-4 rounded-2xl border border-[#E5DFD3] bg-white p-5 md:col-span-7 dark:border-[#282D3E] dark:bg-[#141722]">
                  <div className="space-y-3">
                    <SectionPill
                      color={
                        activeFloor >= 5
                          ? 'gold'
                          : activeFloor >= 3
                          ? 'violet'
                          : 'emerald'
                      }
                    >
                      {selectedFloorObj.label}
                    </SectionPill>

                    <h3 className="font-editorial text-2xl text-[#141624] sm:text-3xl dark:text-[#F5F2EB]">
                      “{selectedFloorObj.reframe}”
                    </h3>

                    <div className="rounded-xl border border-[#E5DFD3] bg-[#F8F6F1] p-3.5 dark:border-[#282D3E] dark:bg-[#10131C]">
                      <div className="font-mono-code text-[10px] font-bold uppercase tracking-wider text-[#52576E] dark:text-[#A4AAC0]">
                        {FLOOR_COACHING[activeFloor]?.title}
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-[#52576E] dark:text-[#C5CADB]">
                        {FLOOR_COACHING[activeFloor]?.cue}
                      </p>
                    </div>
                  </div>

                  <Button3D
                    variant="emerald"
                    size="md"
                    fullWidth
                    disabled={saving}
                    onClick={() =>
                      handleSaveToArsenal(
                        selectedFloorObj.reframe,
                        activeFloor >= 4 ? 'chunk-up' : 'chunk-down',
                        20,
                        `Heat Elevator · ${selectedFloorObj.label}`
                      )
                    }
                  >
                    <Bookmark className="h-4 w-4" />
                    <span>Save Floor {activeFloor} Reframe (+20 XP)</span>
                  </Button3D>
                </div>
              </div>
            </AtelierCard>
          </motion.div>
        )}

        {/* ═══ MODE 5: ZOOM MATRIX ═══ */}
        {mode === 'zoom' && (
          <motion.div
            key="mode-zoom"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
          >
            <AtelierCard variant="hero" padding="lg" className="space-y-5">
              <div>
                <SectionPill color="indigo">
                  <Wand2 className="h-3.5 w-3.5" />
                  Zoom Matrix · 3 Directions of Thought
                </SectionPill>
                <h2 className="mt-1.5 font-editorial text-3xl text-[#141624] dark:text-[#F5F2EB]">
                  Ascend ↑ · Shatter ↓ · Mirror Leap ↔
                </h2>
                <p className="mt-1 text-sm text-[#52576E] dark:text-[#C5CADB]">
                  When a conversation stalls at the current level, shift
                  altitude—up to a bigger principle, down to a specific piece,
                  or sideways into an unmistakable analogy.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {(
                  [
                    {
                      dir: 'up' as const,
                      moveId: 'chunk-up',
                      label: 'Ascend ↑',
                      subtitle: 'Zoom up to a bigger shared principle',
                      color: 'indigo' as const,
                    },
                    {
                      dir: 'down' as const,
                      moveId: 'chunk-down',
                      label: 'Shatter ↓',
                      subtitle: 'Break vague claims into concrete specifics',
                      color: 'emerald' as const,
                    },
                    {
                      dir: 'sideways' as const,
                      moveId: 'analogy',
                      label: 'Mirror Leap ↔',
                      subtitle: 'Shift sideways to an everyday parallel',
                      color: 'gold' as const,
                    },
                  ] as const
                ).map((item) => {
                  const active = zoomDir === item.dir;
                  const token = ACCENT_STYLES[item.color];
                  return (
                    <button
                      key={item.dir}
                      type="button"
                      onClick={() => {
                        sound.playSwap();
                        setZoomDir(item.dir);
                      }}
                      className={`rounded-2xl border p-4 text-left transition-all ${
                        active
                          ? `${token.bg} ${token.border} ring-2 ${token.ring}`
                          : 'border-[#E5DFD3] bg-white hover:border-[#CFC5B2] dark:border-[#282D3E] dark:bg-[#141722] dark:hover:border-[#3D4560]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`inline-flex h-9 w-9 items-center justify-center rounded-xl ${
                            active ? token.pill : token.badge
                          }`}
                        >
                          <PatternGlyph patternId={item.moveId} size={18} />
                        </span>
                        <div>
                          <div className="text-sm font-extrabold text-[#141624] dark:text-[#F5F2EB]">
                            {item.label}
                          </div>
                          <div className="text-[11px] text-[#52576E] dark:text-[#A4AAC0]">
                            {item.subtitle}
                          </div>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Active Zoom Output Card */}
              <div className="rounded-2xl border border-indigo-200/80 bg-white p-5 dark:border-indigo-500/35 dark:bg-[#141722]">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <SectionPill
                    color={
                      zoomDir === 'up'
                        ? 'indigo'
                        : zoomDir === 'down'
                        ? 'emerald'
                        : 'gold'
                    }
                  >
                    {zoomDir === 'up'
                      ? 'Ascend ↑ · Bigger Category'
                      : zoomDir === 'down'
                      ? 'Shatter ↓ · Concrete Specifics'
                      : 'Mirror Leap ↔ · Sideways Story'}
                  </SectionPill>
                </div>

                <p className="font-editorial text-2xl leading-snug text-[#141624] sm:text-3xl dark:text-[#F5F2EB]">
                  “{activeZoom[zoomDir]}”
                </p>

                <div className="mt-4 flex justify-end">
                  <Button3D
                    variant="emerald"
                    size="md"
                    disabled={saving}
                    onClick={() =>
                      handleSaveToArsenal(
                        activeZoom[zoomDir],
                        zoomDir === 'up'
                          ? 'chunk-up'
                          : zoomDir === 'down'
                          ? 'chunk-down'
                          : 'analogy',
                        20,
                        `Zoom Matrix (${zoomDir})`
                      )
                    }
                  >
                    <Bookmark className="h-4 w-4" />
                    <span>Save to Arsenal (+20 XP)</span>
                  </Button3D>
                </div>
              </div>
            </AtelierCard>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ─── THE ARSENAL (Saved Custom Reframes) ─── */}
      <AtelierCard padding="lg" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <SectionPill color="gold">
                <Bookmark className="h-3.5 w-3.5" />
                The Arsenal
              </SectionPill>
              <span className="font-mono-code text-xs font-bold text-[#52576E] dark:text-[#A4AAC0]">
                {arsenal.length} saved
              </span>
            </div>
            <h2 className="mt-1 font-editorial text-2xl text-[#141624] dark:text-[#F5F2EB]">
              Your Personal Comeback Vault
            </h2>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5DFD3] bg-[#F8F6F1] px-3 py-1 text-[11px] font-semibold text-[#52576E] dark:border-[#282D3E] dark:bg-[#1E2230] dark:text-[#A4AAC0]">
            {isAuthenticated ? (
              <>
                <Cloud className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                Synced to Cloud
              </>
            ) : (
              <>
                <HardDrive className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                Saved Locally (Sign in to sync)
              </>
            )}
          </span>
        </div>

        {arsenalLoading ? (
          <div className="rounded-2xl border border-dashed border-[#D8D0C0] p-6 text-center text-sm text-[#52576E] dark:border-[#2E354B] dark:text-[#A4AAC0]">
            Loading your saved comebacks...
          </div>
        ) : arsenal.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#D8D0C0] bg-[#FAF8F3] p-6 text-center dark:border-[#2E354B] dark:bg-[#141722]">
            <p className="text-sm font-semibold text-[#141624] dark:text-[#F5F2EB]">
              Your Arsenal is ready for its first comeback.
            </p>
            <p className="mt-1 text-xs text-[#52576E] dark:text-[#A4AAC0]">
              Write a reframe above and click “Lock In Reframe (+35 XP)” to save
              it here for real-world conversations.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {arsenal.map((item) => {
              const move = MOVE_MAP[item.patternId];
              const mAccent =
                ACCENT_STYLES[move?.color ?? 'indigo'] ?? ACCENT_STYLES.indigo;
              return (
                <div
                  key={item.id}
                  className="flex flex-col justify-between rounded-2xl border border-[#E5DFD3] bg-[#FCFBF8] p-4 dark:border-[#282D3E] dark:bg-[#141722]"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${mAccent.badge}`}
                      >
                        <PatternGlyph
                          patternId={item.patternId}
                          size={13}
                        />
                        {move?.name ?? 'Frame Move'}
                      </span>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleCopyArsenalItem(item)}
                          className="rounded-lg p-1.5 text-[#52576E] hover:bg-black/5 hover:text-[#141624] dark:text-[#A4AAC0] dark:hover:bg-white/10 dark:hover:text-[#F5F2EB]"
                          aria-label="Copy comeback"
                        >
                          {copiedArsenalId === item.id ? (
                            <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteArsenalItem(item.id)}
                          className="rounded-lg p-1.5 text-[#52576E] hover:bg-rose-50 hover:text-rose-600 dark:text-[#A4AAC0] dark:hover:bg-rose-500/15 dark:hover:text-rose-400"
                          aria-label="Delete saved comeback"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <p className="text-xs text-[#52576E] dark:text-[#A4AAC0]">
                      <span className="font-semibold">Claim: </span>
                      “{item.belief}”
                    </p>
                    <p className="text-sm font-semibold leading-relaxed text-[#141624] dark:text-[#F5F2EB]">
                      “{item.reframe}”
                    </p>
                    {item.notes && (
                      <p className="text-[11px] italic text-[#52576E] dark:text-[#A4AAC0]">
                        Note: {item.notes}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </AtelierCard>
    </div>
  );
};
