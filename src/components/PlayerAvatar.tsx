import React from 'react';

export interface AvatarOption {
  id: string;
  label: string;
  accent: string;
  bg: string;
}

export const AVATAR_OPTIONS: AvatarOption[] = [
  { id: 'diamond', label: 'Aegis', accent: '#4F46E5', bg: 'from-indigo-100 to-indigo-50 dark:from-indigo-500/25 dark:to-slate-900' },
  { id: 'prism', label: 'Prism', accent: '#7C3AED', bg: 'from-violet-100 to-violet-50 dark:from-violet-500/25 dark:to-slate-900' },
  { id: 'crown', label: 'Sovereign', accent: '#D97706', bg: 'from-amber-100 to-amber-50 dark:from-amber-500/25 dark:to-slate-900' },
  { id: 'orbit', label: 'Nova', accent: '#059669', bg: 'from-emerald-100 to-emerald-50 dark:from-emerald-500/25 dark:to-slate-900' },
  { id: 'hex', label: 'Cipher', accent: '#0284C7', bg: 'from-sky-100 to-sky-50 dark:from-sky-500/25 dark:to-slate-900' },
  { id: 'blade', label: 'Vanguard', accent: '#E11D48', bg: 'from-rose-100 to-rose-50 dark:from-rose-500/25 dark:to-slate-900' },
];

interface PlayerAvatarProps {
  avatarId?: string;
  size?: number;
  className?: string;
}

export const PlayerAvatar: React.FC<PlayerAvatarProps> = ({
  avatarId = 'diamond',
  size = 44,
  className = '',
}) => {
  const opt = AVATAR_OPTIONS.find((a) => a.id === avatarId) ?? AVATAR_OPTIONS[0];
  const stroke = opt.accent;

  return (
    <div
      style={{ width: size, height: size, borderColor: `${stroke}55` }}
      className={`relative inline-flex shrink-0 items-center justify-center rounded-2xl border bg-gradient-to-br ${opt.bg} shadow-sm ${className}`}
    >
      <svg viewBox="0 0 40 40" width={size * 0.72} height={size * 0.72} fill="none">
        {opt.id === 'diamond' && (
          <>
            <polygon points="20,4 34,20 20,36 6,20" stroke={stroke} strokeWidth="2.2" fill={`${stroke}20`} />
            <polygon points="20,12 27,20 20,28 13,20" fill={stroke} />
          </>
        )}
        {opt.id === 'prism' && (
          <>
            <polygon points="20,5 35,33 5,33" stroke={stroke} strokeWidth="2.2" fill={`${stroke}20`} />
            <line x1="20" y1="5" x2="20" y2="33" stroke={stroke} strokeWidth="1.6" strokeDasharray="2 2" />
            <circle cx="20" cy="23" r="4" fill={stroke} />
          </>
        )}
        {opt.id === 'crown' && (
          <>
            <path d="M6 29L9 13L16 20L20 10L24 20L31 13L34 29H6Z" stroke={stroke} strokeWidth="2.2" fill={`${stroke}20`} strokeLinejoin="round" />
            <circle cx="20" cy="7" r="2.2" fill={stroke} />
          </>
        )}
        {opt.id === 'orbit' && (
          <>
            <circle cx="20" cy="20" r="13" stroke={stroke} strokeWidth="1.8" strokeDasharray="4 3" />
            <ellipse cx="20" cy="20" rx="14" ry="6" transform="rotate(-30 20 20)" stroke={stroke} strokeWidth="2" />
            <circle cx="20" cy="20" r="4.5" fill={stroke} />
          </>
        )}
        {opt.id === 'hex' && (
          <>
            <polygon points="20,4 33,12 33,28 20,36 7,28 7,12" stroke={stroke} strokeWidth="2.2" fill={`${stroke}20`} />
            <polygon points="20,11 27,15.5 27,24.5 20,29 13,24.5 13,15.5" stroke={stroke} strokeWidth="1.8" />
            <circle cx="20" cy="20" r="3" fill={stroke} />
          </>
        )}
        {opt.id === 'blade' && (
          <>
            <path d="M20 4L30 18L20 36L10 18L20 4Z" stroke={stroke} strokeWidth="2.2" fill={`${stroke}20`} />
            <line x1="20" y1="9" x2="20" y2="31" stroke={stroke} strokeWidth="2" />
            <line x1="12" y1="18" x2="28" y2="18" stroke={stroke} strokeWidth="1.8" />
          </>
        )}
      </svg>
    </div>
  );
};
