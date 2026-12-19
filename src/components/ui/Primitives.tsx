import React from 'react';
import type { AccentColor } from '../../types/game';
import { sound } from '../../lib/sound';

export interface AccentStyleToken {
  text: string;
  textStrong: string;
  bg: string;
  bgSolid: string;
  border: string;
  ring: string;
  badge: string;
  pill: string;
  shadow3d: string;
  hex: string;
  darkHex: string;
  softHex: string;
  buttonVariant: 'primary' | 'emerald' | 'rose' | 'gold' | 'neutral';
}

export const ACCENT_STYLES: Record<AccentColor, AccentStyleToken> = {
  indigo: {
    text: 'text-indigo-700 dark:text-indigo-300',
    textStrong: 'text-indigo-800 dark:text-indigo-200',
    bg: 'bg-indigo-50/90 dark:bg-indigo-500/12',
    bgSolid: 'bg-indigo-600 dark:bg-indigo-500',
    border: 'border-indigo-200 dark:border-indigo-500/35',
    ring: 'ring-indigo-500/30 dark:ring-indigo-400/35',
    badge:
      'bg-indigo-50 text-indigo-700 border-indigo-200/90 dark:bg-indigo-500/15 dark:text-indigo-200 dark:border-indigo-400/30',
    pill: 'bg-indigo-600 text-white dark:bg-indigo-500 dark:text-white',
    shadow3d: 'shadow-[0_4px_0_#312E81]',
    hex: '#4F46E5',
    darkHex: '#818CF8',
    softHex: 'rgba(79, 70, 229, 0.14)',
    buttonVariant: 'primary',
  },
  violet: {
    text: 'text-violet-700 dark:text-violet-300',
    textStrong: 'text-violet-800 dark:text-violet-200',
    bg: 'bg-violet-50/90 dark:bg-violet-500/12',
    bgSolid: 'bg-violet-600 dark:bg-violet-500',
    border: 'border-violet-200 dark:border-violet-500/35',
    ring: 'ring-violet-500/30 dark:ring-violet-400/35',
    badge:
      'bg-violet-50 text-violet-700 border-violet-200/90 dark:bg-violet-500/15 dark:text-violet-200 dark:border-violet-400/30',
    pill: 'bg-violet-600 text-white dark:bg-violet-500 dark:text-white',
    shadow3d: 'shadow-[0_4px_0_#4C1D95]',
    hex: '#7C3AED',
    darkHex: '#A78BFA',
    softHex: 'rgba(124, 58, 237, 0.14)',
    buttonVariant: 'primary',
  },
  gold: {
    text: 'text-amber-700 dark:text-amber-300',
    textStrong: 'text-amber-800 dark:text-amber-200',
    bg: 'bg-amber-50/90 dark:bg-amber-500/12',
    bgSolid: 'bg-amber-500 dark:bg-amber-400',
    border: 'border-amber-200 dark:border-amber-400/35',
    ring: 'ring-amber-500/30 dark:ring-amber-400/35',
    badge:
      'bg-amber-50 text-amber-800 border-amber-200/90 dark:bg-amber-400/15 dark:text-amber-200 dark:border-amber-400/30',
    pill: 'bg-amber-500 text-slate-950 dark:bg-amber-400 dark:text-slate-950',
    shadow3d: 'shadow-[0_4px_0_#92400E]',
    hex: '#D97706',
    darkHex: '#EAB308',
    softHex: 'rgba(217, 119, 6, 0.16)',
    buttonVariant: 'gold',
  },
  emerald: {
    text: 'text-emerald-700 dark:text-emerald-300',
    textStrong: 'text-emerald-800 dark:text-emerald-200',
    bg: 'bg-emerald-50/90 dark:bg-emerald-500/12',
    bgSolid: 'bg-emerald-600 dark:bg-emerald-500',
    border: 'border-emerald-200 dark:border-emerald-500/35',
    ring: 'ring-emerald-500/30 dark:ring-emerald-400/35',
    badge:
      'bg-emerald-50 text-emerald-700 border-emerald-200/90 dark:bg-emerald-500/15 dark:text-emerald-200 dark:border-emerald-400/30',
    pill: 'bg-emerald-600 text-white dark:bg-emerald-500 dark:text-white',
    shadow3d: 'shadow-[0_4px_0_#065F46]',
    hex: '#059669',
    darkHex: '#34D399',
    softHex: 'rgba(5, 150, 105, 0.14)',
    buttonVariant: 'emerald',
  },
  rose: {
    text: 'text-rose-700 dark:text-rose-300',
    textStrong: 'text-rose-800 dark:text-rose-200',
    bg: 'bg-rose-50/90 dark:bg-rose-500/12',
    bgSolid: 'bg-rose-600 dark:bg-rose-500',
    border: 'border-rose-200 dark:border-rose-500/35',
    ring: 'ring-rose-500/30 dark:ring-rose-400/35',
    badge:
      'bg-rose-50 text-rose-700 border-rose-200/90 dark:bg-rose-500/15 dark:text-rose-200 dark:border-rose-400/30',
    pill: 'bg-rose-600 text-white dark:bg-rose-500 dark:text-white',
    shadow3d: 'shadow-[0_4px_0_#881337]',
    hex: '#E11D48',
    darkHex: '#FB7185',
    softHex: 'rgba(225, 29, 72, 0.14)',
    buttonVariant: 'rose',
  },
};

