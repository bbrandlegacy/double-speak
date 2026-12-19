import React, { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Cpu,
  Eye,
  Flame,
  Lock,
  Radio,
  RotateCcw,
  Send,
  Shield,
  Sparkles,
  Swords,
  Trophy,
  Unlock,
  XCircle,
  Zap,
} from 'lucide-react';
import { BOSS_ENCOUNTERS, REFLEX_DRILLS } from '../../data/crucibleData';
import { MOVE_MAP } from '../../data/moves';
import { enqueueProxmoxSpar, pollProxmoxSparStatus } from '../../lib/api';
import { sound } from '../../lib/sound';
import {
  ACCENT_STYLES,
  AtelierCard,
  Button3D,
  SectionPill,
} from '../ui/Primitives';
import { PatternGlyph } from '../ui/PatternGlyph';
import type { BossEncounter, BossMoveOption } from '../../types/game';

export interface CrucibleViewProps {
  userLevel: number;
  graduated: boolean;
  bossesDefeated: string[];
  proxmoxConnected: boolean;
  onGainXp: (xp: number, moveId?: string, label?: string) => void;
  onRecordAnswer: (correct: boolean, moveId?: string) => void;
  onBossDefeated: (bossId: string, xp: number) => void;
}

type CrucibleMode = 'reflex' | 'duels';

interface SparMessage {
  id: string;
  role: 'boss' | 'player';
  text: string;
  detectedMoveId?: string;
  detectedMoveName?: string;
  frameScore?: number;
  damage?: number;
  coachingTip?: string;
  source?: 'proxmox' | 'local-engine';
}

