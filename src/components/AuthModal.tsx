import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, Sparkles, User, X } from 'lucide-react';
import { loginAccount, registerAccount, type AuthUser } from '../lib/api';
import { AVATAR_OPTIONS, PlayerAvatar } from './PlayerAvatar';
import { sound } from '../lib/sound';

interface AuthModalProps {
  open: boolean;
  initialMode?: 'login' | 'register';
  onClose: () => void;
  onSuccess: (user: AuthUser) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  open,
  initialMode = 'register',
  onClose,
  onSuccess,
}) => {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [avatarId, setAvatarId] = useState('diamond');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setMode(initialMode);
      setError(null);
    }
  }, [open, initialMode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    sound.playClick();

    const res =
      mode === 'register'
        ? await registerAccount({
            username: username.trim(),
            displayName: displayName.trim() || username.trim(),
            password,
            avatarId,
          })
        : await loginAccount({
            username: username.trim(),
            password,
          });

    setBusy(false);

    if (res.error || !res.user) {
      sound.playError();
      setError(res.error || 'Something went wrong. Please check your credentials.');
      return;
    }

    sound.playLevelUp();
    onSuccess(res.user);
    setUsername('');
    setDisplayName('');
    setPassword('');
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ scale: 0.94, y: 12 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.94, y: 12 }}
            className="glass-panel-glow relative w-full max-w-md rounded-3xl p-6 space-y-5"
          >
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onClose();
              }}
              aria-label="Close modal"
              className="btn-3d-neutral absolute right-4 top-4 rounded-xl p-2 text-slate-500 dark:text-slate-400"
            >
              <X className="h-4 w-4" />
            </button>

            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 font-mono-tech text-[10px] font-bold uppercase tracking-widest text-indigo-700 dark:border-amber-400/40 dark:bg-amber-400/10 dark:text-amber-300">
                <Sparkles className="h-3 w-3" />
                DOUBLE SPEAK ACCOUNT
              </span>
              <h2 className="mt-2 font-editorial text-3xl text-slate-900 dark:text-[#F5F2EB]">
                {mode === 'register' ? 'Create Your Player Profile' : 'Welcome Back'}
              </h2>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                {mode === 'register'
                  ? 'Save your Skill Path progress, streaks, and Arsenal across devices — and join the leaderboard.'
                  : 'Sign in to resume your exact Skill Path stage and personal Arsenal.'}
              </p>
            </div>

            {/* Mode Toggle */}
            <div className="grid grid-cols-2 gap-1.5 rounded-2xl border border-[#E6E0D5] bg-[#F3EFE7] p-1 dark:border-slate-800 dark:bg-slate-950/70">
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setMode('register');
                  setError(null);
                }}
                className={`rounded-xl py-2 text-xs font-bold transition ${
                  mode === 'register'
                    ? 'bg-indigo-600 text-white shadow-sm dark:bg-amber-400 dark:text-slate-950'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                Create Account
              </button>
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setMode('login');
                  setError(null);
                }}
                className={`rounded-xl py-2 text-xs font-bold transition ${
                  mode === 'login'
                    ? 'bg-indigo-600 text-white shadow-sm dark:bg-amber-400 dark:text-slate-950'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                Sign In
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              {mode === 'register' && (
                <div className="space-y-1.5">
                  <label className="font-mono-tech text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Choose Emblem
                  </label>
                  <div className="grid grid-cols-6 gap-2">
                    {AVATAR_OPTIONS.map((opt) => {
                      const active = avatarId === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          aria-label={opt.label}
                          title={opt.label}
                          onClick={() => {
                            sound.playSwap();
                            setAvatarId(opt.id);
                          }}
                          className={`flex flex-col items-center rounded-xl p-1 transition ${
                            active
                              ? 'bg-indigo-50 ring-2 ring-indigo-500 dark:bg-amber-400/15 dark:ring-amber-400'
                              : 'opacity-70 hover:opacity-100'
                          }`}
                        >
                          <PlayerAvatar avatarId={opt.id} size={38} />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="space-y-1">
                <label className="font-mono-tech text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Username
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={24}
                    autoComplete="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="e.g. nico_mentis"
                    className="w-full rounded-xl border border-[#DFD8CA] bg-[#FAF8F4] py-2.5 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950/90 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-amber-400"
                  />
                </div>
              </div>

              {mode === 'register' && (
                <div className="space-y-1">
                  <label className="font-mono-tech text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Display Name
                  </label>
                  <input
                    type="text"
                    maxLength={32}
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Shown on your profile & leaderboard"
                    className="w-full rounded-xl border border-[#DFD8CA] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950/90 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-amber-400"
                  />
                </div>
              )}

              <div className="space-y-1">
                <label className="font-mono-tech text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="password"
                    required
                    minLength={4}
                    autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 4 characters"
                    className="w-full rounded-xl border border-[#DFD8CA] bg-[#FAF8F4] py-2.5 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950/90 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-amber-400"
                  />
                </div>
              </div>

              {error && (
                <p className="rounded-xl border border-rose-300 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:border-rose-500/40 dark:bg-rose-950/40 dark:text-rose-200">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={busy}
                className="btn-3d-primary w-full rounded-2xl py-3 text-sm font-extrabold uppercase tracking-wider disabled:opacity-50"
              >
                {busy
                  ? 'Connecting...'
                  : mode === 'register'
                    ? 'Create Account & Sync Progress'
                    : 'Sign In'}
              </button>
            </form>

            <button
              type="button"
              onClick={onClose}
              className="w-full text-center text-xs font-medium text-slate-500 transition hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
            >
              Continue playing as Guest on this device
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