export interface AvatarOption {
  id: string;
  label: string;
  accent: AccentColor;
  bgFrom: string;
  bgTo: string;
  stroke: string;
}

export const AVATAR_OPTIONS: AvatarOption[] = [
  {
    id: 'prism',
    label: 'Atelier Prism',
    accent: 'indigo',
    bgFrom: '#1E2246',
    bgTo: '#3730A3',
    stroke: '#FDE68A',
  },
  {
    id: 'compass',
    label: 'Gold Compass',
    accent: 'gold',
    bgFrom: '#2B2112',
    bgTo: '#92400E',
    stroke: '#FEF3C7',
  },
  {
    id: 'horizon',
    label: 'Emerald Horizon',
    accent: 'emerald',
    bgFrom: '#0E2A22',
    bgTo: '#047857',
    stroke: '#A7F3D0',
  },
  {
    id: 'lens',
    label: 'Violet Lens',
    accent: 'violet',
    bgFrom: '#23163B',
    bgTo: '#6D28D9',
    stroke: '#DDD6FE',
  },
  {
    id: 'crest',
    label: 'Crimson Crest',
    accent: 'rose',
    bgFrom: '#31121E',
    bgTo: '#BE123C',
    stroke: '#FECDD3',
  },
  {
    id: 'orbit',
    label: 'Sovereign Orbit',
    accent: 'indigo',
    bgFrom: '#151929',
    bgTo: '#4338CA',
    stroke: '#C7D2FE',
  },
  {
    id: 'spire',
    label: 'Apex Spire',
    accent: 'gold',
    bgFrom: '#1D1B16',
    bgTo: '#B45309',
    stroke: '#FDE68A',
  },
  {
    id: 'mirror',
    label: 'Twin Mirror',
    accent: 'emerald',
    bgFrom: '#132429',
    bgTo: '#0F766E',
    stroke: '#99F6E4',
  },
];

function renderAvatarGeometry(id: string, stroke: string) {
  switch (id) {
    case 'compass':
      return (
        <>
          <circle cx="24" cy="24" r="14" stroke={stroke} strokeWidth="2.2" opacity="0.85" />
          <polygon points="24,10 28.5,24 24,38 19.5,24" fill={stroke} fillOpacity="0.22" stroke={stroke} strokeWidth="2" />
          <circle cx="24" cy="24" r="2.6" fill={stroke} />
        </>
      );
    case 'horizon':
      return (
        <>
          <path d="M9 28 Q24 14 39 28" stroke={stroke} strokeWidth="2.4" />
          <line x1="9" y1="31" x2="39" y2="31" stroke={stroke} strokeWidth="2" opacity="0.7" />
          <circle cx="24" cy="18" r="4" fill={stroke} fillOpacity="0.3" stroke={stroke} strokeWidth="2" />
        </>
      );
    case 'lens':
      return (
        <>
          <circle cx="19" cy="24" r="9.5" stroke={stroke} strokeWidth="2.2" />
          <circle cx="29" cy="24" r="9.5" stroke={stroke} strokeWidth="2.2" opacity="0.8" />
          <circle cx="24" cy="24" r="2.5" fill={stroke} />
        </>
      );
    case 'crest':
      return (
        <>
          <path d="M24 9 L36 16 V27 C36 33.5 30.5 37.5 24 40 C17.5 37.5 12 33.5 12 27 V16 Z" fill={stroke} fillOpacity="0.16" stroke={stroke} strokeWidth="2.2" />
          <path d="M18 24 L24 18 L30 24 L24 30 Z" stroke={stroke} strokeWidth="2" />
        </>
      );
    case 'orbit':
      return (
        <>
          <ellipse cx="24" cy="24" rx="15" ry="7.5" transform="rotate(-28 24 24)" stroke={stroke} strokeWidth="2.1" />
          <ellipse cx="24" cy="24" rx="15" ry="7.5" transform="rotate(28 24 24)" stroke={stroke} strokeWidth="2.1" opacity="0.7" />
          <circle cx="24" cy="24" r="3.5" fill={stroke} />
        </>
      );
    case 'spire':
      return (
        <>
          <polygon points="24,10 36,34 12,34" fill={stroke} fillOpacity="0.16" stroke={stroke} strokeWidth="2.2" />
          <line x1="24" y1="10" x2="24" y2="34" stroke={stroke} strokeWidth="1.8" opacity="0.75" />
          <line x1="17" y1="26" x2="31" y2="26" stroke={stroke} strokeWidth="1.8" />
        </>
      );
    case 'mirror':
      return (
        <>
          <polygon points="11,16 21,12 21,36 11,32" fill={stroke} fillOpacity="0.18" stroke={stroke} strokeWidth="2.1" />
          <polygon points="37,16 27,12 27,36 37,32" fill={stroke} fillOpacity="0.18" stroke={stroke} strokeWidth="2.1" />
          <line x1="24" y1="10" x2="24" y2="38" stroke={stroke} strokeWidth="1.8" strokeDasharray="3 3" />
        </>
      );
    case 'prism':
    default:
      return (
        <>
          <polygon points="18,12 31,12 24,36 11,36" fill={stroke} fillOpacity="0.14" stroke={stroke} strokeWidth="2.2" />
          <polygon points="24,12 37,12 30,36 17,36" stroke={stroke} strokeWidth="2.2" opacity="0.82" />
          <circle cx="24" cy="24" r="2.8" fill={stroke} />
        </>
      );
  }
}

