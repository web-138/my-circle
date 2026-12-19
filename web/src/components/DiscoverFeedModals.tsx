import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  ChevronLeft,
  ChevronRight,
  Lock,
  MapPin,
  Pause,
  Play,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { DiscoverFeedItem } from '../data/discoverFeedData';
import { StatusBadge } from './ui/Primitives';

interface ReelPlayerModalProps {
  reels: DiscoverFeedItem[];
  activeIndex: number | null;
  onChangeIndex: (index: number | null) => void;
}

export function ReelPlayerModal({
  reels,
  activeIndex,
  onChangeIndex,
}: ReelPlayerModalProps) {
  const [playing, setPlaying] = useState(true);
  const [progress, setProgress] = useState(0);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const activeReel = activeIndex !== null ? reels[activeIndex] ?? null : null;

  useEffect(() => {
    setProgress(0);
    setPlaying(true);
  }, [activeIndex]);

  useEffect(() => {
    if (!activeReel || !playing) return;
    const durationMs = (activeReel.durationSec ?? 30) * 1000;
    const tickMs = 100;
    const increment = (tickMs / durationMs) * 100;
    const timer = window.setInterval(() => {
      setProgress((prev) => {
        if (prev + increment >= 100) {
          return 0;
        }
        return prev + increment;
      });
    }, tickMs);
    return () => window.clearInterval(timer);
  }, [activeReel, playing]);

  useEffect(() => {
    if (activeIndex === null) return;
    const previousFocus = document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;
    closeButtonRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onChangeIndex(null);
      if (e.key === 'ArrowRight' && activeIndex < reels.length - 1) {
        onChangeIndex(activeIndex + 1);
      }
      if (e.key === 'ArrowLeft' && activeIndex > 0) {
        onChangeIndex(activeIndex - 1);
      }
      if (e.key === 'Tab') {
        const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(
          'button:not([disabled]), video[controls], [tabindex]:not([tabindex="-1"])',
        );
        if (!focusable?.length) {
          e.preventDefault();
          dialogRef.current?.focus();
          return;
        }
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      previousFocus?.focus();
    };
  }, [activeIndex, reels.length, onChangeIndex]);

  if (!activeReel || activeIndex === null) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-forest-deep/85 backdrop-blur-sm flex items-center justify-center p-4"
      data-testid="reel-player-modal"
      role="dialog"
      aria-modal="true"
      aria-label={`Watching Reel: ${activeReel.title}`}
      ref={dialogRef}
      tabIndex={-1}
    >
      <div className="relative w-full max-w-[360px] aspect-[9/16] max-h-[85vh] rounded-3xl overflow-hidden bg-gradient-to-b from-forest-deep via-forest to-forest-deep text-paper shadow-2xl border border-paper/20 flex flex-col justify-between p-5">
        {/* Top Progress & Controls */}
        <div className="space-y-3">
          <div className="w-full h-1 rounded-full bg-paper/20 overflow-hidden">
            <div
              className="h-full bg-amber transition-all duration-100"
              style={{ width: `${Math.min(100, progress)}%` }}
            />
          </div>
          <div className="flex items-center justify-between gap-2">
            <StatusBadge tone="amber">{activeReel.categoryLabel}</StatusBadge>
            <button
              type="button"
              ref={closeButtonRef}
              onClick={() => onChangeIndex(null)}
              aria-label="Close Reel player"
              className="p-1.5 rounded-full bg-paper/15 hover:bg-paper/25 text-paper cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Center Video Player or Media Unavailable Boundary */}
        <div className="flex flex-col items-center justify-center text-center gap-4 my-auto">
          {(activeReel as { videoUrl?: string }).videoUrl ? (
            <video
              key={activeReel.id}
              src={(activeReel as { videoUrl?: string }).videoUrl}
              controls
              playsInline
              autoPlay={playing}
              onError={() => setPlaying(false)}
              className="w-full max-h-[340px] rounded-xl bg-black/40 object-cover"
            />
          ) : (
            <>
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                aria-label={playing ? 'Pause Reel' : 'Play Reel'}
                className="w-16 h-16 rounded-full bg-paper/15 hover:bg-paper/25 border border-paper/30 flex items-center justify-center cursor-pointer transition-transform active:scale-95"
              >
                {playing ? (
                  <Pause className="w-7 h-7 text-amber" />
                ) : (
                  <Play className="w-7 h-7 text-amber ml-0.5" />
                )}
              </button>
              <span className="text-[11px] font-mono text-paper/75">
                {activeReel.durationSec ?? 30}s · {activeReel.metrics}
              </span>
              <span className="text-[10px] text-paper/55">
                External video CDN not connected
              </span>
            </>
          )}
        </div>

        {/* Bottom Caption & Navigation */}
        <div className="space-y-3 bg-forest-deep/70 -mx-5 -mb-5 p-5 border-t border-paper/15">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-amber">
              {activeReel.subtitle}
            </p>
            <h3 className="font-serif text-lg font-semibold leading-snug mt-0.5">
              {activeReel.title}
            </h3>
            <p className="text-xs text-paper/80 mt-1.5 leading-relaxed">
              {activeReel.summary}
            </p>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-paper/15">
            <button
              type="button"
              disabled={activeIndex <= 0}
              onClick={() => onChangeIndex(activeIndex - 1)}
              className="inline-flex items-center gap-1 text-xs font-bold text-paper/80 hover:text-paper disabled:opacity-35 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              Prev
            </button>
            <span className="text-[11px] font-mono text-paper/65">
              {activeIndex + 1} / {reels.length}
            </span>
            <button
              type="button"
              disabled={activeIndex >= reels.length - 1}
              onClick={() => onChangeIndex(activeIndex + 1)}
              className="inline-flex items-center gap-1 text-xs font-bold text-paper/80 hover:text-paper disabled:opacity-35 cursor-pointer"
            >
              Next
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface DiscoverDetailModalProps {
  item: DiscoverFeedItem | null;
  isAuthenticated: boolean;
  onClose: () => void;
  onAction: (item: DiscoverFeedItem) => void;
}

export function DiscoverDetailModal({
  item,
  isAuthenticated,
  onClose,
  onAction,
}: DiscoverDetailModalProps) {
  if (!item) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-forest-deep/60 backdrop-blur-xs flex items-center justify-center p-4"
      data-testid="discover-detail-modal"
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
    >
      <div className="w-full max-w-lg bg-paper rounded-3xl border border-forest/20 shadow-2xl overflow-hidden">
        <div className="bg-forest-deep text-paper px-5 py-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 flex-wrap">
            {item.isSponsored ? (
              <StatusBadge tone="amber">Sponsored</StatusBadge>
            ) : (
              <StatusBadge tone="forest">{item.categoryLabel}</StatusBadge>
            )}
            <span className="text-xs text-paper/75 inline-flex items-center gap-1">
              <MapPin className="w-3 h-3" />
              {item.region}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close detail modal"
            className="p-1.5 rounded-lg text-paper/70 hover:text-paper hover:bg-paper/10 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div>
            <p className="text-xs font-semibold text-forest">{item.subtitle}</p>
            <h3 className="font-serif text-2xl font-semibold text-forest-ink mt-0.5 leading-snug">
              {item.title}
            </h3>
            <p className="text-sm text-forest-ink/80 mt-2 leading-relaxed">
              {item.summary}
            </p>
          </div>

          {item.profileDetails && (
            <div className="p-4 rounded-2xl bg-ivory border border-forest/10 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-bold text-forest-ink inline-flex items-center gap-1.5">
                  {item.type === 'community' ? (
                    <Users className="w-3.5 h-3.5 text-forest" />
                  ) : (
                    <Building2 className="w-3.5 h-3.5 text-forest" />
                  )}
                  {item.profileDetails.verificationStatus}
                </span>
                {item.profileDetails.established && (
                  <span className="text-forest-ink/60">{item.profileDetails.established}</span>
                )}
              </div>
              <ul className="space-y-1.5 text-xs text-forest-ink/80">
                {item.profileDetails.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2">
                    <BadgeCheck className="w-3.5 h-3.5 text-forest shrink-0 mt-0.5" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
              {item.profileDetails.contactNote && (
                <p className="text-[11px] text-forest-ink/60 pt-1 border-t border-forest/10">
                  {item.profileDetails.contactNote}
                </p>
              )}
            </div>
          )}

          <div className="flex items-center justify-between gap-3 pt-2 border-t border-forest/10">
            <span className="text-xs font-semibold text-forest-ink/65">
              {item.metrics || item.createdAt}
            </span>
            <button
              type="button"
              onClick={() => onAction(item)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-forest text-paper text-xs font-bold hover:bg-forest-deep cursor-pointer"
            >
              {!isAuthenticated && item.requiresAuthAction && (
                <Lock className="w-3.5 h-3.5 text-amber" />
              )}
              {item.ctaLabel}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface GuestAuthGateModalProps {
  open: boolean;
  actionLabel: string;
  onClose: () => void;
  onSignUp: () => void;
  onSignIn: () => void;
}

export function GuestAuthGateModal({
  open,
  actionLabel,
  onClose,
  onSignUp,
  onSignIn,
}: GuestAuthGateModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-forest-deep/60 backdrop-blur-xs flex items-center justify-center p-4"
      data-testid="guest-auth-gate-modal"
      role="dialog"
      aria-modal="true"
      aria-label="Sign up required"
    >
      <div className="w-full max-w-md bg-paper rounded-3xl border border-forest/20 shadow-2xl p-6 space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div className="inline-flex items-center gap-2 text-forest">
            <Sparkles className="w-5 h-5 text-amber" />
            <h3 className="font-serif text-xl font-semibold text-forest-ink">
              Sign up to continue
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sign up prompt"
            className="p-1 rounded-lg text-forest-ink/60 hover:text-forest-ink cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-forest-ink/75 leading-relaxed">
          You are currently browsing as a guest. Create a free MyCircle account or sign in to{' '}
          <strong className="text-forest-ink">{actionLabel}</strong>.
        </p>

        <div className="flex flex-col sm:flex-row gap-2 pt-2">
          <button
            type="button"
            onClick={onSignUp}
            className="flex-1 py-2.5 px-4 rounded-xl bg-forest text-paper text-xs font-bold hover:bg-forest-deep cursor-pointer"
          >
            Sign Up Free
          </button>
          <button
            type="button"
            onClick={onSignIn}
            className="flex-1 py-2.5 px-4 rounded-xl bg-ivory border border-forest/20 text-forest-ink text-xs font-bold hover:border-forest/45 cursor-pointer"
          >
            Sign In
          </button>
        </div>
      </div>
    </div>
  );
}