function deterministicShuffle<T>(items: T[], seedStr: string): T[] {
  const arr = [...items];
  let seed = 0;
  for (let i = 0; i < seedStr.length; i += 1) {
    seed = (seed * 31 + seedStr.charCodeAt(i)) >>> 0;
  }
  for (let i = arr.length - 1; i > 0; i -= 1) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const j = seed % (i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

const SOVEREIGN_OPENINGS = [
  {
    id: 'real-pressure',
    label: 'Pressure Test',
    prompt:
      'You’ve drilled tidy moves in a calm app—yet the moment a room gets loud or a client pushes hard, people freeze and snap back to old habits. Why should anyone believe this actually holds under pressure?',
  },
  {
    id: 'price-wall',
    label: 'Boardroom Pushback',
    prompt:
      'Let’s be blunt: your plan costs 30% more and asks my team to change how we’ve worked for five years. Why would I risk my quarter on an unproven pitch?',
  },
  {
    id: 'double-bind',
    label: 'Self-Sealing Trap',
    prompt:
      'If you push back on my critique, you prove you’re defensive—and if you stay quiet, you admit I’m right. Your move, strategist.',
  },
];

const SOVEREIGN_ESCALATIONS = [
  'Sharp pivot—yet words are cheap when the stakes are real. What happens when the other side refuses to play fair and keeps raising their voice?',
  'Impressive composure. Still, isn’t reframing just a polished way to spin uncomfortable facts instead of owning real accountability?',
  'You’re adapting fast. Here’s the harder test: what if the person across from you says “I’ve been burned three times before—I’m never trusting a new pitch again”?',
  'Final pressure check: I can decide right now to disagree with whatever you say next just to prove stubborn frames never budge. How do you answer that?',
  'Well played—you refused every single trap without losing warmth or clarity.',
];

interface LocalSparEvaluation {
  detectedMoveId: string;
  detectedMoveName: string;
  frameScore: number;
  damage: number;
  coachingTip: string;
  adversaryReply: string;
}

function evaluateLocalSparTurn(
  userText: string,
  usedMoves: string[],
  turnNumber: number
): LocalSparEvaluation {
  const lower = userText.toLowerCase();

  const patterns: Array<{ id: string; regex: RegExp }> = [
    {
      id: 'apply-to-self',
      regex:
        /\b(own rule|your own|by that logic|by that standard|should i trust|disagree with this|yourself|contradict)\b/,
    },
    {
      id: 'meta-frame',
      regex:
        /\b(notice how|step back|this frame|rigged|catch-22|the loop|game|setup|why you're framing|pattern)\b/,
    },
    {
      id: 'hierarchy-of-criteria',
      regex:
        /\b(matters even more|more important|outweigh|above|worth|higher priority|matters deeply|yet .* matters)\b/,
    },
    {
      id: 'counter-example',
      regex:
        /\b(remember when|even once|exception|what about|didn't .* ever|not always|one time|already proved)\b/,
    },
    {
      id: 'reality-strategy',
      regex:
        /\b(how do (you|we) know|evidence|prove|test|measure|what did you see|live numbers|data|pilot)\b/,
    },
    {
      id: 'analogy',
      regex:
        /\b(just like|like a|imagine|musician|pilot|surgeon|athlete|coach|pit crew|metaphor|similar to)\b/,
    },
    {
      id: 'change-frame-size',
      regex:
        /\b(zoom out|five years|a year from|next year|long term|six months|ten minutes|timeline|months from now)\b/,
    },
    {
      id: 'another-outcome',
      regex:
        /\b(real goal|real question|scoreboard|real issue isn't|what really counts|finish line|outcome)\b/,
    },
    {
      id: 'model-of-the-world',
      regex:
        /\b(through .* eyes|perspective|from your seat|vantage|other side|shoes|viewpoint)\b/,
    },
    {
      id: 'chunk-down',
      regex:
        /\b(specifically|which exact|one step|narrow|single piece|concrete|break .* down|smallest)\b/,
    },
    {
      id: 'chunk-up',
      regex:
        /\b(higher level|bigger picture|at the core|both of us want|shared principle|category|broader)\b/,
    },
    {
      id: 'consequence',
      regex:
        /\b(if we keep|leads to|over time|down the road|ripple|cost us|pays off|months later)\b/,
    },
    {
      id: 'redefining',
      regex:
        /\b(isn't .* it's|not .* it's|instead of|really means|isn't spin|isn't a risk|actually is|call it)\b/,
    },
    {
      id: 'intention',
      regex:
        /\b(respect|protect|care about|guarding|want to make sure|good reason|appreciate|honor|understand why)\b/,
    },
  ];

  let detectedId = 'redefining';
  let matchedExplicit = false;
  for (const p of patterns) {
    if (p.regex.test(lower)) {
      detectedId = p.id;
      matchedExplicit = true;
      break;
    }
  }

  const move = MOVE_MAP[detectedId] ?? MOVE_MAP.redefining;
  const wordCount = userText.trim().split(/\s+/).filter(Boolean).length;

  // Score calculation: clarity + ecology + move variety
  let score = matchedExplicit ? 74 : 58;
  if (wordCount >= 10 && wordCount <= 55) score += 10;
  else if (wordCount < 6) score -= 14;

  // Warmth / ecology markers
  const hasWarmth =
    /\b(respect|understand|fair|together|both|honest|clear|calm|protect|help|glad|appreciate|agree)\b/.test(
      lower
    );
  const hasHostility =
    /\b(stupid|shut up|wrong|idiot|nonsense|whatever|don't care|ridiculous)\b/.test(
      lower
    );
  const hasQuestion = userText.includes('?');

  if (hasWarmth) score += 8;
  if (hasQuestion) score += 5;
  if (hasHostility) score -= 24;

  const isRepeatedMove = usedMoves.includes(detectedId);
  if (!isRepeatedMove && usedMoves.length > 0) {
    score += 6;
  } else if (isRepeatedMove) {
    score -= 8;
  }

  const clampedScore = Math.max(32, Math.min(98, score));
  const damage = Math.max(12, Math.min(48, Math.round(clampedScore * 0.44)));

  let coachingTip = `Clean ${move.name}! `;
  if (hasHostility) {
    coachingTip =
      'Sharp tone raised the adversary’s shields. Pair your logic with calm warmth (Heart-Read or "and") to land critical impact.';
  } else if (wordCount < 6) {
    coachingTip =
      'Too brief to shift a strong frame—add one concrete bridge showing *why* your new angle serves both sides.';
  } else if (isRepeatedMove) {
    coachingTip = `Solid ${move.name}, though switching to a fresh quadrant builds Requisite Variety and hits much harder.`;
  } else if (clampedScore >= 86) {
    coachingTip = `Critical Frame-Craft! Your ${move.name} stayed calm, respectful, and shifted the core premise cleanly.`;
  } else {
    coachingTip = `Nice ${move.name}. Next turn, try adding a concrete question or pivoting to a different quadrant for maximum impact.`;
  }

  const adversaryReply =
    SOVEREIGN_ESCALATIONS[
      Math.min(turnNumber, SOVEREIGN_ESCALATIONS.length - 1)
    ];

  return {
    detectedMoveId: move.id,
    detectedMoveName: move.name,
    frameScore: clampedScore,
    damage,
    coachingTip,
    adversaryReply,
  };
}

export const CrucibleView: React.FC<CrucibleViewProps> = ({
  userLevel,
  graduated,
  bossesDefeated,
  proxmoxConnected,
  onGainXp,
  onRecordAnswer,
  onBossDefeated,
}) => {
  const [mode, setMode] = useState<CrucibleMode>('reflex');

  // ─── Reflex Blitz State ───
  const [drillSeed, setDrillSeed] = useState(1);
  const [drillIdx, setDrillIdx] = useState(0);
  const [selectedPatternId, setSelectedPatternId] = useState<string | null>(null);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [sessionCorrect, setSessionCorrect] = useState(0);
  const [sessionAnswered, setSessionAnswered] = useState(0);
  const [lastXpEarned, setLastXpEarned] = useState<number>(0);
  const [reflexComplete, setReflexComplete] = useState(false);

  const orderedDrills = useMemo(
    () =>
      drillSeed === 1
        ? REFLEX_DRILLS
        : deterministicShuffle(REFLEX_DRILLS, `blitz-${drillSeed}`),
    [drillSeed]
  );

  const currentDrill = orderedDrills[drillIdx] ?? REFLEX_DRILLS[0];

  const currentDrillOptions = useMemo(() => {
    const ids = [
      currentDrill.correctPatternId,
      ...currentDrill.distractorPatternIds.slice(0, 3),
    ];
    return deterministicShuffle(ids, `${currentDrill.id}-${drillSeed}`)
      .map((id) => MOVE_MAP[id])
      .filter((m): m is NonNullable<typeof m> => Boolean(m));
  }, [currentDrill, drillSeed]);

  // ─── Frame Duels State ───
  const [sandboxUnlocked, setSandboxUnlocked] = useState(false);
  const [activeBossId, setActiveBossId] = useState<string | null>(null);
  const [bossArenaMode, setBossArenaMode] = useState<'scripted' | 'live'>(
    'scripted'
  );

  // Scripted Boss State
  const [roundIdx, setRoundIdx] = useState(0);
  const [bossHp, setBossHp] = useState(100);
  const [showTrapHint, setShowTrapHint] = useState(false);
  const [chosenOption, setChosenOption] = useState<BossMoveOption | null>(null);
  const [bossOutcome, setBossOutcome] = useState<'playing' | 'won' | 'lost'>(
    'playing'
  );
  const [criticalCount, setCriticalCount] = useState(0);
  const [totalBossDamage, setTotalBossDamage] = useState(0);

  // Live Sovereign Sparring State
  const [useProxmoxBridge, setUseProxmoxBridge] = useState(proxmoxConnected);
  const [openingId, setOpeningId] = useState(SOVEREIGN_OPENINGS[0].id);
  const [sparMessages, setSparMessages] = useState<SparMessage[]>([]);
  const [sparInput, setSparInput] = useState('');
  const [sparBusy, setSparBusy] = useState(false);
  const [sparStatusText, setSparStatusText] = useState<string | null>(null);
  const [sparHp, setSparHp] = useState(140);
  const [sparUsedMoves, setSparUsedMoves] = useState<string[]>([]);
  const [sparWon, setSparWon] = useState(false);
  const sparSessionIdRef = useRef<string>(`spar-${Date.now()}`);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  const activeBoss: BossEncounter | null = useMemo(
    () => BOSS_ENCOUNTERS.find((b) => b.id === activeBossId) ?? null,
    [activeBossId]
  );

  const sovereignNaturallyUnlocked =
    graduated || userLevel >= 4 || bossesDefeated.length >= 3;
  const sovereignUnlocked = sovereignNaturallyUnlocked || sandboxUnlocked;

  const accuracyPct =
    sessionAnswered === 0
      ? 100
      : Math.round((sessionCorrect / sessionAnswered) * 100);

  // ─── Reflex Blitz Handlers ───
  const handleSelectDrillOption = (patternId: string) => {
    if (selectedPatternId !== null) return;
    setSelectedPatternId(patternId);

    const isCorrect = patternId === currentDrill.correctPatternId;
    setSessionAnswered((n) => n + 1);
    onRecordAnswer(isCorrect, currentDrill.correctPatternId);

    if (isCorrect) {
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      setBestStreak((b) => Math.max(b, nextStreak));
      setSessionCorrect((n) => n + 1);

      const xp = 15 + Math.min(nextStreak - 1, 5) * 5;
      setLastXpEarned(xp);
      if (nextStreak >= 2) {
        sound.playCombo(nextStreak);
      } else {
        sound.playSuccess();
      }
      onGainXp(
        xp,
        currentDrill.correctPatternId,
        `Reflex Blitz (${MOVE_MAP[currentDrill.correctPatternId]?.name ?? 'Move'})`
      );
    } else {
      setStreak(0);
      setLastXpEarned(0);
      sound.playError();
    }
  };

  const handleNextDrill = () => {
    sound.playClick();
    if (drillIdx + 1 >= orderedDrills.length) {
      sound.playLevelUp();
      setReflexComplete(true);
      return;
    }
    setDrillIdx((i) => i + 1);
    setSelectedPatternId(null);
    setLastXpEarned(0);
  };

  const handleResetBlitz = (shuffle = false) => {
    sound.playSwap();
    if (shuffle) {
      setDrillSeed((s) => s + 1);
    }
    setDrillIdx(0);
    setSelectedPatternId(null);
    setStreak(0);
    setBestStreak(0);
    setSessionCorrect(0);
    setSessionAnswered(0);
    setLastXpEarned(0);
    setReflexComplete(false);
  };

  // ─── Scripted Boss Handlers ───
  const startScriptedBoss = (boss: BossEncounter) => {
    sound.playSwap();
    setActiveBossId(boss.id);
    setBossArenaMode('scripted');
    setRoundIdx(0);
    setBossHp(boss.maxHp);
    setShowTrapHint(false);
    setChosenOption(null);
    setBossOutcome('playing');
    setCriticalCount(0);
    setTotalBossDamage(0);
  };

  const startLiveSparring = (
    boss: BossEncounter,
    selectedOpeningId = openingId
  ) => {
    sound.playSwap();
    const opening =
      SOVEREIGN_OPENINGS.find((o) => o.id === selectedOpeningId) ??
      SOVEREIGN_OPENINGS[0];
    setOpeningId(opening.id);
    setActiveBossId(boss.id);
    setBossArenaMode('live');
    setSparHp(boss.maxHp);
    setSparUsedMoves([]);
    setSparWon(false);
    setSparInput('');
    setSparBusy(false);
    setSparStatusText(null);
    sparSessionIdRef.current = `spar-${Date.now().toString(36)}`;
    setSparMessages([
      {
        id: 'boss-open',
        role: 'boss',
        text: opening.prompt,
      },
    ]);
  };

  const currentBossRound = activeBoss?.rounds[roundIdx] ?? null;

  const shuffledRoundOptions = useMemo(() => {
    if (!currentBossRound) return [];
    return deterministicShuffle(
      currentBossRound.options,
      `${currentBossRound.id}-${activeBossId ?? ''}`
    );
  }, [currentBossRound, activeBossId]);

  const handleChooseBossMove = (opt: BossMoveOption) => {
    if (!activeBoss || chosenOption || bossOutcome !== 'playing') return;
    setChosenOption(opt);
    setShowTrapHint(true);

    const nextHp = Math.max(0, bossHp - opt.damage);
    setBossHp(nextHp);
    setTotalBossDamage((d) => d + opt.damage);
    if (opt.effectiveness === 'critical') {
      setCriticalCount((c) => c + 1);
    }

    onRecordAnswer(opt.effectiveness !== 'weak', opt.patternId);

    if (opt.effectiveness === 'weak') {
      sound.playError();
    } else {
      sound.playBossHit();
      onGainXp(
        opt.effectiveness === 'critical' ? 25 : 15,
        opt.patternId,
        `Duel Hit · ${activeBoss.name}`
      );
    }
  };

  const handleAdvanceBossRound = () => {
    if (!activeBoss) return;
    if (bossHp <= 0) {
      sound.playLevelUp();
      setBossOutcome('won');
      onBossDefeated(activeBoss.id, activeBoss.xpReward);
      return;
    }
    if (roundIdx + 1 >= activeBoss.rounds.length) {
      sound.playError();
      setBossOutcome('lost');
      return;
    }
    sound.playClick();
    setRoundIdx((r) => r + 1);
    setChosenOption(null);
    setShowTrapHint(false);
  };

  // ─── Live Sovereign Sparring Handler (Local + Optional Proxmox Bridge) ───
  const handleSendSparTurn = async () => {
    const trimmed = sparInput.trim();
    if (!trimmed || sparBusy || sparWon || !activeBoss) return;

    setSparBusy(true);
    setSparInput('');
    sound.playClick();

    const turnIdx = sparMessages.filter((m) => m.role === 'player').length;
    const historyPayload = sparMessages.map((m) => ({
      role: m.role,
      text: m.text,
      pattern: m.detectedMoveId,
    }));

    let evalResult: LocalSparEvaluation | null = null;
    let source: 'proxmox' | 'local-engine' = 'local-engine';

    if (useProxmoxBridge) {
      setSparStatusText('Queueing turn on Proxmox Sparring Node...');
      const enq = await enqueueProxmoxSpar({
        sessionId: sparSessionIdRef.current,
        bossId: activeBoss.id,
        userMessage: trimmed,
        history: historyPayload,
        context: {
          remainingHp: sparHp,
          usedMoves: sparUsedMoves,
        },
      });

      if (enq.ok && enq.jobId) {
        for (let attempt = 0; attempt < 9; attempt += 1) {
          setSparStatusText(
            attempt < 2
              ? 'Waiting for Proxmox VM worker...'
              : 'Sovereign Adversary analyzing your frame...'
          );
          await new Promise((resolve) => window.setTimeout(resolve, 1100));
          const polled = await pollProxmoxSparStatus(enq.jobId);
          if (polled.status === 'completed' && polled.adversaryReply) {
            const rawMove = polled.detectedMove || 'meta-frame';
            const matchedMove =
              MOVE_MAP[rawMove] ??
              Object.values(MOVE_MAP).find(
                (m) => m.name.toLowerCase() === rawMove.toLowerCase()
              ) ??
              MOVE_MAP['meta-frame'];
            const score = Math.max(
              35,
              Math.min(100, polled.frameScore ?? 78)
            );
            evalResult = {
              detectedMoveId: matchedMove.id,
              detectedMoveName: matchedMove.name,
              frameScore: score,
              damage: Math.max(14, Math.min(48, Math.round(score * 0.45))),
              coachingTip:
                polled.coachingTip ||
                `Detected ${matchedMove.name}. Stay warm and shift angles cleanly.`,
              adversaryReply: polled.adversaryReply,
            };
            source = 'proxmox';
            break;
          }
          if (polled.status === 'failed') {
            break;
          }
        }
      }
    }

    if (!evalResult) {
      evalResult = evaluateLocalSparTurn(trimmed, sparUsedMoves, turnIdx);
      source = 'local-engine';
    }

    setSparStatusText(null);
    const nextHp = Math.max(0, sparHp - evalResult.damage);
    setSparHp(nextHp);
    setSparUsedMoves((prev) =>
      prev.includes(evalResult!.detectedMoveId)
        ? prev
        : [...prev, evalResult!.detectedMoveId]
    );

    const playerMsg: SparMessage = {
      id: `p-${Date.now()}`,
      role: 'player',
      text: trimmed,
      detectedMoveId: evalResult.detectedMoveId,
      detectedMoveName: evalResult.detectedMoveName,
      frameScore: evalResult.frameScore,
      damage: evalResult.damage,
      coachingTip: evalResult.coachingTip,
      source,
    };

    const bossMsg: SparMessage = {
      id: `b-${Date.now() + 1}`,
      role: 'boss',
      text:
        nextHp <= 0
          ? 'You held composure, shifted the frame cleanly, and never took a single bait. Sovereign status earned.'
          : evalResult.adversaryReply,
    };

    setSparMessages((prev) => [...prev, playerMsg, bossMsg]);
    onRecordAnswer(evalResult.frameScore >= 65, evalResult.detectedMoveId);
    onGainXp(
      evalResult.frameScore >= 85 ? 30 : 20,
      evalResult.detectedMoveId,
      `Live Spar · ${evalResult.detectedMoveName}`
    );

    if (nextHp <= 0) {
      sound.playLevelUp();
      setSparWon(true);
      onBossDefeated(activeBoss.id, activeBoss.xpReward);
    } else if (evalResult.frameScore >= 65) {
      sound.playBossHit();
    } else {
      sound.playError();
    }

    setSparBusy(false);
    window.setTimeout(() => {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }, 80);
  };

  const QUICK_SPAR_STARTERS = [
    { id: 'intention', starter: 'I can tell you care deeply about protecting ' },
    { id: 'chunk-down', starter: 'Let’s zoom into one exact piece: specifically which ' },
    { id: 'analogy', starter: 'That’s just like ' },
    { id: 'hierarchy-of-criteria', starter: 'That concern matters—yet isn’t ' },
    { id: 'meta-frame', starter: 'Notice how that frame sets up ' },
  ];

  return (
    <div className="mx-auto w-full max-w-5xl space-y-5 pb-10">
      {/* ─── Crucible Header + Tactile 3D Mode Switch ─── */}
      <AtelierCard variant="hero" padding="lg" className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <SectionPill color="rose">
                <Swords className="h-3.5 w-3.5" />
                The Crucible
              </SectionPill>
              <SectionPill color="gold">
                {bossesDefeated.length} / {BOSS_ENCOUNTERS.length} Bosses Defeated
              </SectionPill>
            </div>
            <h1 className="font-editorial text-3xl leading-tight text-[#141624] sm:text-4xl dark:text-[#F5F2EB]">
              Speed Drills & Live Frame Duels
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-[#52576E] dark:text-[#C5CADB]">
              Sharpen instant pattern recognition in Reflex Blitz, then step
              into the Arena to outmaneuver escalating adversaries under real
              conversational pressure.
            </p>
          </div>
        </div>

        {/* Tactile 3D Mode Switch */}
        <div className="grid grid-cols-2 gap-2.5">
          <Button3D
            variant={mode === 'reflex' ? 'primary' : 'neutral'}
            size="md"
            fullWidth
            silent
            onClick={() => {
              sound.playSwap();
              setMode('reflex');
            }}
          >
            <Zap className="h-4 w-4" />
            <span>Reflex Blitz ({REFLEX_DRILLS.length})</span>
          </Button3D>
          <Button3D
            variant={mode === 'duels' ? 'rose' : 'neutral'}
            size="md"
            fullWidth
            silent
            onClick={() => {
              sound.playSwap();
              setMode('duels');
            }}
          >
            <Shield className="h-4 w-4" />
            <span>Frame Duels ({BOSS_ENCOUNTERS.length})</span>
          </Button3D>
        </div>
      </AtelierCard>

      {/* ═══════════════════ MODE A: REFLEX BLITZ ═══════════════════ */}
      {mode === 'reflex' && (
        <div className="space-y-4">
          {/* Live HUD Strip */}
          <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
            <AtelierCard padding="sm" className="flex items-center justify-between gap-2">
              <div>
                <div className="font-mono-code text-[10px] font-bold uppercase tracking-wider text-[#52576E] dark:text-[#A4AAC0]">
                  Streak
                </div>
                <div className="mt-0.5 flex items-center gap-1 font-mono-code text-lg font-extrabold text-[#141624] dark:text-[#F5F2EB]">
                  <Flame
                    className={`h-4 w-4 ${
                      streak >= 2
                        ? 'text-amber-500'
                        : 'text-[#9CA3AF] dark:text-[#4B5563]'
                    }`}
                  />
                  <span>{streak}x</span>
                </div>
              </div>
              {streak >= 2 && (
                <span className="hidden rounded-full bg-amber-100 px-2 py-0.5 font-mono-code text-[10px] font-bold text-amber-800 sm:inline-block dark:bg-amber-400/20 dark:text-amber-200">
                  COMBO
                </span>
              )}
            </AtelierCard>

            <AtelierCard padding="sm">
              <div className="font-mono-code text-[10px] font-bold uppercase tracking-wider text-[#52576E] dark:text-[#A4AAC0]">
                Accuracy
              </div>
              <div className="mt-0.5 flex items-baseline gap-1.5">
                <span className="font-mono-code text-lg font-extrabold text-emerald-700 dark:text-emerald-300">
                  {accuracyPct}%
                </span>
                <span className="font-mono-code text-[11px] text-[#52576E] dark:text-[#A4AAC0]">
                  ({sessionCorrect}/{sessionAnswered})
                </span>
              </div>
            </AtelierCard>

            <AtelierCard padding="sm" className="flex items-center justify-between gap-2">
              <div>
                <div className="font-mono-code text-[10px] font-bold uppercase tracking-wider text-[#52576E] dark:text-[#A4AAC0]">
                  Drill
                </div>
                <div className="mt-0.5 font-mono-code text-lg font-extrabold text-[#141624] dark:text-[#F5F2EB]">
                  {Math.min(drillIdx + 1, orderedDrills.length)} /{' '}
                  {orderedDrills.length}
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleResetBlitz(true)}
                className="rounded-xl border border-[#E5DFD3] bg-[#F8F6F1] p-2 text-[#52576E] hover:text-[#141624] dark:border-[#282D3E] dark:bg-[#1E2230] dark:text-[#A4AAC0] dark:hover:text-[#F5F2EB]"
                title="Shuffle & Restart"
                aria-label="Shuffle and restart drills"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </AtelierCard>
          </div>

          {reflexComplete ? (
            <AtelierCard variant="hero" padding="lg" className="space-y-4 text-center">
              <div className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-3xl bg-amber-100 text-amber-600 dark:bg-amber-400/20 dark:text-amber-300">
                <Trophy className="h-8 w-8" />
              </div>
              <h2 className="font-editorial text-3xl text-[#141624] dark:text-[#F5F2EB]">
                Reflex Blitz Cleared!
              </h2>
              <p className="mx-auto max-w-md text-sm text-[#52576E] dark:text-[#C5CADB]">
                You completed all {orderedDrills.length} speed drills at{' '}
                <strong className="text-[#141624] dark:text-[#F5F2EB]">
                  {accuracyPct}% accuracy
                </strong>{' '}
                with a peak{' '}
                <strong className="text-amber-700 dark:text-amber-300">
                  {bestStreak}x streak
                </strong>
                .
              </p>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <Button3D
                  variant="primary"
                  size="md"
                  onClick={() => handleResetBlitz(true)}
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Shuffle & Run Again</span>
                </Button3D>
                <Button3D
                  variant="rose"
                  size="md"
                  onClick={() => setMode('duels')}
                >
                  <Swords className="h-4 w-4" />
                  <span>Enter Frame Duels →</span>
                </Button3D>
              </div>
            </AtelierCard>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={currentDrill.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ type: 'spring', stiffness: 380, damping: 28 }}
              >
                <AtelierCard variant="hero" padding="lg" className="space-y-4">
                  {/* Top Bar: Context Tag + Progress */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <SectionPill color="indigo">
                      {currentDrill.contextTag || 'Live Exchange'}
                    </SectionPill>
                    <span className="font-mono-code text-[11px] font-bold text-[#52576E] dark:text-[#A4AAC0]">
                      Spot the Move
                    </span>
                  </div>

                  {/* Incoming Statement & Comeback Pair */}
                  <div className="space-y-2.5">
                    <div className="rounded-2xl border border-[#E5DFD3] bg-[#F8F6F1] p-4 dark:border-[#282D3E] dark:bg-[#121520]">
                      <div className="mb-1 font-mono-code text-[10px] font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                        Incoming Pushback
                      </div>
                      <p className="text-sm font-semibold leading-relaxed text-[#141624] dark:text-[#F5F2EB]">
                        “{currentDrill.incomingStatement}”
                      </p>
                    </div>

                    <div className="rounded-2xl border border-indigo-200/90 bg-indigo-50/70 p-4 dark:border-indigo-500/35 dark:bg-indigo-500/12">
                      <div className="mb-1 font-mono-code text-[10px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                        Calm Comeback
                      </div>
                      <p className="font-editorial text-xl leading-snug text-[#141624] sm:text-2xl dark:text-[#F5F2EB]">
                        “{currentDrill.reframeResponse}”
                      </p>
                    </div>
                  </div>

                  {/* 4 Move Choices */}
                  <div>
                    <div className="mb-2.5 text-xs font-bold text-[#52576E] dark:text-[#A4AAC0]">
                      Which Frame-Craft Move powers this comeback?
                    </div>
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {currentDrillOptions.map((move) => {
                        const isPicked = selectedPatternId === move.id;
                        const isCorrectMove =
                          move.id === currentDrill.correctPatternId;
                        const revealed = selectedPatternId !== null;
                        const mAccent = ACCENT_STYLES[move.color];

                        let cardClasses =
                          'border-[#E5DFD3] bg-white hover:border-indigo-400 hover:bg-[#FCFBF8] dark:border-[#282D3E] dark:bg-[#141722] dark:hover:border-indigo-400/60';
                        if (revealed) {
                          if (isCorrectMove) {
                            cardClasses =
                              'border-emerald-500 bg-emerald-50 ring-2 ring-emerald-500/30 dark:border-emerald-400 dark:bg-emerald-500/15';
                          } else if (isPicked) {
                            cardClasses =
                              'border-rose-500 bg-rose-50 ring-2 ring-rose-500/30 dark:border-rose-400 dark:bg-rose-500/15';
                          } else {
                            cardClasses =
                              'border-[#E5DFD3] bg-white/50 opacity-55 dark:border-[#282D3E] dark:bg-[#141722]/60';
                          }
                        }

                        return (
                          <button
                            key={move.id}
                            type="button"
                            disabled={revealed}
                            onClick={() => handleSelectDrillOption(move.id)}
                            className={`flex items-center gap-3 rounded-2xl border p-3.5 text-left transition-all ${cardClasses}`}
                          >
                            <span
                              className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${mAccent.badge}`}
                            >
                              <PatternGlyph patternId={move.id} size={20} />
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <span className="truncate text-sm font-extrabold text-[#141624] dark:text-[#F5F2EB]">
                                  {move.name}
                                </span>
                                {revealed && isCorrectMove && (
                                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                                )}
                                {revealed && isPicked && !isCorrectMove && (
                                  <XCircle className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                                )}
                              </div>
                              <p className="truncate text-xs text-[#52576E] dark:text-[#A4AAC0]">
                                {move.subtitle}
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Crisp Reveal + Breakdown */}
                  <AnimatePresence>
                    {selectedPatternId !== null && (
                      <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className={`space-y-3 rounded-2xl border p-4 ${
                          selectedPatternId === currentDrill.correctPatternId
                            ? 'border-emerald-300 bg-emerald-50/90 dark:border-emerald-500/40 dark:bg-emerald-500/12'
                            : 'border-rose-300 bg-rose-50/90 dark:border-rose-500/40 dark:bg-rose-500/12'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            {selectedPatternId ===
                            currentDrill.correctPatternId ? (
                              <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                            ) : (
                              <XCircle className="h-5 w-5 text-rose-600 dark:text-rose-400" />
                            )}
                            <span className="text-sm font-extrabold text-[#141624] dark:text-[#F5F2EB]">
                              {selectedPatternId ===
                              currentDrill.correctPatternId
                                ? `Spot On! ${MOVE_MAP[currentDrill.correctPatternId]?.name}`
                                : `Correct Move: ${MOVE_MAP[currentDrill.correctPatternId]?.name}`}
                            </span>
                          </div>
                          {lastXpEarned > 0 && (
                            <span className="rounded-full bg-emerald-600 px-2.5 py-0.5 font-mono-code text-xs font-bold text-white">
                              +{lastXpEarned} XP
                            </span>
                          )}
                        </div>

                        <p className="text-sm leading-relaxed text-[#141624] dark:text-[#F5F2EB]">
                          {currentDrill.explanation}
                        </p>

                        <Button3D
                          variant={
                            selectedPatternId === currentDrill.correctPatternId
                              ? 'emerald'
                              : 'primary'
                          }
                          size="md"
                          fullWidth
                          onClick={handleNextDrill}
                        >
                          <span>
                            {drillIdx + 1 >= orderedDrills.length
                              ? 'View Blitz Summary'
                              : 'Next Drill'}
                          </span>
                          <ArrowRight className="h-4 w-4" />
                        </Button3D>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </AtelierCard>
              </motion.div>
            </AnimatePresence>
          )}
        </div>
      )}

      {/* ═══════════════════ MODE B: FRAME DUELS ═══════════════════ */}
      {mode === 'duels' && !activeBoss && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {BOSS_ENCOUNTERS.map((boss) => {
            const bAccent = ACCENT_STYLES[boss.color] ?? ACCENT_STYLES.rose;
            const defeated = bossesDefeated.includes(boss.id);
            const isLocked = Boolean(boss.isLiveSparring && !sovereignUnlocked);

            return (
              <AtelierCard
                key={boss.id}
                padding="lg"
                className={`relative flex flex-col justify-between space-y-4 overflow-hidden ${
                  defeated ? `${bAccent.border}` : ''
                }`}
              >
                <div
                  className={`absolute inset-x-0 top-0 h-1.5 ${bAccent.bgSolid}`}
                />

                <div className="space-y-2.5 pt-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <SectionPill color={boss.color}>
                      {boss.isLiveSparring ? 'Final Boss · Live Sparring' : `${boss.rounds.length} Rounds`}
                    </SectionPill>
                    <div className="flex items-center gap-1.5">
                      {defeated && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-300 bg-emerald-50 px-2.5 py-0.5 font-mono-code text-[10px] font-bold text-emerald-700 dark:border-emerald-500/35 dark:bg-emerald-500/15 dark:text-emerald-200">
                          <Trophy className="h-3 w-3" />
                          Defeated
                        </span>
                      )}
                      <span className="rounded-full border border-[#E5DFD3] bg-[#F8F6F1] px-2.5 py-0.5 font-mono-code text-[10px] font-bold text-[#52576E] dark:border-[#282D3E] dark:bg-[#1E2230] dark:text-[#A4AAC0]">
                        {boss.maxHp} HP · +{boss.xpReward} XP
                      </span>
                    </div>
                  </div>

                  <div>
                    <h2 className="font-editorial text-3xl leading-tight text-[#141624] dark:text-[#F5F2EB]">
                      {boss.name}
                    </h2>
                    <div className={`text-xs font-bold ${bAccent.text}`}>
                      {boss.title}
                    </div>
                  </div>

                  <p className="text-sm leading-relaxed text-[#52576E] dark:text-[#C5CADB]">
                    {boss.tagline}
                  </p>

                  {boss.isLiveSparring && (
                    <div className="flex items-center gap-2 rounded-xl border border-[#E5DFD3] bg-[#F8F6F1] px-3 py-2 text-xs text-[#52576E] dark:border-[#282D3E] dark:bg-[#141722] dark:text-[#A4AAC0]">
                      <Radio
                        className={`h-3.5 w-3.5 shrink-0 ${
                          proxmoxConnected
                            ? 'text-emerald-500'
                            : 'text-indigo-500'
                        }`}
                      />
                      <span>
                        {proxmoxConnected
                          ? 'Proxmox Live VM Bridge Ready + Instant Local Engine'
                          : 'Instant Adaptive Frame-Craft Analyzer Ready'}
                      </span>
                    </div>
                  )}
                </div>

                {/* Boss Actions */}
                {isLocked ? (
                  <div className="space-y-2.5 rounded-2xl border border-amber-200/80 bg-amber-50/70 p-3.5 dark:border-amber-400/30 dark:bg-amber-400/10">
                    <div className="flex items-center gap-2 text-xs font-bold text-amber-800 dark:text-amber-200">
                      <Lock className="h-3.5 w-3.5 shrink-0" />
                      <span>
                        {boss.unlockRequirement || 'Reach Rank IV or defeat 3 bosses'}
                      </span>
                    </div>
                    <Button3D
                      variant="gold"
                      size="sm"
                      fullWidth
                      onClick={() => {
                        sound.playSuccess();
                        setSandboxUnlocked(true);
                      }}
                    >
                      <Unlock className="h-3.5 w-3.5" />
                      <span>Unlock Early (Sandbox Override)</span>
                    </Button3D>
                  </div>
                ) : boss.isLiveSparring ? (
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <Button3D
                      variant="rose"
                      size="md"
                      fullWidth
                      onClick={() => startLiveSparring(boss)}
                    >
                      <Sparkles className="h-4 w-4" />
                      <span>Live Sparring</span>
                    </Button3D>
                    <Button3D
                      variant="neutral"
                      size="md"
                      fullWidth
                      onClick={() => startScriptedBoss(boss)}
                    >
                      <Swords className="h-4 w-4" />
                      <span>Scripted Duel</span>
                    </Button3D>
                  </div>
                ) : (
                  <Button3D
                    variant={bAccent.buttonVariant}
                    size="md"
                    fullWidth
                    onClick={() => startScriptedBoss(boss)}
                  >
                    <Swords className="h-4 w-4" />
                    <span>{defeated ? 'Rematch Boss' : 'Challenge Boss'}</span>
                  </Button3D>
                )}
              </AtelierCard>
            );
          })}
        </div>
      )}

      {/* ═══════════════════ SCRIPTED BOSS BATTLE ARENA ═══════════════════ */}
      {mode === 'duels' && activeBoss && bossArenaMode === 'scripted' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <Button3D
              variant="neutral"
              size="sm"
              onClick={() => setActiveBossId(null)}
            >
              <ArrowLeft className="h-4 w-4" />
              <span>All Bosses</span>
            </Button3D>
            <SectionPill color={activeBoss.color}>
              Round {Math.min(roundIdx + 1, activeBoss.rounds.length)} /{' '}
              {activeBoss.rounds.length}
            </SectionPill>
          </div>

          {/* Boss HP Bar Card */}
          <AtelierCard variant="hero" padding="md" className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-editorial text-2xl text-[#141624] sm:text-3xl dark:text-[#F5F2EB]">
                  {activeBoss.name}
                </h2>
                <p className="text-xs font-semibold text-[#52576E] dark:text-[#A4AAC0]">
                  {activeBoss.title}
                </p>
              </div>
              <div className="text-right">
                <div className="font-mono-code text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                  Boss Frame Integrity
                </div>
                <div className="font-mono-code text-lg font-extrabold text-[#141624] dark:text-[#F5F2EB]">
                  {bossHp} / {activeBoss.maxHp} HP
                </div>
              </div>
            </div>

            <div className="h-3.5 w-full overflow-hidden rounded-full border border-[#E5DFD3] bg-[#ECE6D9] dark:border-[#2C3348] dark:bg-[#141722]">
              <motion.div
                initial={false}
                animate={{
                  width: `${Math.max(0, Math.round((bossHp / activeBoss.maxHp) * 100))}%`,
                }}
                transition={{ type: 'spring', stiffness: 280, damping: 26 }}
                className="h-full rounded-full bg-gradient-to-r from-rose-600 via-rose-500 to-amber-500"
              />
            </div>
          </AtelierCard>

          {bossOutcome === 'won' ? (
            <AtelierCard variant="hero" padding="lg" className="space-y-4 text-center">
              <div className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-3xl bg-amber-100 text-amber-600 dark:bg-amber-400/20 dark:text-amber-300">
                <Trophy className="h-8 w-8" />
              </div>
              <h3 className="font-editorial text-3xl text-[#141624] dark:text-[#F5F2EB]">
                {activeBoss.name} Disarmed!
              </h3>
              <p className="mx-auto max-w-md text-sm text-[#52576E] dark:text-[#C5CADB]">
                You dealt{' '}
                <strong className="text-[#141624] dark:text-[#F5F2EB]">
                  {totalBossDamage} total frame damage
                </strong>{' '}
                with{' '}
                <strong className="text-emerald-700 dark:text-emerald-300">
                  {criticalCount} CRITICAL hits
                </strong>{' '}
                and earned +{activeBoss.xpReward} XP!
              </p>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <Button3D
                  variant="emerald"
                  size="md"
                  onClick={() => setActiveBossId(null)}
                >
                  <span>Back to Arena</span>
                </Button3D>
                <Button3D
                  variant="neutral"
                  size="md"
                  onClick={() => startScriptedBoss(activeBoss)}
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Rematch</span>
                </Button3D>
              </div>
            </AtelierCard>
          ) : bossOutcome === 'lost' ? (
            <AtelierCard variant="hero" padding="lg" className="space-y-4 text-center">
              <div className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-3xl bg-rose-100 text-rose-600 dark:bg-rose-500/20 dark:text-rose-300">
                <Shield className="h-8 w-8" />
              </div>
              <h3 className="font-editorial text-3xl text-[#141624] dark:text-[#F5F2EB]">
                {activeBoss.name} Held the Frame ({bossHp} HP Left)
              </h3>
              <p className="mx-auto max-w-md text-sm text-[#52576E] dark:text-[#C5CADB]">
                Watch for the hidden trap behind each line—landing CRITICAL
                moves drops the adversary’s frame to zero cleanly.
              </p>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <Button3D
                  variant="rose"
                  size="md"
                  onClick={() => startScriptedBoss(activeBoss)}
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Rematch {activeBoss.name}</span>
                </Button3D>
                <Button3D
                  variant="neutral"
                  size="md"
                  onClick={() => setActiveBossId(null)}
                >
                  <span>All Bosses</span>
                </Button3D>
              </div>
            </AtelierCard>
          ) : (
            currentBossRound && (
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentBossRound.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                >
                  <AtelierCard padding="lg" className="space-y-4">
                    {/* Boss Incoming Quote */}
                    <div className="rounded-2xl border border-rose-200/80 bg-rose-50/70 p-4 dark:border-rose-500/35 dark:bg-rose-500/12">
                      <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono-code text-[10px] font-bold uppercase tracking-wider text-rose-700 dark:text-rose-300">
                          {activeBoss.name} says:
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            sound.playClick();
                            setShowTrapHint((h) => !h);
                          }}
                          className="inline-flex items-center gap-1 rounded-full border border-rose-300/80 bg-white/80 px-2.5 py-0.5 text-[11px] font-bold text-rose-700 hover:bg-white dark:border-rose-400/35 dark:bg-[#171A24] dark:text-rose-200"
                        >
                          <Eye className="h-3 w-3" />
                          <span>{showTrapHint ? 'Hide Trap X-Ray' : 'Reveal Hidden Trap'}</span>
                        </button>
                      </div>
                      <p className="font-editorial text-2xl leading-snug text-[#141624] dark:text-[#F5F2EB]">
                        “{currentBossRound.bossLine}”
                      </p>

                      {showTrapHint && (
                        <div className="mt-3 rounded-xl border border-amber-300/70 bg-amber-50/90 px-3 py-2 text-xs text-amber-900 dark:border-amber-400/30 dark:bg-amber-400/15 dark:text-amber-100">
                          <strong>Hidden Trap:</strong>{' '}
                          {currentBossRound.hiddenTrap}
                        </div>
                      )}
                    </div>

                    {/* 3 Counter-Move Options */}
                    <div className="space-y-2.5">
                      <div className="text-xs font-bold text-[#52576E] dark:text-[#A4AAC0]">
                        Choose your counter-move:
                      </div>
                      {shuffledRoundOptions.map((opt) => {
                        const move = MOVE_MAP[opt.patternId];
                        const mAccent =
                          ACCENT_STYLES[move?.color ?? 'indigo'] ??
                          ACCENT_STYLES.indigo;
                        const isPicked = chosenOption?.id === opt.id;
                        const revealed = chosenOption !== null;

                        let borderStyle =
                          'border-[#E5DFD3] bg-white hover:border-indigo-400 hover:bg-[#FCFBF8] dark:border-[#282D3E] dark:bg-[#141722] dark:hover:border-indigo-400/60';
                        if (revealed) {
                          if (isPicked) {
                            borderStyle =
                              opt.effectiveness === 'critical'
                                ? 'border-emerald-500 bg-emerald-50 ring-2 ring-emerald-500/30 dark:border-emerald-400 dark:bg-emerald-500/15'
                                : opt.effectiveness === 'solid'
                                ? 'border-indigo-500 bg-indigo-50 ring-2 ring-indigo-500/30 dark:border-indigo-400 dark:bg-indigo-500/15'
                                : 'border-rose-500 bg-rose-50 ring-2 ring-rose-500/30 dark:border-rose-400 dark:bg-rose-500/15';
                          } else {
                            borderStyle =
                              'border-[#E5DFD3] bg-white/50 opacity-55 dark:border-[#282D3E] dark:bg-[#141722]/50';
                          }
                        }

                        return (
                          <button
                            key={opt.id}
                            type="button"
                            disabled={revealed}
                            onClick={() => handleChooseBossMove(opt)}
                            className={`w-full rounded-2xl border p-4 text-left transition-all ${borderStyle}`}
                          >
                            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                              <span
                                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${mAccent.badge}`}
                              >
                                <PatternGlyph
                                  patternId={opt.patternId}
                                  size={13}
                                />
                                {move?.name ?? opt.patternId}
                              </span>

                              {revealed && isPicked && (
                                <span
                                  className={`rounded-full px-2.5 py-0.5 font-mono-code text-[11px] font-extrabold uppercase ${
                                    opt.effectiveness === 'critical'
                                      ? 'bg-emerald-600 text-white'
                                      : opt.effectiveness === 'solid'
                                      ? 'bg-indigo-600 text-white'
                                      : 'bg-rose-600 text-white'
                                  }`}
                                >
                                  {opt.effectiveness} · -{opt.damage} HP
                                </span>
                              )}
                            </div>

                            <p className="text-sm font-medium leading-relaxed text-[#141624] dark:text-[#F5F2EB]">
                              “{opt.text}”
                            </p>
                          </button>
                        );
                      })}
                    </div>

                    {/* Round Outcome Drawer */}
                    <AnimatePresence>
                      {chosenOption && (
                        <motion.div
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          className={`space-y-3 rounded-2xl border p-4 ${
                            chosenOption.effectiveness === 'critical'
                              ? 'border-emerald-300 bg-emerald-50 dark:border-emerald-500/40 dark:bg-emerald-500/12'
                              : chosenOption.effectiveness === 'solid'
                              ? 'border-indigo-300 bg-indigo-50 dark:border-indigo-500/40 dark:bg-indigo-500/12'
                              : 'border-rose-300 bg-rose-50 dark:border-rose-500/40 dark:bg-rose-500/12'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono-code text-xs font-extrabold uppercase tracking-wider text-[#141624] dark:text-[#F5F2EB]">
                              {chosenOption.effectiveness === 'critical'
                                ? 'CRITICAL BREAKTHROUGH'
                                : chosenOption.effectiveness === 'solid'
                                ? 'SOLID COUNTER'
                                : 'WEAK DEFLECTION'}
                            </span>
                            <span className="font-mono-code text-xs font-extrabold text-rose-700 dark:text-rose-300">
                              -{chosenOption.damage} Boss HP
                            </span>
                          </div>
                          <p className="text-sm leading-relaxed text-[#141624] dark:text-[#F5F2EB]">
                            {chosenOption.feedback}
                          </p>
                          <Button3D
                            variant={
                              bossHp <= 0
                                ? 'gold'
                                : chosenOption.effectiveness === 'weak'
                                ? 'rose'
                                : 'emerald'
                            }
                            size="md"
                            fullWidth
                            onClick={handleAdvanceBossRound}
                          >
                            <span>
                              {bossHp <= 0
                                ? 'Claim Victory!'
                                : roundIdx + 1 >= activeBoss.rounds.length
                                ? 'See Final Result'
                                : 'Next Round'}
                            </span>
                            <ArrowRight className="h-4 w-4" />
                          </Button3D>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </AtelierCard>
                </motion.div>
              </AnimatePresence>
            )
          )}
        </div>
      )}

      {/* ═══════════════════ LIVE SOVEREIGN SPARRING ARENA ═══════════════════ */}
      {mode === 'duels' && activeBoss && bossArenaMode === 'live' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Button3D
              variant="neutral"
              size="sm"
              onClick={() => setActiveBossId(null)}
            >
              <ArrowLeft className="h-4 w-4" />
              <span>All Bosses</span>
            </Button3D>

            {/* Proxmox VM Bridge Toggle */}
            <button
              type="button"
              onClick={() => {
                sound.playSwap();
                setUseProxmoxBridge((prev) => !prev);
              }}
              className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-bold transition-all ${
                useProxmoxBridge
                  ? 'border-emerald-400 bg-emerald-50 text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-200'
                  : 'border-[#E5DFD3] bg-white text-[#52576E] dark:border-[#282D3E] dark:bg-[#171A24] dark:text-[#A4AAC0]'
              }`}
            >
              <Cpu className="h-3.5 w-3.5" />
              <span>
                Proxmox VM Bridge: {useProxmoxBridge ? 'ON' : 'OFF (Local)'}
              </span>
              <span
                className={`h-2 w-2 rounded-full ${
                  useProxmoxBridge
                    ? proxmoxConnected
                      ? 'bg-emerald-500'
                      : 'bg-amber-500'
                    : 'bg-slate-400'
                }`}
              />
            </button>
          </div>

          {/* Sovereign HP & Opening Scenario Picker */}
          <AtelierCard variant="hero" padding="md" className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <SectionPill color="rose">
                  Live Free-Form Sparring · Final Boss
                </SectionPill>
                <h2 className="mt-1 font-editorial text-2xl text-[#141624] sm:text-3xl dark:text-[#F5F2EB]">
                  {activeBoss.name}
                </h2>
              </div>
              <div className="text-right">
                <div className="font-mono-code text-[10px] font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                  Sovereign HP
                </div>
                <div className="font-mono-code text-lg font-extrabold text-[#141624] dark:text-[#F5F2EB]">
                  {sparHp} / {activeBoss.maxHp} HP
                </div>
              </div>
            </div>

            <div className="h-3.5 w-full overflow-hidden rounded-full border border-[#E5DFD3] bg-[#ECE6D9] dark:border-[#2C3348] dark:bg-[#141722]">
              <motion.div
                initial={false}
                animate={{
                  width: `${Math.max(0, Math.round((sparHp / activeBoss.maxHp) * 100))}%`,
                }}
                transition={{ type: 'spring', stiffness: 280, damping: 26 }}
                className="h-full rounded-full bg-gradient-to-r from-rose-600 via-violet-500 to-amber-500"
              />
            </div>

            {/* Opening Prompt Switcher + Unique Moves Counter */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex flex-wrap items-center gap-1.5">
                {SOVEREIGN_OPENINGS.map((op) => (
                  <button
                    key={op.id}
                    type="button"
                    onClick={() => startLiveSparring(activeBoss, op.id)}
                    className={`rounded-full border px-2.5 py-1 text-[11px] font-bold transition-colors ${
                      openingId === op.id
                        ? 'border-rose-500 bg-rose-600 text-white'
                        : 'border-[#E5DFD3] bg-white text-[#52576E] hover:text-[#141624] dark:border-[#282D3E] dark:bg-[#141722] dark:text-[#A4AAC0]'
                    }`}
                  >
                    {op.label}
                  </button>
                ))}
              </div>
              <span className="font-mono-code text-[11px] font-bold text-[#52576E] dark:text-[#A4AAC0]">
                {sparUsedMoves.length} unique moves landed
              </span>
            </div>
          </AtelierCard>

          {/* Conversation Arena */}
          <AtelierCard padding="md" className="space-y-4">
            <div className="max-h-[420px] space-y-3 overflow-y-auto pr-1">
              {sparMessages.map((msg) =>
                msg.role === 'boss' ? (
                  <div
                    key={msg.id}
                    className="max-w-[92%] rounded-2xl rounded-tl-md border border-rose-200/80 bg-rose-50/70 p-3.5 dark:border-rose-500/35 dark:bg-rose-500/12"
                  >
                    <div className="mb-1 font-mono-code text-[10px] font-bold uppercase tracking-wider text-rose-700 dark:text-rose-300">
                      The Sovereign Adversary
                    </div>
                    <p className="text-sm font-medium leading-relaxed text-[#141624] dark:text-[#F5F2EB]">
                      “{msg.text}”
                    </p>
                  </div>
                ) : (
                  <div key={msg.id} className="ml-auto max-w-[92%] space-y-2">
                    <div className="rounded-2xl rounded-tr-md border border-indigo-200 bg-indigo-50/80 p-3.5 dark:border-indigo-500/35 dark:bg-indigo-500/15">
                      <div className="mb-1 flex flex-wrap items-center justify-between gap-1.5">
                        <span className="font-mono-code text-[10px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                          Your Comeback
                        </span>
                        {msg.detectedMoveName && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-indigo-600 px-2 py-0.5 font-mono-code text-[10px] font-bold text-white">
                            {msg.detectedMoveName} · {msg.frameScore}/100 · -
                            {msg.damage} HP
                          </span>
                        )}
                      </div>
                      <p className="text-sm leading-relaxed text-[#141624] dark:text-[#F5F2EB]">
                        “{msg.text}”
                      </p>
                    </div>

                    {msg.coachingTip && (
                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E5DFD3] bg-[#F8F6F1] px-3 py-2 text-xs text-[#52576E] dark:border-[#282D3E] dark:bg-[#141722] dark:text-[#C5CADB]">
                        <span>
                          <strong className="text-[#141624] dark:text-[#F5F2EB]">
                            Coach:{' '}
                          </strong>
                          {msg.coachingTip}
                        </span>
                        <span className="font-mono-code text-[10px] font-bold uppercase opacity-75">
                          {msg.source === 'proxmox'
                            ? 'Proxmox Live VM'
                            : 'Local Engine'}
                        </span>
                      </div>
                    )}
                  </div>
                )
              )}
              <div ref={chatEndRef} />
            </div>

            {sparStatusText && (
              <div className="flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700 dark:border-indigo-500/35 dark:bg-indigo-500/15 dark:text-indigo-200">
                <Radio className="h-3.5 w-3.5 animate-pulse" />
                <span>{sparStatusText}</span>
              </div>
            )}

            {sparWon ? (
              <div className="space-y-3 rounded-2xl border border-amber-300 bg-amber-50/90 p-5 text-center dark:border-amber-400/35 dark:bg-amber-400/12">
                <Trophy className="mx-auto h-9 w-9 text-amber-600 dark:text-amber-300" />
                <h3 className="font-editorial text-3xl text-[#141624] dark:text-[#F5F2EB]">
                  Sovereign Sparring Victory!
                </h3>
                <p className="text-sm text-[#52576E] dark:text-[#C5CADB]">
                  You dismantled The Sovereign Adversary live using{' '}
                  <strong>{sparUsedMoves.length} distinct moves</strong> and
                  earned +{activeBoss.xpReward} XP!
                </p>
                <div className="flex flex-wrap justify-center gap-2.5">
                  <Button3D
                    variant="gold"
                    size="md"
                    onClick={() => startLiveSparring(activeBoss)}
                  >
                    <RotateCcw className="h-4 w-4" />
                    <span>Spar Again</span>
                  </Button3D>
                  <Button3D
                    variant="neutral"
                    size="md"
                    onClick={() => setActiveBossId(null)}
                  >
                    <span>Return to Arena</span>
                  </Button3D>
                </div>
              </div>
            ) : (
              <div className="space-y-2.5 border-t border-[#E5DFD3] pt-3 dark:border-[#282D3E]">
                {/* Quick Move Starter Chips */}
                <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-0.5">
                  {QUICK_SPAR_STARTERS.map((item) => {
                    const m = MOVE_MAP[item.id];
                    if (!m) return null;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          sound.playClick();
                          setSparInput(item.starter);
                        }}
                        className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#E5DFD3] bg-[#F8F6F1] px-2.5 py-1 text-[11px] font-bold text-[#52576E] hover:border-indigo-400 hover:text-[#141624] dark:border-[#282D3E] dark:bg-[#141722] dark:text-[#A4AAC0] dark:hover:text-[#F5F2EB]"
                      >
                        <PatternGlyph patternId={m.id} size={12} />
                        <span>{m.name}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Free-Form Reply Input */}
                <div className="flex flex-col gap-2 sm:flex-row">
                  <textarea
                    rows={2}
                    value={sparInput}
                    disabled={sparBusy}
                    onChange={(e) => setSparInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        void handleSendSparTurn();
                      }
                    }}
                    placeholder="Type your live Frame-Craft comeback in your own words..."
                    className="min-w-0 flex-1 resize-none rounded-xl border border-[#D8D0C0] bg-[#FCFBF8] px-3.5 py-2.5 text-sm text-[#141624] outline-none placeholder:text-[#7A8098] focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 dark:border-[#2F364C] dark:bg-[#10131C] dark:text-[#F5F2EB] dark:placeholder:text-[#6E7590]"
                  />
                  <Button3D
                    variant="rose"
                    size="md"
                    disabled={!sparInput.trim() || sparBusy}
                    onClick={() => void handleSendSparTurn()}
                    className="sm:self-end"
                  >
                    <Send className="h-4 w-4" />
                    <span>{sparBusy ? 'Analyzing...' : 'Deliver'}</span>
                  </Button3D>
                </div>
              </div>
            )}
          </AtelierCard>
        </div>
      )}
    </div>
  );
};
