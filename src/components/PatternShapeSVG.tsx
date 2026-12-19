import React from 'react';
import { motion } from 'framer-motion';
import { ACCENT_STYLES, PATTERN_MAP, type AccentColor } from '../data/patterns';

interface PatternIconProps {
  patternId: string;
  size?: number;
  className?: string;
}

/**
 * Crisp glowing geometric emblem unique to each of the 14 Frame-Craft moves.
 */
export const PatternGlyph: React.FC<PatternIconProps> = ({ patternId, size = 36, className = '' }) => {
  const pattern = PATTERN_MAP[patternId];
  const color = pattern ? ACCENT_STYLES[pattern.color].hex : '#00f0ff';

  const renderShape = () => {
    switch (patternId) {
      case 'intention':
        return (
          <>
            <polygon points="24,6 40,24 24,42 8,24" stroke={color} strokeWidth="2.2" fill={color} fillOpacity="0.14" />
            <circle cx="24" cy="24" r="5" fill={color} />
          </>
        );
      case 'redefining':
        return (
          <>
            <circle cx="18" cy="24" r="11" stroke="#94a3b8" strokeWidth="2" strokeDasharray="3 2" fill="none" />
            <circle cx="30" cy="24" r="11" stroke={color} strokeWidth="2.4" fill={color} fillOpacity="0.18" />
          </>
        );
      case 'consequence':
        return (
          <>
            <rect x="5" y="19" width="10" height="10" rx="2" stroke="#94a3b8" strokeWidth="1.8" fill="none" />
            <line x1="15" y1="24" x2="25" y2="24" stroke={color} strokeWidth="2" />
            <polygon points="27,16 42,24 27,32" stroke={color} strokeWidth="2.2" fill={color} fillOpacity="0.2" />
          </>
        );
      case 'chunk-down':
        return (
          <>
            <rect x="14" y="7" width="20" height="9" rx="2" stroke="#94a3b8" strokeWidth="1.8" fill="none" />
            <path d="M24 16 V22 M12 22 H36 M12 22 V28 M24 22 V28 M36 22 V28" stroke={color} strokeWidth="1.8" />
            <rect x="7" y="29" width="10" height="10" rx="2" stroke={color} strokeWidth="2" fill={color} fillOpacity="0.2" />
            <rect x="19" y="29" width="10" height="10" rx="2" stroke={color} strokeWidth="2" fill={color} fillOpacity="0.2" />
            <rect x="31" y="29" width="10" height="10" rx="2" stroke={color} strokeWidth="2" fill={color} fillOpacity="0.2" />
          </>
        );
      case 'chunk-up':
        return (
          <>
            <path d="M8 22 L24 8 L40 22 Z" stroke={color} strokeWidth="2.3" fill={color} fillOpacity="0.18" />
            <rect x="16" y="29" width="16" height="10" rx="2" stroke="#94a3b8" strokeWidth="1.8" fill="none" />
            <line x1="24" y1="29" x2="24" y2="22" stroke={color} strokeWidth="2" />
          </>
        );
      case 'analogy':
        return (
          <>
            <circle cx="12" cy="14" r="5" stroke="#94a3b8" strokeWidth="1.8" fill="none" />
            <line x1="17" y1="14" x2="31" y2="14" stroke="#94a3b8" strokeWidth="1.8" />
            <circle cx="36" cy="14" r="5" stroke="#94a3b8" strokeWidth="1.8" fill="none" />
            <path d="M24 19 V29" stroke={color} strokeWidth="1.8" strokeDasharray="2 2" />
            <circle cx="12" cy="34" r="5" stroke={color} strokeWidth="2.2" fill={color} fillOpacity="0.22" />
            <line x1="17" y1="34" x2="31" y2="34" stroke={color} strokeWidth="2.2" />
            <circle cx="36" cy="34" r="5" stroke={color} strokeWidth="2.2" fill={color} fillOpacity="0.22" />
          </>
        );
      case 'change-frame-size':
        return (
          <>
            <rect x="6" y="6" width="36" height="36" rx="5" stroke={color} strokeWidth="2.2" fill={color} fillOpacity="0.08" />
            <rect x="14" y="14" width="20" height="20" rx="3" stroke={color} strokeWidth="1.8" strokeDasharray="3 2" fill="none" />
            <rect x="20" y="20" width="8" height="8" rx="1.5" fill={color} />
          </>
        );
      case 'another-outcome':
        return (
          <>
            <line x1="8" y1="34" x2="36" y2="34" stroke="#64748b" strokeWidth="1.8" strokeDasharray="3 3" />
            <path d="M8 34 Q20 34 36 12" stroke={color} strokeWidth="2.5" fill="none" />
            <polygon points="39,9 30,12 36,18" fill={color} />
          </>
        );
      case 'model-of-the-world':
        return (
          <>
            <polygon points="24,7 41,37 7,37" stroke={color} strokeWidth="2.2" fill={color} fillOpacity="0.14" />
            <circle cx="24" cy="27" r="6" stroke={color} strokeWidth="2" fill="none" />
            <circle cx="24" cy="27" r="2" fill={color} />
          </>
        );
      case 'reality-strategy':
        return (
          <>
            <circle cx="24" cy="24" r="14" stroke={color} strokeWidth="2" fill={color} fillOpacity="0.08" />
            <circle cx="24" cy="24" r="6" stroke={color} strokeWidth="2" fill="none" />
            <path d="M24 5 V12 M24 36 V43 M5 24 H12 M36 24 H43" stroke={color} strokeWidth="2" />
          </>
        );
      case 'counter-example':
        return (
          <>
            <circle cx="11" cy="24" r="6" stroke="#94a3b8" strokeWidth="2" fill="none" />
            <circle cx="37" cy="24" r="6" stroke="#94a3b8" strokeWidth="2" fill="none" />
            <line x1="17" y1="24" x2="31" y2="24" stroke="#64748b" strokeWidth="1.8" strokeDasharray="2 3" />
            <path d="M20 18 L28 30 M28 18 L20 30" stroke={color} strokeWidth="2.8" />
          </>
        );
      case 'hierarchy-of-criteria':
        return (
          <>
            <rect x="13" y="33" width="22" height="7" rx="2" stroke="#64748b" strokeWidth="1.6" fill="none" />
            <rect x="10" y="23" width="28" height="7" rx="2" stroke="#94a3b8" strokeWidth="1.8" fill="none" />
            <polygon points="7,19 14,8 24,14 34,8 41,19" stroke={color} strokeWidth="2.2" fill={color} fillOpacity="0.24" />
          </>
        );
      case 'apply-to-self':
        return (
          <>
            <path
              d="M35 24 A11 11 0 1 1 28 14"
              stroke={color}
              strokeWidth="2.6"
              fill="none"
            />
            <polygon points="34,15 24,10 26,20" fill={color} />
            <circle cx="24" cy="24" r="3.5" fill={color} fillOpacity="0.7" />
          </>
        );
      case 'meta-frame':
        return (
          <>
            <rect x="5" y="7" width="38" height="34" rx="7" stroke={color} strokeWidth="2.4" fill={color} fillOpacity="0.12" />
            <rect x="14" y="16" width="20" height="16" rx="3" stroke="#94a3b8" strokeWidth="1.8" fill="none" />
            <line x1="18" y1="24" x2="30" y2="24" stroke="#cbd5e1" strokeWidth="1.8" />
          </>
        );
      default:
        return <circle cx="24" cy="24" r="14" stroke={color} strokeWidth="2" fill="none" />;
    }
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      style={{ filter: `drop-shadow(0 0 8px ${color}66)` }}
    >
      {renderShape()}
    </svg>
  );
};

