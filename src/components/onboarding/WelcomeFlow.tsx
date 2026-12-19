import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Briefcase,
  HeartHandshake,
  Brain,
  RotateCcw,
  Sparkles,
  X,
  CheckCircle2,
  Compass,
} from 'lucide-react';
import type { AccentColor } from '../../types/game';
import { ACCENT_STYLES, AtelierCard, Button3D, SectionPill } from '../ui/Primitives';
import { PatternGlyph } from '../ui/PatternGlyph';
import { sound } from '../../lib/sound';

interface DemoScenario {
  id: string;
  chipLabel: string;
  context: string;
  incoming: string;
  moveId: string;
  moveName: string;
  accent: AccentColor;
  comeback: string;
  whyItWorks: string;
}

const DEMO_SCENARIOS: DemoScenario[] = [
  {
    id: 'stubborn',
    chipLabel: 'Criticism',
    context: 'Heated Pushback',
    incoming: '“You’re being way too stubborn.”',
    moveId: 'redefining',
    moveName: 'Word-Flip',
    accent: 'gold',
    comeback:
      '“I’m not trying to be stubborn — I’m being thorough so we don’t have to redo this twice.”',
    whyItWorks:
      'Swapping one stinging label for a fair synonym keeps the exact same facts while instantly cooling defensiveness.',
  },
  {
    id: 'expensive',
    chipLabel: 'Pricing',
    context: 'Work & Negotiation',
    incoming: '“This is way too expensive.”',
    moveId: 'intention',
    moveName: 'Heart-Read',
    accent: 'indigo',
    comeback:
      '“I can tell you’re protecting your budget so every dollar delivers real return — let’s check how this lowers total cost.”',
    whyItWorks:
      'Honoring the healthy motive behind an objection drops their armor so they actually hear your value.',
  },
  {
    id: 'freeze',
    chipLabel: 'Inner Critic',
    context: 'Self-Doubt',
    incoming: '“I always freeze under pressure.”',
    moveId: 'change-frame-size',
    moveName: 'Spotlight Switch',
    accent: 'emerald',
    comeback:
      '“Even though I feel a rush of nerves at the start, I’ve prepared deeply and find my rhythm within thirty seconds.”',
    whyItWorks:
      'Putting “even though” in front of nerves moves fear into harmless background weather and spotlights your capability.',
  },
];

const USE_CASES = [
  {
    icon: Briefcase,
    title: 'Work & Negotiations',
    description: 'Turn price pushback, tough feedback, and skeptical rooms into calm, constructive momentum.',
    accent: 'indigo' as AccentColor,
  },
  {
    icon: HeartHandshake,
    title: 'Family & Relationships',
    description: 'Break repeating blame loops and respond to sharp remarks without escalating the heat.',
    accent: 'gold' as AccentColor,
  },
  {
    icon: Brain,
    title: 'Your Inner Critic',
    description: 'Catch rigid all-or-nothing self-talk mid-thought and rewrite it in seconds.',
    accent: 'emerald' as AccentColor,
  },
];

export interface WelcomeFlowProps {
  isOpen: boolean;
  isFirstVisit: boolean;
  isAuthenticated?: boolean;
  onStartFirstLesson: () => void;
  onExploreOnOwn: () => void;
  onOpenAuth?: () => void;
}

