import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ShieldCheck, AlertCircle, UserPlus, LogIn, Sparkles } from 'lucide-react';
import type { AuthUser } from '../../types/game';
import { AVATAR_OPTIONS, Button3D, PlayerAvatar } from '../ui/Primitives';
import { loginAccount, registerAccount } from '../../lib/api';
import { sound } from '../../lib/sound';

export interface AuthModalProps {
  isOpen: boolean;
  initialMode?: 'signup' | 'signin';
  guestXp?: number;
  onClose: () => void;
  onSuccess: (user: AuthUser, isNewAccount: boolean) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  initialMode = 'signup',
  guestXp = 0,
  onClose,
  onSuccess,
}) => {
  const [mode, setMode] = useState<'signup' | 'signin'>(initialMode);
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [avatarId, setAvatarId] = useState(AVATAR_OPTIONS[0].id);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setError(null);
      setPassword('');
    }
  }, [isOpen, initialMode]);

  const emblemChoices = AVATAR_OPTIONS.slice(0, 6);

  const resetFormError = () => {
    if (error) setError(null);
  };

  const handleSwitchMode = (nextMode: 'signup' | 'signin') => {
    sound.playClick();
    setMode(nextMode);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanUsername = username.trim();
    if (cleanUsername.length < 2) {
      sound.playError();
      setError('Username must be at least 2 characters.');
      return;
    }
    if (password.length < 4) {
      sound.playError();
      setError('Password must be at least 4 characters.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'signup') {
        const res = await registerAccount({
          username: cleanUsername,
          displayName: displayName.trim() || cleanUsername,
          password,
          avatarId,
        });
        if (!res.ok) {
          sound.playError();
          setError(res.error);
          return;
        }
        sound.playLevelUp();
        onSuccess(res.user, true);
      } else {
        const res = await loginAccount({
          username: cleanUsername,
          password,
        });
        if (!res.ok) {
          sound.playError();
          setError(res.error);
          return;
        }
        sound.playSuccess();
        onSuccess(res.user, false);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#141624]/60 p-4 backdrop-blur-sm dark:bg-black/70"
          role="dialog"
          aria-modal="true"
          aria-label={mode === 'signup' ? 'Create Account' : 'Sign In'}
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            className="atelier-card relative max-h-[92vh] w-full max-w-md overflow-y-auto p-5 sm:p-6"
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onClose();
              }}
              aria-label="Close modal"
              className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-xl border border-[#E5DFD3] bg-[#F8F6F1] text-[#52576E] transition hover:text-[#141624] dark:border-[#282D3E] dark:bg-[#1E2230] dark:text-[#A4AAC0] dark:hover:text-[#F5F2EB]"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Header */}
            <div className="mb-4 pr-8">
              <div className="mb-1 inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-indigo-700 dark:border-indigo-400/30 dark:bg-indigo-500/15 dark:text-indigo-200">
                <Sparkles className="h-3 w-3" />
                Cloud Sync & Leaderboard
              </div>
              <h2 className="font-editorial text-3xl leading-tight text-[#141624] dark:text-[#F5F2EB]">
                {mode === 'signup' ? 'Save your training progress' : 'Welcome back'}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#52576E] dark:text-[#A4AAC0]">
                {mode === 'signup'
                  ? guestXp > 0
                    ? `Your ${guestXp} guest XP, completed stages, and saved reframes transfer automatically.`
                    : 'Sync streaks, move mastery, and your custom Arsenal across phone and desktop.'
                  : 'Sign in to restore your rank, checkpoints, and saved Arsenal.'}
              </p>
            </div>

            {/* Mode Switcher Tabs */}
            <div className="mb-5 grid grid-cols-2 gap-1.5 rounded-2xl border border-[#E5DFD3] bg-[#F1EDE5] p-1 dark:border-[#282D3E] dark:bg-[#1E2230]">
              <button
                type="button"
                onClick={() => handleSwitchMode('signup')}
                className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition ${
                  mode === 'signup'
                    ? 'bg-white text-[#141624] shadow-xs dark:bg-[#171A24] dark:text-[#F5F2EB]'
                    : 'text-[#52576E] hover:text-[#141624] dark:text-[#A4AAC0] dark:hover:text-[#F5F2EB]'
                }`}
              >
                <UserPlus className="h-3.5 w-3.5" />
                Create Account
              </button>
              <button
                type="button"
                onClick={() => handleSwitchMode('signin')}
                className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition ${
                  mode === 'signin'
                    ? 'bg-white text-[#141624] shadow-xs dark:bg-[#171A24] dark:text-[#F5F2EB]'
                    : 'text-[#52576E] hover:text-[#141624] dark:text-[#A4AAC0] dark:hover:text-[#F5F2EB]'
                }`}
              >
                <LogIn className="h-3.5 w-3.5" />
                Sign In
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Emblem Picker on Sign Up */}
              {mode === 'signup' && (
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <label className="text-xs font-bold text-[#141624] dark:text-[#F5F2EB]">
                      Choose Your Emblem
                    </label>
                    <span className="text-[11px] font-semibold text-indigo-700 dark:text-indigo-300">
                      {emblemChoices.find((a) => a.id === avatarId)?.label}
                    </span>
                  </div>
                  <div className="grid grid-cols-6 gap-2">
                    {emblemChoices.map((opt) => {
                      const selected = avatarId === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          aria-label={`Select ${opt.label} emblem`}
                          title={opt.label}
                          onClick={() => {
                            sound.playClick();
                            setAvatarId(opt.id);
                          }}
                          className={`flex items-center justify-center rounded-2xl border-2 p-1 transition ${
                            selected
                              ? 'border-indigo-600 bg-indigo-50/70 scale-105 dark:border-amber-400 dark:bg-amber-400/10'
                              : 'border-transparent hover:border-[#D5CCB9] dark:hover:border-[#373D54]'
                          }`}
                        >
                          <PlayerAvatar avatarId={opt.id} size="sm" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Username */}
              <div>
                <label
                  htmlFor="auth-username"
                  className="mb-1.5 block text-xs font-bold text-[#141624] dark:text-[#F5F2EB]"
                >
                  Username
                </label>
                <input
                  id="auth-username"
                  type="text"
                  autoComplete="username"
                  required
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    resetFormError();
                  }}
                  placeholder="e.g. alex_frame"
                  className="w-full rounded-xl border border-[#D5CCB9] bg-[#F8F6F1] px-3.5 py-2.5 text-sm font-medium text-[#141624] placeholder:text-[#52576E]/60 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-[#373D54] dark:bg-[#1E2230] dark:text-[#F5F2EB] dark:placeholder:text-[#A4AAC0]/55 dark:focus:border-indigo-400 dark:focus:bg-[#171A24]"
                />
              </div>

              {/* Display Name (Sign Up only) */}
              {mode === 'signup' && (
                <div>
                  <label
                    htmlFor="auth-displayname"
                    className="mb-1.5 block text-xs font-bold text-[#141624] dark:text-[#F5F2EB]"
                  >
                    Display Name{' '}
                    <span className="font-normal text-[#52576E] dark:text-[#A4AAC0]">(shown on Leaderboard)</span>
                  </label>
                  <input
                    id="auth-displayname"
                    type="text"
                    autoComplete="name"
                    value={displayName}
                    onChange={(e) => {
                      setDisplayName(e.target.value);
                      resetFormError();
                    }}
                    placeholder="e.g. Alex"
                    className="w-full rounded-xl border border-[#D5CCB9] bg-[#F8F6F1] px-3.5 py-2.5 text-sm font-medium text-[#141624] placeholder:text-[#52576E]/60 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-[#373D54] dark:bg-[#1E2230] dark:text-[#F5F2EB] dark:placeholder:text-[#A4AAC0]/55 dark:focus:border-indigo-400 dark:focus:bg-[#171A24]"
                  />
                </div>
              )}

              {/* Password */}
              <div>
                <label
                  htmlFor="auth-password"
                  className="mb-1.5 block text-xs font-bold text-[#141624] dark:text-[#F5F2EB]"
                >
                  Password
                </label>
                <input
                  id="auth-password"
                  type="password"
                  autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                  required
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    resetFormError();
                  }}
                  placeholder="At least 4 characters"
                  className="w-full rounded-xl border border-[#D5CCB9] bg-[#F8F6F1] px-3.5 py-2.5 text-sm font-medium text-[#141624] placeholder:text-[#52576E]/60 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-[#373D54] dark:bg-[#1E2230] dark:text-[#F5F2EB] dark:placeholder:text-[#A4AAC0]/55 dark:focus:border-indigo-400 dark:focus:bg-[#171A24]"
                />
              </div>

              {error && (
                <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs font-semibold text-rose-700 dark:border-rose-500/35 dark:bg-rose-500/15 dark:text-rose-200">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <Button3D
                type="submit"
                variant="primary"
                size="lg"
                fullWidth
                disabled={submitting}
              >
                {submitting
                  ? mode === 'signup'
                    ? 'Creating Account…'
                    : 'Signing In…'
                  : mode === 'signup'
                  ? 'Create Free Account'
                  : 'Sign In'}
              </Button3D>

              <div className="flex items-center justify-center gap-1.5 text-[11px] font-medium text-[#52576E] dark:text-[#A4AAC0]">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>Encrypted session · Zero spam, zero email required</span>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
