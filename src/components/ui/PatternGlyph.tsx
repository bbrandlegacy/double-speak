import React from 'react';
import type { AccentColor } from '../../types/game';
import { ACCENT_STYLES } from './Primitives';

interface MoveBlueprintFallback {
  name: string;
  shapeLabel: string;
  accent: AccentColor;
  operationSummary: string;
}

const MOVE_BLUEPRINT_META: Record<string, MoveBlueprintFallback> = {
  intention: {
    name: 'Heart-Read',
    shapeLabel: 'Spotlight the Good Motive',
    accent: 'gold',
    operationSummary: 'Reach behind the harsh surface to validate the hidden positive intent.',
  },
  redefining: {
    name: 'Word-Flip',
    shapeLabel: 'Swap One Loaded Word',
    accent: 'gold',
    operationSummary: 'Replace a heavy trigger word with a truer, calmer synonym.',
  },
  consequence: {
    name: 'Domino Cast',
    shapeLabel: 'Project the Ripple Forward',
    accent: 'gold',
    operationSummary: 'Trace what happens next if this belief runs unchecked.',
  },
  'chunk-down': {
    name: 'Shatter',
    shapeLabel: 'Break Big into Specifics',
    accent: 'indigo',
    operationSummary: 'Slice a sweeping generalization into tiny, testable pieces.',
  },
  'chunk-up': {
    name: 'Ascend',
    shapeLabel: 'Zoom Up to Big Principle',
    accent: 'indigo',
    operationSummary: 'Lift the claim into a wider category where the trap dissolves.',
  },
  analogy: {
    name: 'Mirror Leap',
    shapeLabel: 'Shift to a Sideways Story',
    accent: 'indigo',
    operationSummary: 'Compare the situation to a parallel case with clearer logic.',
  },
  'change-frame-size': {
    name: 'Time-Zoom',
    shapeLabel: 'Expand or Shrink the Window',
    accent: 'emerald',
    operationSummary: 'Zoom out to years or in to minutes until perspective returns.',
  },
  'another-outcome': {
    name: 'Scoreboard Swap',
    shapeLabel: 'Pivot to What Really Matters',
    accent: 'emerald',
    operationSummary: 'Trade a losing scoreboard for the deeper goal everyone wants.',
  },
  'model-of-the-world': {
    name: 'Lens Shift',
    shapeLabel: 'Step Into Another Viewpoint',
    accent: 'emerald',
    operationSummary: 'Show that the claim is one map of reality — not the territory.',
  },
  'reality-strategy': {
    name: 'Truth Audit',
    shapeLabel: 'Inspect How You Know',
    accent: 'violet',
    operationSummary: 'Question the sensory evidence and mental test behind the claim.',
  },
  'counter-example': {
    name: 'Rule-Breaker',
    shapeLabel: 'Find the One Exception',
    accent: 'rose',
    operationSummary: 'Surface a real instance where A happened without causing B.',
  },
  'hierarchy-of-criteria': {
    name: 'Trump Card',
    shapeLabel: 'Elevate a Higher Value',
    accent: 'violet',
    operationSummary: 'Outrank the objection using a value the speaker cares about more.',
  },
  'apply-to-self': {
    name: 'Boomerang',
    shapeLabel: 'Turn the Rule on Itself',
    accent: 'rose',
    operationSummary: 'Evaluate the statement by its own standard so it dissolves itself.',
  },
  'meta-frame': {
    name: 'Outframe',
    shapeLabel: 'Step Outside the Claim',
    accent: 'violet',
    operationSummary: 'Comment on why the person is saying this belief right now.',
  },
};

export interface PatternGlyphProps {
  patternId: string;
  size?: number;
  className?: string;
}