export interface PlayerAvatarProps {
  avatarId?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  ring?: boolean;
}

const AVATAR_SIZE_MAP = {
  xs: 'w-7 h-7 rounded-lg',
  sm: 'w-9 h-9 rounded-xl',
  md: 'w-11 h-11 rounded-2xl',
  lg: 'w-14 h-14 rounded-2xl',
  xl: 'w-20 h-20 rounded-3xl',
};

export const PlayerAvatar: React.FC<PlayerAvatarProps> = ({
  avatarId = 'prism',
  size = 'md',
  className = '',
  ring = false,
}) => {
  const opt = AVATAR_OPTIONS.find((a) => a.id === avatarId) ?? AVATAR_OPTIONS[0];
  const gradId = `av-${opt.id}-${size}`;

  return (
    <div
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden shadow-sm ${AVATAR_SIZE_MAP[size]} ${
        ring ? 'ring-2 ring-amber-400/70 ring-offset-2 ring-offset-[#F8F6F1] dark:ring-offset-[#0F1117]' : ''
      } ${className}`}
      aria-label={opt.label}
    >
      <svg viewBox="0 0 48 48" className="h-full w-full" fill="none">
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={opt.bgFrom} />
            <stop offset="100%" stopColor={opt.bgTo} />
          </linearGradient>
        </defs>
        <rect width="48" height="48" fill={`url(#${gradId})`} />
        <g strokeLinecap="round" strokeLinejoin="round">
          {renderAvatarGeometry(opt.id, opt.stroke)}
        </g>
      </svg>
    </div>
  );
};

export interface SectionPillProps {
  children: React.ReactNode;
  color?: AccentColor;
  solid?: boolean;
  className?: string;
}

export const SectionPill: React.FC<SectionPillProps> = ({
  children,
  color = 'indigo',
  solid = false,
  className = '',
}) => {
  const token = ACCENT_STYLES[color];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider ${
        solid ? `${token.pill} border-transparent` : token.badge
      } ${className}`}
    >
      {children}
    </span>
  );
};

export interface AtelierCardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'hero' | 'subtle';
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

const PADDING_MAP = {
  none: '',
  sm: 'p-3.5 sm:p-4',
  md: 'p-4 sm:p-5',
  lg: 'p-5 sm:p-6',
};

export const AtelierCard: React.FC<AtelierCardProps> = ({
  variant = 'default',
  padding = 'md',
  className = '',
  children,
  ...rest
}) => {
  const base =
    variant === 'hero'
      ? 'atelier-card-hero'
      : variant === 'subtle'
      ? 'atelier-subtle rounded-2xl'
      : 'atelier-card';

  return (
    <div className={`${base} ${PADDING_MAP[padding]} ${className}`} {...rest}>
      {children}
    </div>
  );
};

export interface Button3DProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'emerald' | 'rose' | 'gold' | 'neutral';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  silent?: boolean;
}

const BUTTON_SIZE_MAP = {
  sm: 'px-3.5 py-2 text-xs',
  md: 'px-4 py-2.5 text-sm',
  lg: 'px-5 py-3.5 text-[15px]',
};

const BUTTON_VARIANT_CLASS = {
  primary: 'btn-3d-primary',
  emerald: 'btn-3d-emerald',
  rose: 'btn-3d-rose',
  gold: 'btn-3d-gold',
  neutral: 'btn-3d-neutral',
};

export const Button3D: React.FC<Button3DProps> = ({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  silent = false,
  className = '',
  onClick,
  children,
  type = 'button',
  ...rest
}) => {
  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!silent && !rest.disabled) {
      sound.playClick();
    }
    onClick?.(e);
  };

  return (
    <button
      type={type}
      onClick={handleClick}
      className={`${BUTTON_VARIANT_CLASS[variant]} ${BUTTON_SIZE_MAP[size]} ${
        fullWidth ? 'w-full' : ''
      } ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
};
