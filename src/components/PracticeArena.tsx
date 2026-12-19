import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Flame,
  Lock,
  Send,
  ShieldAlert,
  Sparkles,
  Swords,
  Target,
  Trophy,
  Unlock,
  Cpu,
} from 'lucide-react';
import {
  BOSS_ENCOUNTERS,
  PATTERN_SPOT_DRILLS,
  type BossEncounter,
  type BossMoveOption,
} from '../data/drillsAndBosses';
import { ACCENT_STYLES, PATTERN_MAP } from '../data/patterns';
import { PatternGlyph } from './PatternShapeSVG';
import { enqueueProxmoxSpar, pollProxmoxSparStatus, type ProxmoxSparReply } from '../lib/api';
import { sound } from '../lib/sound';

interface PracticeArenaProps {
  userLevel: number;
  graduated: boolean;
  bossesDefeated: string[];
  proxmoxConnected: boolean;
  onGainXp: (xp: number, patternId?: string, label?: string) => void;
  onRecordAnswer?: (correct: boolean) => void;
  onBossDefeated: (bossId: string, xp: number) => void;
}

function evaluateLocalSparMove(input: string, turn: number): ProxmoxSparReply {
  const lower = input.toLowerCase();
  let detectedPattern = 'Word-Flip';
  let score = 68;
  let critique = 'Solid pivot! Try naming their hidden motive (Heart-Read) or turning their own rule back on itself (Boomerang) for critical damage.';

  if (/\b(intent|purpose|protect|care|respect|value|trying to)\b/.test(lower)) {
    detectedPattern = 'Heart-Read';
    score = 86;
    critique = 'Strong Heart-Read — you disarmed resistance by honoring the deep purpose before leading.';
  } else if (/\b(yourself|your own|same rule|that belief|ironic|apply|also true)\b/.test(lower)) {
    detectedPattern = 'Boomerang';
    score = 92;
    critique = 'Lethal Boomerang! Turning the Adversary’s own standard back onto its statement cracked its shield.';
  } else if (/\b(like a|just like|imagine a|metaphor|similar to|as if)\b/.test(lower)) {
    detectedPattern = 'Mirror Leap';
    score = 85;
    critique = 'Clean Mirror Leap! Lateral metaphors bypass defensive logic effortlessly.';
  } else if (/\b(years|decade|everyone|generation|five minutes|long term|short term|big picture)\b/.test(lower)) {
    detectedPattern = 'Time-Zoom';
    score = 84;
    critique = 'Great Time-Zoom — shifting time and scale shrank the Adversary’s problem frame.';
  } else if (/\b(more important|matters more|above|higher|priority|integrity|mission)\b/.test(lower)) {
    detectedPattern = 'Trump Card';
    score = 90;
    critique = 'Dominant Trump Card! Stacking a higher value cleanly trumped the Adversary’s objection.';
  } else if (/\b(exception|never|always|actually|example|people who|counter)\b/.test(lower)) {
    detectedPattern = 'Rule-Breaker';
    score = 82;
    critique = 'Clean Rule-Breaker — concrete exceptions immediately collapse rigid generalizations.';
  } else if (/\b(how specifically|how do you know|picture|voice|evidence|test)\b/.test(lower)) {
    detectedPattern = 'Truth Audit';
    score = 87;
    critique = 'Sharp Truth Audit — asking HOW they know forces vague claims into testable reality.';
  } else if (/\b(real goal|real issue|outcome isn't|instead of|point isn't)\b/.test(lower)) {
    detectedPattern = 'Scoreboard Swap';
    score = 88;
    critique = 'Scoreboard Swap! Redirecting the real goal made the Adversary’s objection irrelevant.';
  } else if (/\b(only believe|comes from|assumption|presuppos|frame|belief about)\b/.test(lower)) {
    detectedPattern = 'Outframe';
    score = 91;
    critique = 'Master-level Outframe! Stepping outside the conversation stripped the trap of its authority.';
  } else if (/\b(which part|specifically|step|piece|break down|micro)\b/.test(lower)) {
    detectedPattern = 'Shatter';
    score = 83;
    critique = 'Precision Shatter — fracturing sweeping labels restores actionable control.';
  } else if (/\b(even though)\b/.test(lower)) {
    detectedPattern = 'Spotlight Switch';
    score = 80;
    critique = 'Smooth Spotlight Switch using "even though" to lock the positive outcome in the foreground!';
  }

  if (input.trim().length < 22) {
    score = Math.max(45, score - 22);
    critique = 'Too brief — build a fuller reframe that redirects their claim toward a wider Outcome or Feedback frame.';
  }

  const counterLines = [
    {
      text: 'Clever wording — yet aren’t you just dressing up wishful thinking to avoid facing hard reality? If everyone believed that, nothing disciplined would ever get done!',
      pattern: 'Time-Zoom + Outframe',
    },
    {
      text: 'You’re slick with frames, I’ll grant you that. Still, history proves people revert to old habits 95% of the time — why should your argument change anything today?',
      pattern: 'Rule-Breaker + Problem Frame',
    },
    {
      text: 'Notice how hard you’re working to convince me — doesn’t needing to argue so hard prove you secretly doubt your own premise?',
      pattern: 'Boomerang Trap',
    },
    {
      text: 'Every frame I throw at you, you pivot effortlessly... You’ve matched my flexibility. The frame is yours.',
      pattern: 'Frame Surrender',
    },
  ];
  const counter = counterLines[Math.min(turn, counterLines.length - 1)];
  const bossDamage = Math.round((score / 100) * 38);

  return {
    bossResponse: counter.text,
    detectedPattern,
    frameShiftScore: score,
    critique,
    bossDamage,
    bossCounterPattern: counter.pattern,
  };
}