export const PatternGlyph: React.FC<PatternGlyphProps> = ({
  patternId,
  size = 24,
  className = '',
}) => {
  const renderPaths = () => {
    switch (patternId) {
      case 'intention':
        // Heart-Read: warm inner compass / heart core
        return (
          <>
            <circle cx="12" cy="12" r="9.25" strokeOpacity="0.35" />
            <path d="M12 16.5C12 16.5 7 13.4 7 9.9C7 8.2 8.3 7 9.8 7C10.8 7 11.6 7.5 12 8.3C12.4 7.5 13.2 7 14.2 7C15.7 7 17 8.2 17 9.9C17 13.4 12 16.5 12 16.5Z" />
          </>
        );
      case 'redefining':
        // Word-Flip: twin opposing flip arcs around a central facet
        return (
          <>
            <path d="M5.5 9.5C7 6.5 10.5 5 14 6L16.5 7" />
            <path d="M14.5 4.5L17 7.2L13.6 8.3" />
            <path d="M18.5 14.5C17 17.5 13.5 19 10 18L7.5 17" />
            <path d="M9.5 19.5L7 16.8L10.4 15.7" />
            <rect x="9.8" y="9.8" width="4.4" height="4.4" rx="1" transform="rotate(45 12 12)" />
          </>
        );
      case 'consequence':
        // Domino Cast: cascading sequence of planes moving forward
        return (
          <>
            <rect x="3.5" y="7" width="3.8" height="10" rx="1" />
            <rect x="10.2" y="7" width="3.8" height="10" rx="1" transform="rotate(14 12 12)" />
            <rect x="16.5" y="7.8" width="3.8" height="10" rx="1" transform="rotate(30 18.4 12.8)" />
          </>
        );
      case 'chunk-down':
        // Shatter: top solid bar splitting into 3 distinct bottom units
        return (
          <>
            <rect x="5" y="4" width="14" height="4" rx="1.2" />
            <path d="M12 8V12.5" />
            <path d="M10 11L12 13L14 11" />
            <rect x="4" y="15.5" width="4" height="4" rx="1" />
            <rect x="10" y="15.5" width="4" height="4" rx="1" />
            <rect x="16" y="15.5" width="4" height="4" rx="1" />
          </>
        );
      case 'chunk-up':
        // Ascend: lower pieces rising into an overarching apex dome
        return (
          <>
            <path d="M4.5 11.5C6.5 6.8 17.5 6.8 19.5 11.5" />
            <path d="M12 16V8.5" />
            <path d="M9.5 11L12 8.5L14.5 11" />
            <circle cx="6.5" cy="18" r="1.6" />
            <circle cx="12" cy="18" r="1.6" />
            <circle cx="17.5" cy="18" r="1.6" />
          </>
        );
      case 'analogy':
        // Mirror Leap: two parallel nodes linked by a lateral bridge arc
        return (
          <>
            <circle cx="6" cy="15.5" r="3" />
            <circle cx="18" cy="15.5" r="3" />
            <path d="M6.5 12C8 6.5 16 6.5 17.5 12" />
            <path d="M15.2 10.6L17.6 12.2L18.4 9.5" />
          </>
        );
      case 'change-frame-size':
        // Time-Zoom: telescoping concentric aperture corners
        return (
          <>
            <path d="M4 8V5.5C4 4.7 4.7 4 5.5 4H8" />
            <path d="M16 4H18.5C19.3 4 20 4.7 20 5.5V8" />
            <path d="M20 16V18.5C20 19.3 19.3 20 18.5 20H16" />
            <path d="M8 20H5.5C4.7 20 4 19.3 4 18.5V16" />
            <circle cx="12" cy="12" r="4.2" />
            <circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none" />
          </>
        );
      case 'another-outcome':
        // Scoreboard Swap: pivoting arrow shifting to a higher target
        return (
          <>
            <circle cx="7" cy="16.5" r="2.8" strokeOpacity="0.45" />
            <circle cx="17" cy="7.5" r="3.4" />
            <circle cx="17" cy="7.5" r="1.1" fill="currentColor" stroke="none" />
            <path d="M9.5 14.5L14 10" />
            <path d="M10.8 9.8H14.2V13.2" />
          </>
        );
      case 'model-of-the-world':
        // Lens Shift: twin overlapping perspective lenses
        return (
          <>
            <circle cx="9.2" cy="12" r="5.6" />
            <circle cx="14.8" cy="12" r="5.6" strokeOpacity="0.7" />
            <circle cx="12" cy="12" r="1.3" fill="currentColor" stroke="none" />
          </>
        );
      case 'reality-strategy':
        // Truth Audit: precision inspection magnifier over calibration line
        return (
          <>
            <circle cx="10.5" cy="10.5" r="6" />
            <path d="M15 15L19.5 19.5" />
            <path d="M7.8 10.5H13.2" />
            <path d="M10.5 7.8V13.2" />
          </>
        );
      case 'counter-example':
        // Rule-Breaker: uniform rule broken by a bold diamond outlier
        return (
          <>
            <circle cx="5.5" cy="12" r="1.8" strokeOpacity="0.45" />
            <circle cx="10.5" cy="12" r="1.8" strokeOpacity="0.45" />
            <polygon points="17.5,7.2 21,12 17.5,16.8 14,12" />
            <line x1="4" y1="18.5" x2="20" y2="18.5" strokeOpacity="0.35" />
          </>
        );
      case 'hierarchy-of-criteria':
        // Trump Card: tiered bars crowned by an elevated apex diamond
        return (
          <>
            <path d="M5 19H19" />
            <path d="M7.5 15H16.5" />
            <path d="M10 11H14" />
            <polygon points="12,3.5 15.2,6.8 12,10.1 8.8,6.8" />
          </>
        );
      case 'apply-to-self':
        // Boomerang: curved return loop feeding back to origin
        return (
          <>
            <path d="M6.5 13.5C6.5 8 10.8 5 15.5 6.8C19 8.2 19.8 13 17.2 16.2C14.8 19 10.2 18.8 8 16.2" />
            <path d="M10.8 15.2L7.5 16L8.2 19.2" />
            <circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none" />
          </>
        );
      case 'meta-frame':
        // Outframe: outer enclosing frame stepping back around an inner claim box
        return (
          <>
            <rect x="3.5" y="4.5" width="17" height="15" rx="2.5" strokeDasharray="3 2" />
            <rect x="7.5" y="8.5" width="9" height="7" rx="1.4" />
          </>
        );
      default:
        // Default Atelier Prism glyph
        return (
          <>
            <polygon points="12,3.5 20,12 12,20.5 4,12" />
            <circle cx="12" cy="12" r="2.2" />
          </>
        );
    }
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {renderPaths()}
    </svg>
  );
};