export const WelcomeFlow: React.FC<WelcomeFlowProps> = ({
  isOpen,
  isFirstVisit,
  isAuthenticated = false,
  onStartFirstLesson,
  onExploreOnOwn,
  onOpenAuth,
}) => {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [flippedIds, setFlippedIds] = useState<Record<string, boolean>>({});

  if (!isOpen) return null;

  const activeDemo = DEMO_SCENARIOS[selectedIndex];
  const isFlipped = Boolean(flippedIds[activeDemo.id]);
  const accentStyle = ACCENT_STYLES[activeDemo.accent];

  const handleSelectScenario = (index: number) => {
    sound.playClick();
    setSelectedIndex(index);
  };

  const handleToggleFlip = () => {
    sound.playSwap();
    setFlippedIds((prev) => ({
      ...prev,
      [activeDemo.id]: !prev[activeDemo.id],
    }));
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto atelier-canvas text-[#141624] dark:text-[#F5F2EB]"
      role="dialog"
      aria-modal="true"
      aria-label="Welcome to Double Speak"
    >
      <div className="mx-auto flex min-h-full w-full max-w-3xl flex-col px-4 pb-10 pt-4 sm:px-6 sm:py-8 pt-safe pb-safe">
        {/* Top studio bar */}
        <div className="mb-5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-indigo-800 text-amber-300 shadow-sm dark:from-indigo-500 dark:to-violet-700">
              <Sparkles className="h-4 w-4" />
            </div>
            <div className="min-w-0 leading-tight">
              <div className="truncate text-xs font-extrabold uppercase tracking-[0.16em] text-[#141624] dark:text-[#F5F2EB]">
                Double Speak
              </div>
              <div className="truncate text-[11px] font-medium text-[#52576E] dark:text-[#A4AAC0]">
                Mentis Labs · Frame-Craft Trainer
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {!isAuthenticated && onOpenAuth && (
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onOpenAuth();
                }}
                className="rounded-xl border border-[#E5DFD3] bg-white px-3 py-1.5 text-xs font-bold text-[#141624] transition hover:border-indigo-300 dark:border-[#282D3E] dark:bg-[#171A24] dark:text-[#F5F2EB] dark:hover:border-indigo-400/50"
              >
                Sign In
              </button>
            )}
            {!isFirstVisit && (
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onExploreOnOwn();
                }}
                aria-label="Close How It Works"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E5DFD3] bg-white text-[#52576E] transition hover:text-[#141624] dark:border-[#282D3E] dark:bg-[#171A24] dark:text-[#A4AAC0] dark:hover:text-[#F5F2EB]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Editorial Hero */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="mb-6 text-center"
        >
          <div className="mb-3 flex justify-center">
            <SectionPill color="gold">
              <Sparkles className="h-3 w-3" />
              5-Minute Daily Brain Trainer
            </SectionPill>
          </div>
          <h1 className="font-editorial text-[2.35rem] leading-[1.08] text-[#141624] sm:text-5xl dark:text-[#F5F2EB]">
            Think faster in tough conversations.
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-[14.5px] leading-relaxed text-[#52576E] sm:text-base dark:text-[#A4AAC0]">
            Train your reflex to turn sharp criticism, price pushback, and inner self-doubt into calm,
            disarming comebacks — without sounding scripted.
          </p>
        </motion.div>

        {/* Live 1-Tap "Aha!" Interactive Demo Card */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.38, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
          className="mb-6"
        >
          <AtelierCard variant="hero" padding="lg" className="relative overflow-hidden">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono-code text-[11px] font-bold uppercase tracking-[0.14em] text-indigo-700 dark:text-indigo-300">
                Try It Live · 1-Tap Demo
              </span>
              <span className="text-[11px] font-semibold text-[#52576E] dark:text-[#A4AAC0]">
                Pick a pushback, then flip the frame
              </span>
            </div>

            {/* Scenario selector pills */}
            <div className="mb-4 grid grid-cols-3 gap-2">
              {DEMO_SCENARIOS.map((item, idx) => {
                const active = idx === selectedIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectScenario(idx)}
                    className={`rounded-xl border px-2.5 py-2 text-center text-xs font-bold transition ${
                      active
                        ? 'border-indigo-500 bg-indigo-50 text-indigo-800 shadow-xs dark:border-indigo-400 dark:bg-indigo-500/20 dark:text-indigo-200'
                        : 'border-[#E5DFD3] bg-[#F8F6F1] text-[#52576E] hover:border-indigo-300 hover:text-[#141624] dark:border-[#282D3E] dark:bg-[#1E2230] dark:text-[#A4AAC0] dark:hover:text-[#F5F2EB]'
                    }`}
                  >
                    <span className="block truncate">{item.chipLabel}</span>
                  </button>
                );
              })}
            </div>

            {/* Incoming Pushback Bubble */}
            <div className="rounded-2xl border border-rose-200/90 bg-rose-50/70 p-4 dark:border-rose-500/30 dark:bg-rose-500/10">
              <div className="mb-1 flex items-center justify-between gap-2">
                <span className="font-mono-code text-[10px] font-bold uppercase tracking-wider text-rose-700 dark:text-rose-300">
                  Incoming · {activeDemo.context}
                </span>
                <span className="text-[10px] font-semibold text-rose-600/80 dark:text-rose-300/80">
                  Raw Trigger
                </span>
              </div>
              <p className="font-editorial text-2xl leading-snug text-[#141624] sm:text-[1.7rem] dark:text-[#F5F2EB]">
                {activeDemo.incoming}
              </p>
            </div>

            {/* Action / Result Area */}
            <div className="mt-4">
              <AnimatePresence mode="wait">
                {!isFlipped ? (
                  <motion.div
                    key={`cta-${activeDemo.id}`}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2 }}
                    className="flex flex-col items-center gap-2.5 rounded-2xl border border-dashed border-[#D5CCB9] bg-[#F8F6F1]/80 px-4 py-5 text-center dark:border-[#373D54] dark:bg-[#1E2230]/70"
                  >
                    <p className="text-xs font-medium text-[#52576E] dark:text-[#A4AAC0]">
                      Instead of arguing defensively, tap below to see a 1-second Frame-Craft pivot:
                    </p>
                    <Button3D
                      variant="gold"
                      size="md"
                      silent
                      onClick={handleToggleFlip}
                      className="min-w-[200px]"
                    >
                      <span>Flip the Frame</span>
                      <ArrowRight className="h-4 w-4" />
                    </Button3D>
                  </motion.div>
                ) : (
                  <motion.div
                    key={`result-${activeDemo.id}`}
                    initial={{ opacity: 0, scale: 0.97, y: 8 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                    className="rounded-2xl border-2 border-emerald-300/90 bg-emerald-50/75 p-4 dark:border-emerald-500/40 dark:bg-emerald-500/12"
                  >
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`inline-flex h-7 w-7 items-center justify-center rounded-lg border ${accentStyle.badge}`}
                        >
                          <PatternGlyph patternId={activeDemo.moveId} size={16} />
                        </span>
                        <div>
                          <span className="block font-mono-code text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                            Move Applied
                          </span>
                          <span className="text-xs font-extrabold text-[#141624] dark:text-[#F5F2EB]">
                            {activeDemo.moveName}
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={handleToggleFlip}
                        className="inline-flex items-center gap-1 rounded-lg border border-emerald-300/80 bg-white/80 px-2.5 py-1 text-[11px] font-bold text-emerald-800 transition hover:bg-white dark:border-emerald-500/35 dark:bg-[#171A24] dark:text-emerald-200"
                      >
                        <RotateCcw className="h-3 w-3" />
                        Reset
                      </button>
                    </div>

                    <p className="font-editorial text-[1.45rem] leading-snug text-[#141624] sm:text-2xl dark:text-[#F5F2EB]">
                      {activeDemo.comeback}
                    </p>

                    <div className="mt-3 flex items-start gap-2 rounded-xl bg-white/85 px-3 py-2.5 text-xs leading-relaxed text-[#52576E] dark:bg-[#171A24]/90 dark:text-[#A4AAC0]">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      <span>
                        <strong className="font-bold text-[#141624] dark:text-[#F5F2EB]">Why it disarms: </strong>
                        {activeDemo.whyItWorks}
                      </span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </AtelierCard>
        </motion.div>

        {/* 3 Everyday Use-Case Cards */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.38, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          className="mb-7 grid grid-cols-1 gap-3 sm:grid-cols-3"
        >
          {USE_CASES.map((item) => {
            const Icon = item.icon;
            const style = ACCENT_STYLES[item.accent];
            return (
              <AtelierCard key={item.title} padding="sm" className="flex flex-col gap-2">
                <div className="flex items-center gap-2.5">
                  <span
                    className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border ${style.badge}`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <h2 className="text-sm font-extrabold text-[#141624] dark:text-[#F5F2EB]">
                    {item.title}
                  </h2>
                </div>
                <p className="text-xs leading-relaxed text-[#52576E] dark:text-[#A4AAC0]">
                  {item.description}
                </p>
              </AtelierCard>
            );
          })}
        </motion.div>

        {/* Primary & Secondary CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.36, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
          className="mt-auto flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-center"
        >
          <Button3D
            variant="primary"
            size="lg"
            onClick={onStartFirstLesson}
            className="w-full sm:w-auto sm:min-w-[290px]"
          >
            <span>Start My First 2-Minute Lesson</span>
            <ArrowRight className="h-4 w-4" />
          </Button3D>

          <Button3D
            variant="neutral"
            size="lg"
            onClick={onExploreOnOwn}
            className="w-full sm:w-auto"
          >
            <Compass className="h-4 w-4" />
            <span>{isFirstVisit ? 'Explore on My Own' : 'Back to App'}</span>
          </Button3D>
        </motion.div>

        <p className="mt-4 text-center text-[11px] font-medium text-[#52576E] dark:text-[#A4AAC0]">
          Play immediately as a guest · Optional free account syncs progress across devices
        </p>
      </div>
    </div>
  );
};