interface BeliefTransformDiagramProps {
  partA: string;
  connector: string;
  partB: string;
  patternId: string;
}

/**
 * Animated geometric blueprint showing how the selected Frame-Craft move
 * physically transforms the core belief structure [A] ──▶ [B].
 */
export const BeliefTransformDiagram: React.FC<BeliefTransformDiagramProps> = ({
  partA,
  connector,
  partB,
  patternId,
}) => {
  const pattern = PATTERN_MAP[patternId];
  const accent: AccentColor = pattern?.color ?? 'cyan';
  const hex = ACCENT_STYLES[accent].hex;

  const shortA = partA.length > 26 ? `${partA.slice(0, 25)}…` : partA;
  const shortB = partB.length > 26 ? `${partB.slice(0, 25)}…` : partB;

  return (
    <div className="relative overflow-hidden rounded-2xl border border-[#D8D1C4] bg-[#141826] p-3 text-slate-100 shadow-md sm:p-4 dark:border-slate-700/60 dark:bg-[#0D101A]">
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className="inline-block h-2 w-2 rounded-full"
            style={{ backgroundColor: hex, boxShadow: `0 0 10px ${hex}` }}
          />
          <span className="font-mono-tech text-[11px] uppercase tracking-widest text-slate-400">
            GEOMETRIC TRANSFORM · {pattern?.shapeLabel ?? 'CORE'}
          </span>
        </div>
        <span className="font-mono-tech text-[10px] text-slate-500">
          #{pattern?.number ?? 0} {pattern?.shortName?.toUpperCase()}
        </span>
      </div>

      <svg
        viewBox="0 0 560 190"
        className="h-auto w-full select-none"
        role="img"
        aria-label={`Geometric transformation for ${pattern?.name}`}
      >
        <defs>
          <filter id={`glow-${patternId}`} x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <linearGradient id={`grad-${patternId}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={hex} stopOpacity="0.85" />
            <stop offset="100%" stopColor="#a855f7" stopOpacity="0.85" />
          </linearGradient>
        </defs>

        {/* Subtle schematic grid lines */}
        <line x1="20" y1="95" x2="540" y2="95" stroke="#1e293b" strokeWidth="1" strokeDasharray="4 6" />

        {/* Pattern-specific outer / overlay geometry */}
        {patternId === 'meta-frame' && (
          <motion.g
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.35 }}
          >
            <rect
              x="28"
              y="18"
              width="504"
              height="154"
              rx="18"
              fill={hex}
              fillOpacity="0.07"
              stroke={hex}
              strokeWidth="2.2"
              filter={`url(#glow-${patternId})`}
            />
            <text x="280" y="39" textAnchor="middle" fill={hex} fontSize="11" fontFamily="JetBrains Mono, monospace">
              META FRAME: BELIEF ABOUT [A → B]
            </text>
          </motion.g>
        )}

        {patternId === 'change-frame-size' && (
          <motion.g initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
            <rect
              x="20"
              y="14"
              width="520"
              height="162"
              rx="16"
              fill="none"
              stroke={hex}
              strokeWidth="2"
              strokeDasharray="8 5"
              filter={`url(#glow-${patternId})`}
            />
            <rect x="64" y="42" width="432" height="106" rx="12" fill="none" stroke={hex} strokeOpacity="0.45" strokeWidth="1.4" />
            <text x="280" y="32" textAnchor="middle" fill={hex} fontSize="11" fontFamily="JetBrains Mono, monospace">
              ◄── EXPANDED TIME / PEOPLE / SYSTEM SCOPE ──►
            </text>
          </motion.g>
        )}

        {patternId === 'hierarchy-of-criteria' && (
          <motion.g initial={{ y: -12, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
            <rect
              x="140"
              y="14"
              width="280"
              height="36"
              rx="10"
              fill={hex}
              fillOpacity="0.18"
              stroke={hex}
              strokeWidth="2.2"
              filter={`url(#glow-${patternId})`}
            />
            <text x="280" y="36" textAnchor="middle" fill="#fef3c7" fontSize="11.5" fontWeight="600" fontFamily="JetBrains Mono, monospace">
              ▲ HIGHER OVERRIDE CRITERION ▲
            </text>
            <line x1="280" y1="50" x2="280" y2="75" stroke={hex} strokeWidth="2" strokeDasharray="3 3" />
          </motion.g>
        )}

        {patternId === 'intention' && (
          <motion.g initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
            <polygon
              points="280,12 365,42 280,72 195,42"
              fill={hex}
              fillOpacity="0.18"
              stroke={hex}
              strokeWidth="2"
              filter={`url(#glow-${patternId})`}
            />
            <text x="280" y="46" textAnchor="middle" fill="#fef3c7" fontSize="11" fontWeight="600" fontFamily="JetBrains Mono, monospace">
              POSITIVE INTENT
            </text>
          </motion.g>
        )}

        {patternId === 'chunk-up' && (
          <motion.g initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
            <path
              d="M145 58 L280 14 L415 58 Z"
              fill={hex}
              fillOpacity="0.16"
              stroke={hex}
              strokeWidth="2"
              filter={`url(#glow-${patternId})`}
            />
            <text x="280" y="47" textAnchor="middle" fill="#f3e8ff" fontSize="11" fontFamily="JetBrains Mono, monospace">
              ↑ BROADER PARENT CLASS ↑
            </text>
          </motion.g>
        )}

        {/* Base Belief Box A */}
        <g>
          <rect
            x="48"
            y="74"
            width="180"
            height="46"
            rx="10"
            fill="#0f172a"
            stroke={patternId === 'redefining' ? '#64748b' : '#334155'}
            strokeWidth="1.6"
          />
          <text x="138" y="92" textAnchor="middle" fill="#64748b" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
            PREMISE [A]
          </text>
          <text x="138" y="108" textAnchor="middle" fill="#e2e8f0" fontSize="11" fontWeight="500">
            {shortA}
          </text>
        </g>

        {/* Link between A and B */}
        <g>
          <line
            x1="228"
            y1="97"
            x2="332"
            y2="97"
            stroke={patternId === 'counter-example' ? '#f43f5e' : '#475569'}
            strokeWidth="2"
            strokeDasharray={patternId === 'counter-example' ? '4 4' : undefined}
          />
          <rect x="248" y="85" width="64" height="22" rx="11" fill="#0b1120" stroke="#334155" strokeWidth="1" />
          <text x="280" y="99" textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="JetBrains Mono, monospace">
            {connector}
          </text>
        </g>

        {/* Base Belief Box B */}
        <g>
          <rect
            x="332"
            y="74"
            width="180"
            height="46"
            rx="10"
            fill="#0f172a"
            stroke="#334155"
            strokeWidth="1.6"
          />
          <text x="422" y="92" textAnchor="middle" fill="#64748b" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
            CONCLUSION [B]
          </text>
          <text x="422" y="108" textAnchor="middle" fill="#e2e8f0" fontSize="11" fontWeight="500">
            {shortB}
          </text>
        </g>

        {/* Pattern-specific lower / active geometry */}
        {patternId === 'redefining' && (
          <motion.g initial={{ x: -12, opacity: 0 }} animate={{ x: 0, opacity: 1 }}>
            <ellipse
              cx="442"
              cy="132"
              rx="86"
              ry="26"
              fill={hex}
              fillOpacity="0.18"
              stroke={hex}
              strokeWidth="2.2"
              filter={`url(#glow-${patternId})`}
            />
            <text x="442" y="136" textAnchor="middle" fill="#ecfeff" fontSize="11" fontFamily="JetBrains Mono, monospace">
              REDEFINED [B′] · NEW SLANT
            </text>
          </motion.g>
        )}

        {patternId === 'consequence' && (
          <motion.g initial={{ x: -16, opacity: 0 }} animate={{ x: 0, opacity: 1 }}>
            <path d="M422 120 V152 H488" stroke={hex} strokeWidth="2.4" fill="none" />
            <rect
              x="295"
              y="136"
              width="225"
              height="36"
              rx="10"
              fill={hex}
              fillOpacity="0.18"
              stroke={hex}
              strokeWidth="2"
              filter={`url(#glow-${patternId})`}
            />
            <text x="408" y="158" textAnchor="middle" fill="#d1fae5" fontSize="11" fontFamily="JetBrains Mono, monospace">
              ──▶ FUTURE EFFECT [C]
            </text>
          </motion.g>
        )}

        {patternId === 'chunk-down' && (
          <motion.g initial={{ y: -8, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
            <path d="M138 120 V138 M65 138 H211 M65 138 V148 M138 138 V148 M211 138 V148" stroke={hex} strokeWidth="1.8" />
            {[
              { x: 35, label: 'part a1' },
              { x: 108, label: 'part a2' },
              { x: 181, label: 'part a3' },
            ].map((item) => (
              <g key={item.label}>
                <rect
                  x={item.x}
                  y="148"
                  width="60"
                  height="26"
                  rx="6"
                  fill={hex}
                  fillOpacity="0.18"
                  stroke={hex}
                  strokeWidth="1.8"
                />
                <text x={item.x + 30} y="165" textAnchor="middle" fill="#cffafe" fontSize="10" fontFamily="JetBrains Mono, monospace">
                  {item.label}
                </text>
              </g>
            ))}
          </motion.g>
        )}

        {patternId === 'analogy' && (
          <motion.g initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
            <line x1="280" y1="112" x2="280" y2="140" stroke={hex} strokeWidth="2" strokeDasharray="3 3" />
            <rect x="68" y="142" width="150" height="32" rx="8" fill={hex} fillOpacity="0.16" stroke={hex} strokeWidth="1.8" />
            <text x="143" y="162" textAnchor="middle" fill="#fef3c7" fontSize="10.5" fontFamily="JetBrains Mono, monospace">
              METAPHOR [A′]
            </text>
            <line x1="218" y1="158" x2="342" y2="158" stroke={hex} strokeWidth="2" />
            <rect x="342" y="142" width="150" height="32" rx="8" fill={hex} fillOpacity="0.16" stroke={hex} strokeWidth="1.8" />
            <text x="417" y="162" textAnchor="middle" fill="#fef3c7" fontSize="10.5" fontFamily="JetBrains Mono, monospace">
              INSIGHT [B′]
            </text>
          </motion.g>
        )}

        {patternId === 'another-outcome' && (
          <motion.g initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <path d="M138 120 Q230 165 360 156" stroke={hex} strokeWidth="2.5" fill="none" filter={`url(#glow-${patternId})`} />
            <rect x="360" y="138" width="160" height="34" rx="10" fill={hex} fillOpacity="0.2" stroke={hex} strokeWidth="2" />
            <text x="440" y="159" textAnchor="middle" fill="#d1fae5" fontSize="11" fontFamily="JetBrains Mono, monospace">
              NEW OUTCOME [G′]
            </text>
          </motion.g>
        )}

        {patternId === 'model-of-the-world' && (
          <motion.g initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
            <polygon points="280,126 350,174 210,174" fill={hex} fillOpacity="0.18" stroke={hex} strokeWidth="2" filter={`url(#glow-${patternId})`} />
            <text x="280" y="164" textAnchor="middle" fill="#f3e8ff" fontSize="10.5" fontFamily="JetBrains Mono, monospace">
              2ND / 3RD LENS
            </text>
          </motion.g>
        )}

        {patternId === 'reality-strategy' && (
          <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <circle cx="280" cy="152" r="24" fill={hex} fillOpacity="0.14" stroke={hex} strokeWidth="2" filter={`url(#glow-${patternId})`} />
            <text x="280" y="156" textAnchor="middle" fill="#fef3c7" fontSize="10" fontFamily="JetBrains Mono, monospace">
              V · A · K
            </text>
            <line x1="280" y1="128" x2="280" y2="112" stroke={hex} strokeWidth="1.8" strokeDasharray="3 2" />
          </motion.g>
        )}

        {patternId === 'counter-example' && (
          <motion.g initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
            <circle cx="280" cy="97" r="22" fill="#f43f5e" fillOpacity="0.22" stroke="#f43f5e" strokeWidth="2.4" filter={`url(#glow-${patternId})`} />
            <path d="M270 87 L290 107 M290 87 L270 107" stroke="#ffe4e6" strokeWidth="3" />
            <rect x="165" y="140" width="230" height="30" rx="8" fill="#f43f5e" fillOpacity="0.15" stroke="#f43f5e" strokeWidth="1.6" />
            <text x="280" y="159" textAnchor="middle" fill="#ffe4e6" fontSize="10.5" fontFamily="JetBrains Mono, monospace">
              EXCEPTION: (A ∧ ¬B) or (¬A ∧ B)
            </text>
          </motion.g>
        )}

        {patternId === 'apply-to-self' && (
          <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <path
              d="M422 122 C422 178, 138 178, 138 126"
              stroke={hex}
              strokeWidth="2.8"
              fill="none"
              filter={`url(#glow-${patternId})`}
            />
            <polygon points="138,120 131,132 145,132" fill={hex} />
            <text x="280" y="168" textAnchor="middle" fill="#ffe4e6" fontSize="10.5" fontFamily="JetBrains Mono, monospace">
              ↺ RECURSIVE SELF-APPLICATION LOOP
            </text>
          </motion.g>
        )}
      </svg>

      <p className="mt-2 text-xs text-slate-400">
        <span className="font-semibold text-slate-200">Spatial Shift:</span> {pattern?.geometricOp}
      </p>
    </div>
  );
};