export interface BeliefTransformDiagramProps {
  partA: string;
  connector: string;
  partB: string;
  patternId?: string;
  patternName?: string;
  shapeLabel?: string;
  accentColor?: AccentColor;
  compact?: boolean;
  className?: string;
}

export const BeliefTransformDiagram: React.FC<BeliefTransformDiagramProps> = ({
  partA,
  connector,
  partB,
  patternId = 'intention',
  patternName,
  shapeLabel,
  accentColor,
  compact = false,
  className = '',
}) => {
  const fallback = MOVE_BLUEPRINT_META[patternId] ?? {
    name: 'Frame Shift',
    shapeLabel: 'Transform the Equation',
    accent: 'indigo' as AccentColor,
    operationSummary: 'Examine how the hidden link turns a fact into a fixed conclusion.',
  };

  const resolvedName = patternName ?? fallback.name;
  const resolvedShape = shapeLabel ?? fallback.shapeLabel;
  const resolvedAccent = accentColor ?? fallback.accent;
  const accentToken = ACCENT_STYLES[resolvedAccent] ?? ACCENT_STYLES.indigo;
  const strokeHex = accentToken.darkHex;

  const isFractureLink =
    patternId === 'counter-example' || patternId === 'reality-strategy';
  const isOuterWrap =
    patternId === 'meta-frame' ||
    patternId === 'change-frame-size' ||
    patternId === 'model-of-the-world';
  const isBoomerang = patternId === 'apply-to-self';
  const isShiftB =
    patternId === 'another-outcome' ||
    patternId === 'consequence' ||
    patternId === 'hierarchy-of-criteria';
  const isShiftA =
    patternId === 'redefining' ||
    patternId === 'intention' ||
    patternId === 'chunk-down' ||
    patternId === 'chunk-up' ||
    patternId === 'analogy';

  return (
    <div
      className={`blueprint-grid relative overflow-hidden rounded-2xl border border-slate-700/80 text-slate-100 shadow-lg ${
        compact ? 'p-3.5' : 'p-4 sm:p-5'
      } ${className}`}
    >
      {/* Subtle architectural corner marks */}
      <div
        className="pointer-events-none absolute inset-0 opacity-45"
        style={{
          background: `radial-gradient(circle at 88% 12%, ${strokeHex}28, transparent 52%)`,
        }}
      />

      {/* Top plate header */}
      <div className="relative z-10 mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className="inline-flex h-7 w-7 items-center justify-center rounded-lg border"
            style={{
              borderColor: `${strokeHex}66`,
              backgroundColor: `${strokeHex}1F`,
              color: strokeHex,
            }}
          >
            <PatternGlyph patternId={patternId} size={16} />
          </span>
          <div className="leading-tight">
            <div className="font-mono-code text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
              Frame Blueprint
            </div>
            <div className="text-xs font-bold text-slate-100">{resolvedName}</div>
          </div>
        </div>
        <span
          className="rounded-full border px-2.5 py-0.5 font-mono-code text-[10px] font-semibold tracking-wide"
          style={{
            borderColor: `${strokeHex}55`,
            backgroundColor: `${strokeHex}1A`,
            color: strokeHex,
          }}
        >
          {resolvedShape}
        </span>
      </div>

      {/* Equation visual plate */}
      <div
        className={`relative z-10 rounded-xl border transition-all duration-300 ${
          isOuterWrap
            ? 'border-dashed p-3'
            : 'border-slate-700/70 bg-slate-900/55 p-2.5'
        }`}
        style={
          isOuterWrap
            ? {
                borderColor: `${strokeHex}AA`,
                backgroundColor: `${strokeHex}10`,
              }
            : undefined
        }
      >
        {isOuterWrap && (
          <div
            className="mb-2 flex items-center justify-between font-mono-code text-[10px] font-semibold uppercase tracking-wider"
            style={{ color: strokeHex }}
          >
            <span>Outer Frame Layer</span>
            <span>
              {patternId === 'change-frame-size'
                ? '← Zoom Window →'
                : patternId === 'model-of-the-world'
                ? '1 Map Among Many'
                : 'Why This Claim Now?'}
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-[1fr_auto_1fr]">
          {/* Node A */}
          <div
            className={`rounded-lg border px-3 py-2 text-xs transition-all duration-300 ${
              isShiftA
                ? 'bg-slate-900/90 shadow-md'
                : 'border-slate-700/80 bg-slate-900/65 text-slate-200'
            }`}
            style={
              isShiftA
                ? {
                    borderColor: strokeHex,
                    boxShadow: `0 0 0 1px ${strokeHex}40`,
                  }
                : undefined
            }
          >
            <div className="mb-0.5 flex items-center justify-between font-mono-code text-[9px] uppercase tracking-widest text-slate-400">
              <span>Trigger [A]</span>
              {isShiftA && (
                <span style={{ color: strokeHex }}>● Active</span>
              )}
            </div>
            <div className="font-semibold leading-snug text-slate-100">
              {partA || 'Initial event'}
            </div>
          </div>

          {/* Connector Vector */}
          <div className="flex flex-col items-center justify-center px-1 py-0.5">
            <div
              className={`rounded-full border px-2.5 py-0.5 font-mono-code text-[10px] font-bold ${
                isFractureLink ? 'line-through decoration-2' : ''
              }`}
              style={{
                borderColor: isFractureLink ? strokeHex : 'rgba(148,163,184,0.35)',
                backgroundColor: isFractureLink
                  ? `${strokeHex}22`
                  : 'rgba(30,41,59,0.8)',
                color: isFractureLink ? strokeHex : '#CBD5E1',
              }}
            >
              {connector || 'means'}
            </div>
            {isFractureLink && (
              <span
                className="mt-0.5 font-mono-code text-[9px] font-bold uppercase tracking-wider"
                style={{ color: strokeHex }}
              >
                Link Tested
              </span>
            )}
          </div>

          {/* Node B */}
          <div
            className={`rounded-lg border px-3 py-2 text-xs transition-all duration-300 ${
              isShiftB
                ? 'bg-slate-900/90 shadow-md'
                : 'border-slate-700/80 bg-slate-900/65 text-slate-200'
            }`}
            style={
              isShiftB
                ? {
                    borderColor: strokeHex,
                    boxShadow: `0 0 0 1px ${strokeHex}40`,
                  }
                : undefined
            }
          >
            <div className="mb-0.5 flex items-center justify-between font-mono-code text-[9px] uppercase tracking-widest text-slate-400">
              <span>Conclusion [B]</span>
              {isShiftB && (
                <span style={{ color: strokeHex }}>● Pivot</span>
              )}
            </div>
            <div className="font-semibold leading-snug text-slate-100">
              {partB || 'Assumed meaning'}
            </div>
          </div>
        </div>

        {/* Boomerang arc footer for apply-to-self */}
        {isBoomerang && (
          <div
            className="mt-2.5 flex items-center justify-center gap-2 rounded-lg border border-dashed px-2.5 py-1.5 font-mono-code text-[10px] font-semibold"
            style={{
              borderColor: `${strokeHex}77`,
              backgroundColor: `${strokeHex}14`,
              color: strokeHex,
            }}
          >
            <span>↺ Rule loops back onto the speaker&apos;s own claim</span>
          </div>
        )}
      </div>

      {/* Concise plain-English operation note */}
      {!compact && (
        <p className="relative z-10 mt-2.5 text-[11px] leading-relaxed text-slate-300">
          {fallback.operationSummary}
        </p>
      )}
    </div>
  );
};