export const PracticeArena: React.FC<PracticeArenaProps> = ({
  userLevel,
  graduated,
  bossesDefeated,
  proxmoxConnected,
  onGainXp,
  onRecordAnswer,
  onBossDefeated,
}) => {
  const [subMode, setSubMode] = useState<'spot' | 'boss'>('spot');

  const [drillIdx, setDrillIdx] = useState(0);
  const [streak, setStreak] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);
  const [scoreCount, setScoreCount] = useState({ correct: 0, total: 0 });

  const [activeBossId, setActiveBossId] = useState<string | null>(null);
  const [bossHp, setBossHp] = useState(100);
  const [roundIdx, setRoundIdx] = useState(0);
  const [lastMoveResult, setLastMoveResult] = useState<BossMoveOption | null>(null);
  const [sandboxUnlockBoss, setSandboxUnlockBoss] = useState(false);

  const [useProxmoxLive, setUseProxmoxLive] = useState(false);
  const [sparInput, setSparInput] = useState('');
  const [sparBusy, setSparBusy] = useState(false);
  const [sparStatusMsg, setSparStatusMsg] = useState('');
  const [sparHistory, setSparHistory] = useState<
    Array<{
      role: 'boss' | 'user';
      text: string;
      pattern?: string;
      score?: number;
      critique?: string;
      damage?: number;
    }>
  >([]);

  const drill = PATTERN_SPOT_DRILLS[drillIdx % PATTERN_SPOT_DRILLS.length];

  const shuffledOptions = useMemo(() => {
    const ids = [drill.correctPatternId, ...drill.distractorIds];
    return ids.sort(
      (a, b) => ((a.charCodeAt(0) + drillIdx * 7) % 13) - ((b.charCodeAt(0) + drillIdx * 7) % 13)
    );
  }, [drill, drillIdx]);

  const handleSpotPick = (patternId: string) => {
    if (selectedChoice) return;
    setSelectedChoice(patternId);
    const isCorrect = patternId === drill.correctPatternId;
    setScoreCount((s) => ({ correct: s.correct + (isCorrect ? 1 : 0), total: s.total + 1 }));
    onRecordAnswer?.(isCorrect);
    if (isCorrect) {
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      sound.playCombo(nextStreak);
      const bonus = Math.min(30, nextStreak * 5);
      onGainXp(25 + bonus, drill.correctPatternId, `Spotted ${PATTERN_MAP[patternId]?.shortName} (${nextStreak}x)`);
    } else {
      setStreak(0);
      sound.playError();
    }
  };

  const nextDrill = () => {
    sound.playClick();
    setSelectedChoice(null);
    setDrillIdx((i) => (i + 1) % PATTERN_SPOT_DRILLS.length);
  };

  const activeBoss: BossEncounter | undefined = BOSS_ENCOUNTERS.find((b) => b.id === activeBossId);

  const startBoss = (boss: BossEncounter) => {
    sound.playSwap();
    setActiveBossId(boss.id);
    setBossHp(boss.maxHp);
    setRoundIdx(0);
    setLastMoveResult(null);
    if (boss.isLiveFinalBoss) {
      setSparHistory([
        {
          role: 'boss',
          text: '“So you think a few clever pivots can dismantle an entrenched belief? Prove it. People never truly change — they just recycle the same excuses with prettier labels.”',
          pattern: 'Universal Trap + Cynical Outframe',
        },
      ]);
      setSparStatusMsg('');
    }
  };

  const handleBossOption = (opt: BossMoveOption) => {
    if (!activeBoss || lastMoveResult) return;
    setLastMoveResult(opt);
    if (opt.isTrap) {
      sound.playError();
      setBossHp((hp) => Math.min(activeBoss.maxHp, hp + 10));
    } else {
      sound.playBossHit();
      const nextHp = Math.max(0, bossHp - opt.damage);
      setBossHp(nextHp);
      onGainXp(35, opt.patternId, `Boss Hit: ${PATTERN_MAP[opt.patternId]?.shortName}`);
      if (nextHp === 0) {
        setTimeout(() => {
          sound.playLevelUp();
          onBossDefeated(activeBoss.id, 180);
        }, 450);
      }
    }
  };

  const handleSendLiveSpar = async () => {
    if (!sparInput.trim() || sparBusy || !activeBoss) return;
    const message = sparInput.trim();
    setSparInput('');
    setSparBusy(true);
    sound.playClick();

    const updatedHistory = [...sparHistory, { role: 'user' as const, text: message }];
    setSparHistory(updatedHistory);

    let reply: ProxmoxSparReply | null = null;

    if (useProxmoxLive) {
      setSparStatusMsg('Enqueuing turn in Cloudflare D1 → waiting for Proxmox VM worker...');
      const enqueued = await enqueueProxmoxSpar({
        sessionId: `spar-${Date.now()}`,
        bossId: activeBoss.id,
        userMessage: message,
        history: updatedHistory.map((m) => ({ role: m.role, text: m.text, pattern: m.pattern })),
      });

      if (enqueued?.jobId) {
        for (let attempt = 0; attempt < 16; attempt++) {
          await new Promise((r) => setTimeout(r, 1500));
          const status = await pollProxmoxSparStatus(enqueued.jobId);
          if (status?.status === 'completed' && status.reply) {
            reply = status.reply;
            setSparStatusMsg('Proxmox Live Agent responded!');
            break;
          }
          if (status?.status === 'failed') {
            setSparStatusMsg(`Proxmox agent error (${status.error || 'unknown'}) — falling back to instant evaluator.`);
            break;
          }
        }
      }
      if (!reply) {
        setSparStatusMsg('Live Agent did not claim in time — using instant Frame-Craft evaluator.');
      }
    }

    if (!reply) {
      await new Promise((r) => setTimeout(r, 420));
      const userTurns = updatedHistory.filter((h) => h.role === 'user').length - 1;
      reply = evaluateLocalSparMove(message, userTurns);
    }

    sound.playBossHit();
    const nextHp = Math.max(0, bossHp - reply.bossDamage);
    setBossHp(nextHp);
    onGainXp(Math.round(reply.frameShiftScore / 2), undefined, `Live Spar (${reply.detectedPattern})`);

    setSparHistory((prev) => [
      ...prev.slice(0, -1),
      {
        role: 'user',
        text: message,
        pattern: reply.detectedPattern,
        score: reply.frameShiftScore,
        critique: reply.critique,
        damage: reply.bossDamage,
      },
      {
        role: 'boss',
        text:
          nextHp === 0
            ? '“...Masterful. Every frame I built collapsed into options. You own the conversation.”'
            : `“${reply.bossResponse}”`,
        pattern: nextHp === 0 ? 'DEFEATED' : reply.bossCounterPattern,
      },
    ]);

    if (nextHp === 0) {
      sound.playLevelUp();
      onBossDefeated(activeBoss.id, 350);
    }
    setSparBusy(false);
  };

  return (
    <div className="space-y-5">
      {/* Header + Submode Switch */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono-tech text-[11px] font-bold uppercase tracking-[0.22em] text-amber-700 dark:text-amber-300">
            MENTIS LABS · SPEED & COMBAT GYM
          </p>
          <h2 className="font-editorial text-3xl tracking-tight text-slate-900 sm:text-4xl dark:text-[#F5F2EB]">
            The Crucible
          </h2>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setSubMode('spot');
            }}
            className={`inline-flex items-center gap-2 rounded-2xl border-2 px-4 py-2 text-xs font-bold transition ${
              subMode === 'spot'
                ? 'border-indigo-600 bg-indigo-600 text-white shadow-[0_3px_0_#3730A3] dark:border-amber-400 dark:bg-amber-400 dark:text-slate-950 dark:shadow-[0_3px_0_#9A6E14]'
                : 'btn-3d-neutral text-slate-600 dark:text-slate-300'
            }`}
          >
            <Target className="h-4 w-4" /> Reflex Blitz
          </button>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setSubMode('boss');
            }}
            className={`inline-flex items-center gap-2 rounded-2xl border-2 px-4 py-2 text-xs font-bold transition ${
              subMode === 'boss'
                ? 'border-rose-600 bg-rose-600 text-white shadow-[0_3px_0_#9F1239]'
                : 'btn-3d-neutral text-slate-600 dark:text-slate-300'
            }`}
          >
            <Swords className="h-4 w-4" /> Frame Duels
          </button>
        </div>
      </div>

      {/* MODE A: REFLEX BLITZ */}
      {subMode === 'spot' && (
        <div className="space-y-4">
          <div className="glass-panel flex flex-wrap items-center justify-between gap-2 rounded-2xl px-4 py-3">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-3 py-0.5 font-mono-tech text-xs font-extrabold text-amber-800 dark:border-amber-400/50 dark:bg-amber-400/15 dark:text-amber-200">
                <Flame className="h-3.5 w-3.5" /> {streak}x COMBO
              </span>
              <span className="font-mono-tech text-xs font-semibold text-slate-600 dark:text-slate-400">
                ACCURACY:{' '}
                {scoreCount.total > 0 ? Math.round((scoreCount.correct / scoreCount.total) * 100) : 100}% (
                {scoreCount.correct}/{scoreCount.total})
              </span>
            </div>
            <span className="rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 font-mono-tech text-[10px] font-bold uppercase text-indigo-700 dark:border-indigo-400/40 dark:bg-indigo-400/15 dark:text-indigo-200">
              TIER: {drill.difficulty}
            </span>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={drill.id}
              initial={{ opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -14 }}
              className="glass-panel rounded-3xl p-5 space-y-4"
            >
              <div className="space-y-3">
                <div className="rounded-2xl border border-rose-200 bg-rose-50/75 p-3.5 dark:border-rose-500/30 dark:bg-rose-950/20">
                  <p className="font-mono-tech text-[10px] font-bold uppercase text-rose-700 dark:text-rose-300">
                    INCOMING CLAIM / OBJECTION
                  </p>
                  <p className="mt-1 text-sm font-medium text-slate-800 dark:text-slate-200">
                    “{drill.claim}”
                  </p>
                </div>
                <div className="rounded-2xl border border-indigo-200 bg-indigo-50/75 p-4 dark:border-indigo-400/35 dark:bg-indigo-950/25">
                  <p className="font-mono-tech text-[10px] font-bold uppercase text-indigo-700 dark:text-indigo-300">
                    FRAME-CRAFT COUNTER
                  </p>
                  <p className="mt-1 font-editorial text-2xl leading-snug text-slate-900 dark:text-[#F5F2EB]">
                    “{drill.response}”
                  </p>
                </div>
              </div>

              <p className="font-mono-tech text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                WHICH MOVE & GEOMETRIC TRANSFORMATION WAS FIRED?
              </p>

              <div className="grid gap-2.5 sm:grid-cols-2">
                {shuffledOptions.map((pid) => {
                  const pat = PATTERN_MAP[pid];
                  if (!pat) return null;
                  const isPicked = selectedChoice === pid;
                  const isCorrect = pid === drill.correctPatternId;
                  const reveal = Boolean(selectedChoice);

                  return (
                    <button
                      key={pid}
                      type="button"
                      disabled={reveal}
                      onClick={() => handleSpotPick(pid)}
                      className={`flex items-center gap-3 rounded-2xl border-2 p-3.5 text-left transition ${
                        reveal
                          ? isCorrect
                            ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-500/20'
                            : isPicked
                              ? 'border-rose-500 bg-rose-50 dark:bg-rose-500/20'
                              : 'border-[#E6E0D5] bg-[#FAF8F4] opacity-45 dark:border-slate-800/60 dark:bg-slate-950/40'
                          : 'border-[#E6E0D5] bg-white shadow-[0_3px_0_#E6E0D5] hover:border-indigo-400 active:translate-y-[2px] dark:border-slate-700/80 dark:bg-[#171A24] dark:shadow-[0_3px_0_#0D0F16] dark:hover:border-amber-400/60'
                      }`}
                    >
                      <PatternGlyph patternId={pid} size={36} className="shrink-0" />
                      <div>
                        <p className="text-sm font-bold text-slate-900 dark:text-white">
                          #{pat.number} {pat.name}
                        </p>
                        <p className="font-mono-tech text-[10px] text-slate-500 dark:text-slate-400">
                          {pat.shapeLabel}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {selectedChoice && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex flex-col gap-3 rounded-2xl border border-[#E6E0D5] bg-[#FAF8F4] p-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-700 dark:bg-slate-950/90"
                >
                  <div>
                    <p
                      className={`font-mono-tech text-xs font-extrabold uppercase ${
                        selectedChoice === drill.correctPatternId
                          ? 'text-emerald-700 dark:text-emerald-300'
                          : 'text-rose-700 dark:text-rose-300'
                      }`}
                    >
                      {selectedChoice === drill.correctPatternId
                        ? `DIRECT HIT! +${25 + Math.min(30, streak * 5)} XP`
                        : `MISSED — IT WAS ${PATTERN_MAP[drill.correctPatternId]?.name.toUpperCase()}`}
                    </p>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{drill.breakdown}</p>
                  </div>
                  <button
                    type="button"
                    onClick={nextDrill}
                    className="btn-3d-primary shrink-0 rounded-xl px-4 py-2.5 text-xs font-extrabold"
                  >
                    Next Challenge →
                  </button>
                </motion.div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      )}

      {/* MODE B: FRAME DUELS & FINAL BOSS ROSTER */}
      {subMode === 'boss' && !activeBoss && (
        <div className="grid gap-4 md:grid-cols-2">
          {BOSS_ENCOUNTERS.map((boss) => {
            const defeated = bossesDefeated.includes(boss.id);
            const locked = boss.isLiveFinalBoss
              ? !(graduated || userLevel >= boss.unlockLevel || sandboxUnlockBoss)
              : userLevel < boss.unlockLevel && !sandboxUnlockBoss;
            const style = ACCENT_STYLES[boss.accent];

            return (
              <div
                key={boss.id}
                className={`glass-panel relative flex flex-col justify-between rounded-3xl p-5 transition ${
                  boss.isLiveFinalBoss
                    ? 'border-2 border-amber-300 dark:border-amber-400/50'
                    : ''
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 font-mono-tech text-[10px] font-bold uppercase ${style.badge}`}
                    >
                      {boss.sectionRef}
                    </span>
                    {defeated ? (
                      <span className="inline-flex items-center gap-1 font-mono-tech text-[11px] font-extrabold text-emerald-600 dark:text-emerald-400">
                        <Trophy className="h-3.5 w-3.5" /> IMMUNIZED
                      </span>
                    ) : locked ? (
                      <span className="inline-flex items-center gap-1 font-mono-tech text-[11px] text-slate-500 dark:text-slate-400">
                        <Lock className="h-3.5 w-3.5" /> LVL {boss.unlockLevel}+
                      </span>
                    ) : (
                      <span className="font-mono-tech text-[11px] font-bold text-amber-700 dark:text-amber-300">
                        READY
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 className="font-editorial text-2xl text-slate-900 sm:text-3xl dark:text-[#F5F2EB]">
                      {boss.name}
                    </h3>
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">{boss.title}</p>
                  </div>

                  <p className="rounded-2xl border border-[#E6E0D5] bg-[#FAF8F4] p-3 text-xs italic text-slate-700 dark:border-slate-800 dark:bg-slate-950/75 dark:text-slate-300">
                    “{boss.coreVirus}”
                  </p>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {boss.description}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2">
                  {locked ? (
                    <button
                      type="button"
                      onClick={() => {
                        sound.playSwap();
                        setSandboxUnlockBoss(true);
                      }}
                      className="btn-3d-neutral inline-flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-bold text-amber-700 dark:text-amber-200"
                    >
                      <Unlock className="h-3.5 w-3.5" />
                      Unlock Early (Personal Sandbox Override)
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => startBoss(boss)}
                      className="btn-3d-primary inline-flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3 text-xs font-extrabold uppercase tracking-wider"
                    >
                      <Swords className="h-4 w-4" />
                      {boss.isLiveFinalBoss ? 'Enter Final Boss Live Spar' : 'Engage Boss'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ACTIVE SCRIPTED BOSS BATTLE */}
      {subMode === 'boss' && activeBoss && !activeBoss.isLiveFinalBoss && (
        <div className="glass-panel-glow rounded-3xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="font-mono-tech text-[10px] font-bold uppercase text-rose-600 dark:text-rose-300">
                FRAME DUEL · ROUND {roundIdx + 1}/{activeBoss.rounds.length}
              </span>
              <h3 className="font-editorial text-3xl text-slate-900 dark:text-[#F5F2EB]">
                {activeBoss.name}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                setActiveBossId(null);
              }}
              className="btn-3d-neutral rounded-xl px-3 py-1.5 text-xs font-bold text-slate-600 dark:text-slate-300"
            >
              ← Exit Arena
            </button>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between font-mono-tech text-xs font-bold">
              <span className="text-rose-600 dark:text-rose-300">ADVERSARY FRAME INTEGRITY</span>
              <span className="text-slate-900 dark:text-white">
                {bossHp} / {activeBoss.maxHp} HP
              </span>
            </div>
            <div className="h-3 overflow-hidden rounded-full bg-[#E8E2D6] dark:bg-slate-800">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-rose-500 via-amber-500 to-indigo-500"
                animate={{ width: `${(bossHp / activeBoss.maxHp) * 100}%` }}
                transition={{ type: 'spring', stiffness: 120 }}
              />
            </div>
          </div>

          {bossHp === 0 ? (
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="rounded-2xl border border-emerald-300 bg-emerald-50 p-6 text-center space-y-3 dark:border-emerald-400/60 dark:bg-emerald-950/30"
            >
              <Trophy className="mx-auto h-10 w-10 text-amber-500 dark:text-amber-300" />
              <h4 className="font-editorial text-3xl text-slate-900 dark:text-white">
                Adversary Outframed!
              </h4>
              <p className="text-sm text-emerald-800 dark:text-emerald-200">
                You dismantled {activeBoss.name} without falling into its trap. (+180 Bonus XP)
              </p>
              <button
                type="button"
                onClick={() => setActiveBossId(null)}
                className="btn-3d-emerald rounded-xl px-5 py-2.5 text-xs font-extrabold"
              >
                Return to Boss Roster
              </button>
            </motion.div>
          ) : (
            (() => {
              const round = activeBoss.rounds[Math.min(roundIdx, activeBoss.rounds.length - 1)];
              return (
                <div className="space-y-4">
                  <div className="rounded-2xl border border-rose-200 bg-rose-50/80 p-4 space-y-2 dark:border-rose-500/35 dark:bg-rose-950/25">
                    <div className="flex items-center gap-2 font-mono-tech text-[10px] font-bold uppercase text-rose-700 dark:text-rose-300">
                      <ShieldAlert className="h-3.5 w-3.5" />
                      {round.bossTactic}
                    </div>
                    <p className="font-editorial text-2xl text-slate-900 dark:text-[#F5F2EB]">
                      {round.bossQuote}
                    </p>
                    <p className="font-mono-tech text-[11px] font-semibold text-amber-700 dark:text-amber-300/90">
                      {round.virusAlert}
                    </p>
                  </div>

                  <div className="space-y-2.5">
                    {round.options.map((opt) => {
                      const pat = PATTERN_MAP[opt.patternId];
                      const chosen = lastMoveResult?.id === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          disabled={Boolean(lastMoveResult)}
                          onClick={() => handleBossOption(opt)}
                          className={`flex w-full items-start gap-3 rounded-2xl border-2 p-3.5 text-left transition ${
                            chosen
                              ? opt.isTrap
                                ? 'border-rose-500 bg-rose-50 dark:bg-rose-500/20'
                                : 'border-emerald-500 bg-emerald-50 dark:bg-emerald-500/20'
                              : 'border-[#E6E0D5] bg-white shadow-[0_3px_0_#E6E0D5] hover:border-indigo-400 disabled:opacity-45 dark:border-slate-700/80 dark:bg-[#171A24] dark:shadow-[0_3px_0_#0D0F16] dark:hover:border-amber-400/60'
                          }`}
                        >
                          <PatternGlyph patternId={opt.patternId} size={32} className="mt-0.5 shrink-0" />
                          <div className="space-y-1">
                            <span className="font-mono-tech text-[10px] font-bold uppercase text-indigo-700 dark:text-amber-300">
                              {pat?.name}
                            </span>
                            <p className="text-xs leading-relaxed text-slate-800 sm:text-sm dark:text-slate-100">
                              {opt.text}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {lastMoveResult && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="rounded-2xl border border-[#E6E0D5] bg-[#FAF8F4] p-4 space-y-2.5 dark:border-slate-700 dark:bg-slate-950/90"
                    >
                      <p className="text-sm italic text-slate-800 dark:text-slate-200">
                        {lastMoveResult.bossReaction}
                      </p>
                      <p
                        className={`text-xs font-bold ${
                          lastMoveResult.isTrap
                            ? 'text-rose-700 dark:text-rose-300'
                            : 'text-emerald-700 dark:text-emerald-300'
                        }`}
                      >
                        {lastMoveResult.coachNote}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          sound.playClick();
                          if (!lastMoveResult.isTrap && roundIdx < activeBoss.rounds.length - 1) {
                            setRoundIdx((r) => r + 1);
                          }
                          setLastMoveResult(null);
                        }}
                        className="btn-3d-primary rounded-xl px-4 py-2 text-xs font-extrabold"
                      >
                        {lastMoveResult.isTrap ? 'Retry Round ↺' : 'Next Round →'}
                      </button>
                    </motion.div>
                  )}
                </div>
              );
            })()
          )}
        </div>
      )}

      {/* LIVE FINAL BOSS FREE-FORM SPARRING */}
      {subMode === 'boss' && activeBoss && activeBoss.isLiveFinalBoss && (
        <div className="glass-panel-glow rounded-3xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="font-mono-tech text-[10px] font-bold uppercase text-indigo-600 dark:text-amber-300">
                FINAL BOSS · LIVE CONVERSATIONAL SPARRING
              </span>
              <h3 className="font-editorial text-3xl text-slate-900 dark:text-[#F5F2EB]">
                {activeBoss.name}
              </h3>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  sound.playSwap();
                  setUseProxmoxLive((v) => !v);
                }}
                className={`inline-flex items-center gap-1.5 rounded-xl border-2 px-3 py-1.5 font-mono-tech text-[11px] font-bold transition ${
                  useProxmoxLive
                    ? 'border-violet-500 bg-violet-50 text-violet-800 dark:bg-violet-500/20 dark:text-violet-200'
                    : 'btn-3d-neutral text-slate-600 dark:text-slate-300'
                }`}
              >
                <Cpu className="h-3.5 w-3.5" />
                {useProxmoxLive ? 'Proxmox VM Bridge: ON' : 'Engine: Instant Local'}
              </button>
              <button
                type="button"
                onClick={() => setActiveBossId(null)}
                className="btn-3d-neutral rounded-xl px-3 py-1.5 text-xs font-bold text-slate-600 dark:text-slate-300"
              >
                ← Exit
              </button>
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between font-mono-tech text-xs font-bold">
              <span className="text-indigo-700 dark:text-amber-300">ADVERSARY SHIELD</span>
              <span className="text-slate-900 dark:text-white">
                {bossHp} / {activeBoss.maxHp} HP
              </span>
            </div>
            <div className="h-3 overflow-hidden rounded-full bg-[#E8E2D6] dark:bg-slate-800">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-indigo-600 via-violet-500 to-rose-500 dark:from-amber-400 dark:via-indigo-400 dark:to-rose-500"
                animate={{ width: `${(bossHp / activeBoss.maxHp) * 100}%` }}
              />
            </div>
          </div>

          {useProxmoxLive && !proxmoxConnected && (
            <p className="rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 font-mono-tech text-[11px] text-amber-900 dark:border-amber-400/35 dark:bg-amber-950/30 dark:text-amber-200">
              Note: Configure the Proxmox Live Agent in Profile → Advanced to route live turns to your server (otherwise it falls back automatically to the instant evaluator).
            </p>
          )}

          <div className="max-h-[380px] space-y-3 overflow-y-auto rounded-2xl border border-[#E6E0D5] bg-[#FAF8F4] p-4 dark:border-slate-800 dark:bg-slate-950/80">
            {sparHistory.map((msg, i) => (
              <div
                key={i}
                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[90%] rounded-2xl border p-3.5 ${
                    msg.role === 'user'
                      ? 'border-indigo-200 bg-indigo-50 text-slate-900 dark:border-indigo-400/40 dark:bg-indigo-950/35 dark:text-indigo-50'
                      : 'border-rose-200 bg-white text-slate-900 shadow-xs dark:border-rose-500/35 dark:bg-rose-950/20 dark:text-slate-100'
                  }`}
                >
                  <div className="mb-1 flex flex-wrap items-center gap-2 font-mono-tech text-[10px] font-bold uppercase">
                    <span
                      className={
                        msg.role === 'user'
                          ? 'text-indigo-700 dark:text-indigo-300'
                          : 'text-rose-700 dark:text-rose-300'
                      }
                    >
                      {msg.role === 'user' ? 'YOU' : activeBoss.name}
                    </span>
                    {msg.pattern && (
                      <span className="rounded bg-amber-100 px-1.5 py-0.5 text-amber-800 dark:bg-slate-900/90 dark:text-amber-300">
                        {msg.pattern}
                      </span>
                    )}
                    {typeof msg.damage === 'number' && (
                      <span className="text-emerald-700 dark:text-emerald-300">
                        -{msg.damage} HP ({msg.score}/100)
                      </span>
                    )}
                  </div>
                  <p className="text-sm leading-relaxed">{msg.text}</p>
                  {msg.critique && (
                    <p className="mt-2 border-t border-indigo-200/70 pt-1.5 text-[11px] font-medium text-emerald-700 dark:border-slate-700/60 dark:text-emerald-200">
                      <Sparkles className="mr-1 inline h-3 w-3" />
                      {msg.critique}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>

          {sparStatusMsg && (
            <p className="font-mono-tech text-[11px] font-semibold text-violet-700 dark:text-violet-300">
              {sparStatusMsg}
            </p>
          )}

          {bossHp > 0 ? (
            <div className="flex gap-2">
              <input
                value={sparInput}
                onChange={(e) => setSparInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendLiveSpar();
                  }
                }}
                placeholder="Type your Frame-Craft counter (e.g. Boomerang, Outframe, Heart-Read, Mirror Leap)..."
                className="flex-1 rounded-2xl border-2 border-[#E6E0D5] bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-amber-400"
              />
              <button
                type="button"
                disabled={sparBusy || !sparInput.trim()}
                onClick={handleSendLiveSpar}
                className="btn-3d-primary inline-flex items-center gap-1.5 rounded-2xl px-5 py-3 text-xs font-extrabold uppercase disabled:opacity-40"
              >
                <Send className="h-4 w-4" />
                {sparBusy ? '...' : 'Fire'}
              </button>
            </div>
          ) : (
            <div className="rounded-2xl border border-emerald-300 bg-emerald-50 p-4 text-center dark:border-emerald-400/50 dark:bg-emerald-950/30">
              <p className="font-editorial text-2xl text-emerald-900 dark:text-emerald-200">
                FINAL BOSS DEFEATED — MASTER OF DOUBLE SPEAK! (+350 XP)
              </p>
              <button
                type="button"
                onClick={() => startBoss(activeBoss)}
                className="btn-3d-emerald mt-2 rounded-xl px-4 py-2 text-xs font-extrabold"
              >
                Spar Again ↺
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
