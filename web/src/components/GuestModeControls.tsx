import React from 'react';
import { Bookmark, Eye, Lock, Sparkles, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function GuestModeBanner() {
  const {
    apiUser,
    guestMode,
    guestSaves,
    enterGuestMode,
    navigatePublic,
  } = useApp();

  if (apiUser || guestMode === 'off') return null;

  return (
    <div
      data-testid="guest-mode-banner"
      className="bg-amber/15 border-b border-amber/35 px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2 text-xs text-forest-ink"
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 font-bold text-forest-ink">
          <Eye className="w-3.5 h-3.5 text-forest" />
          {guestMode === 'read-only' ? 'Read-Only Guest' : 'Interactive Guest'}
        </span>
        <span className="text-forest-ink/70 hidden sm:inline">
          · Private circles, wallets &amp; messages require an account.
        </span>
        {guestMode === 'interactive' && guestSaves.length > 0 && (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-paper border border-forest/15 text-[11px] font-semibold">
            <Bookmark className="w-3 h-3 text-forest" />
            {guestSaves.length} saved locally
          </span>
        )}
      </div>

      <div className="flex items-center gap-2">
        <div className="inline-flex rounded-lg bg-paper border border-forest/15 p-0.5 text-[11px] font-bold">
          <button
            type="button"
            onClick={() => enterGuestMode('read-only')}
            className={`px-2 py-0.5 rounded-md cursor-pointer ${
              guestMode === 'read-only'
                ? 'bg-forest text-amber'
                : 'text-forest-ink/70 hover:text-forest-ink'
            }`}
          >
            Read-Only
          </button>
          <button
            type="button"
            onClick={() => enterGuestMode('interactive')}
            className={`px-2 py-0.5 rounded-md cursor-pointer ${
              guestMode === 'interactive'
                ? 'bg-forest text-amber'
                : 'text-forest-ink/70 hover:text-forest-ink'
            }`}
          >
            Interactive
          </button>
        </div>

        <button
          type="button"
          onClick={() => navigatePublic('/register')}
          className="px-2.5 py-1 rounded-lg bg-forest text-paper font-bold hover:bg-forest-deep cursor-pointer"
        >
          Sign Up
        </button>
        <button
          type="button"
          onClick={() => navigatePublic('/login')}
          className="px-2.5 py-1 rounded-lg bg-paper border border-forest/20 text-forest-ink font-bold hover:border-forest cursor-pointer"
        >
          Sign In
        </button>
      </div>
    </div>
  );
}

export function GuestRegistrationPromptModal() {
  const {
    guestPrompt,
    guestMode,
    dismissGuestPrompt,
    enterGuestMode,
    navigatePublic,
  } = useApp();

  if (!guestPrompt) return null;

  const canSwitchInteractive =
    guestMode !== 'interactive' &&
    (guestPrompt.action === 'like' || guestPrompt.action === 'save');

  return (
    <div
      className="fixed inset-0 z-50 bg-forest-deep/60 backdrop-blur-xs flex items-center justify-center p-4"
      data-testid="guest-registration-modal"
      role="dialog"
      aria-modal="true"
      aria-label="Registration required"
    >
      <div className="w-full max-w-md bg-paper rounded-3xl border border-forest/20 shadow-2xl p-6 space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div className="inline-flex items-center gap-2">
            <Lock className="w-4 h-4 text-amber" />
            <h3 className="font-serif text-xl font-semibold text-forest-ink">
              Account Required
            </h3>
          </div>
          <button
            type="button"
            onClick={dismissGuestPrompt}
            aria-label="Close prompt"
            className="p-1 rounded-lg text-forest-ink/60 hover:text-forest-ink cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-forest-ink/80 leading-relaxed">
          {guestPrompt.message}
        </p>

        {canSwitchInteractive && (
          <button
            type="button"
            onClick={() => {
              enterGuestMode('interactive');
              dismissGuestPrompt();
            }}
            className="w-full py-2 px-3 rounded-xl bg-amber/20 border border-amber/40 text-forest-ink text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-forest" />
            Switch to Interactive Guest (Local Likes &amp; Saves)
          </button>
        )}

        <div className="flex flex-col sm:flex-row gap-2 pt-1">
          <button
            type="button"
            onClick={() => {
              dismissGuestPrompt();
              navigatePublic('/register');
            }}
            className="flex-1 py-2.5 px-4 rounded-xl bg-forest text-paper text-xs font-bold hover:bg-forest-deep cursor-pointer"
          >
            Sign Up Free
          </button>
          <button
            type="button"
            onClick={() => {
              dismissGuestPrompt();
              navigatePublic('/login');
            }}
            className="flex-1 py-2.5 px-4 rounded-xl bg-ivory border border-forest/20 text-forest-ink text-xs font-bold hover:border-forest cursor-pointer"
          >
            Sign In
          </button>
        </div>
      </div>
    </div>
  );
}
