import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import { useApp } from '../../context/AppContext';

export function useReducedMotionState(): boolean {
  const { state } = useApp();
  const osReduced = useReducedMotion();
  return Boolean(state.reducedMotion || osReduced);
}

function ScrollProgressBarActive({ className = '' }: { className?: string }) {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 220, damping: 32, restDelta: 0.001 });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX, transformOrigin: '0% 50%' }}
      className={`fixed top-0 left-0 right-0 h-[2.5px] bg-gradient-to-r from-forest via-amber to-forest-deep z-50 pointer-events-none ${className}`}
    />
  );
}

/** Hairline scroll-linked reading progress bar for editorial pages */
export function ScrollProgressBar({ className = '' }: { className?: string }) {
  const reduced = useReducedMotionState();
  if (reduced) return null;
  return <ScrollProgressBarActive className={className} />;
}

function ParallaxFrameActive({
  children,
  offset = 18,
  className = '',
}: {
  children: React.ReactNode;
  offset?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], [offset, -offset]);

  return (
    <div ref={ref} className={`relative ${className}`}>
      <motion.div style={{ y }} className="will-change-transform">
        {children}
      </motion.div>
    </div>
  );
}

/** Subtle GPU-composited scroll parallax wrapper (short-circuits under Reduced Motion without invoking useScroll) */
export function ParallaxFrame({
  children,
  offset = 18,
  className = '',
}: {
  children: React.ReactNode;
  offset?: number;
  className?: string;
}) {
  const reduced = useReducedMotionState();

  if (reduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <ParallaxFrameActive offset={offset} className={className}>
      {children}
    </ParallaxFrameActive>
  );
}

/**
 * Spring/ease-out numeric counter for KPI strings like "KES 14,850,000", "72%", "28", or "18 / 25".
 * Under Reduced Motion or non-numeric strings, renders the exact string immediately on frame 1.
 * Always settles on the exact original string so financial precision is never altered.
 */
export function AnimatedCounter({
  value,
  durationMs = 520,
  className = '',
}: {
  value: string;
  durationMs?: number;
  className?: string;
}) {
  const reduced = useReducedMotionState();
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    if (reduced) {
      setDisplay(value);
      return;
    }

    // Match the first numeric token (supports commas & decimals) while preserving prefix/suffix verbatim
    const match = value.match(/^([^0-9-]*)(-?\d[\d,]*(?:\.\d+)?)(.*)$/);
    if (!match) {
      setDisplay(value);
      return;
    }

    const [, prefix, numToken, suffix] = match;
    const rawNum = parseFloat(numToken.replace(/,/g, ''));
    if (Number.isNaN(rawNum)) {
      setDisplay(value);
      return;
    }

    const hasCommas = numToken.includes(',');
    const decimalMatch = numToken.split('.')[1];
    const decimals = decimalMatch ? decimalMatch.length : 0;

    let rafId = 0;
    const start = performance.now();

    const tick = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      if (t >= 1) {
        setDisplay(value);
        return;
      }
      const current = rawNum * eased;
      const formatted = decimals > 0
        ? current.toFixed(decimals)
        : hasCommas
          ? Math.round(current).toLocaleString('en-KE')
          : String(Math.round(current));
      setDisplay(`${prefix}${formatted}${suffix}`);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [value, durationMs, reduced]);

  return <span className={`tabular-nums ${className}`}>{display}</span>;
}

/**
 * Pointer-reactive editorial spotlight card with subtle spring lift.
 * Automatically disables pointer tracking on coarse/touch screens and under Reduced Motion.
 */
export function SpotlightTiltCard({
  children,
  className = '',
  onClick,
}: {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}) {
  const reduced = useReducedMotionState();
  const [spot, setSpot] = useState<{ x: number; y: number; active: boolean }>({ x: 50, y: 50, active: false });
  const [isFinePointer, setIsFinePointer] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    setIsFinePointer(window.matchMedia('(pointer: fine)').matches);
  }, []);

  const interactiveClass = onClick ? 'cursor-pointer' : '';

  if (reduced) {
    return (
      <div
        onClick={onClick}
        className={`mc-card rounded-2xl relative overflow-hidden ${interactiveClass} ${className}`}
      >
        {children}
      </div>
    );
  }

  return (
    <motion.div
      whileHover={isFinePointer ? { y: -3, transition: { type: 'spring', stiffness: 360, damping: 24 } } : undefined}
      whileTap={onClick ? { scale: 0.992 } : undefined}
      onClick={onClick}
      onMouseMove={(e) => {
        if (!isFinePointer) return;
        const rect = e.currentTarget.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        setSpot({ x, y, active: true });
      }}
      onMouseLeave={() => setSpot((prev) => ({ ...prev, active: false }))}
      className={`mc-card mc-card-hover rounded-2xl relative overflow-hidden ${interactiveClass} ${className}`}
    >
      {isFinePointer && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: spot.active ? 1 : 0,
            background: `radial-gradient(380px circle at ${spot.x}% ${spot.y}%, rgba(199, 154, 82, 0.14), rgba(23, 76, 60, 0.04) 45%, transparent 72%)`,
          }}
        />
      )}
      <div className="relative z-10 h-full">{children}</div>
    </motion.div>
  );
}

/** Masked editorial upward reveal for serif display headlines */
export function EditorialCurtain({
  children,
  delay = 0,
  className = '',
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const { state } = useApp();
  if (state.reducedMotion) return <div className={className}>{children}</div>;
  return (
    <div className={`overflow-hidden ${className}`}>
      <motion.div
        initial={{ y: '34%', opacity: 0 }}
        animate={{ y: '0%', opacity: 1 }}
        transition={{ duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </motion.div>
    </div>
  );
}

/** Scroll-triggered or mount-triggered staggered cascade container */
export function StaggerCascade({
  children,
  className = '',
  stagger = 0.06,
  inView = false,
}: {
  children: React.ReactNode;
  className?: string;
  stagger?: number;
  inView?: boolean;
}) {
  const { state } = useApp();
  if (state.reducedMotion) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      initial="hidden"
      animate={inView ? undefined : 'visible'}
      whileInView={inView ? 'visible' : undefined}
      viewport={inView ? { once: true, margin: '-40px' } : undefined}
      variants={{
        hidden: {},
        visible: { transition: { staggerChildren: stagger } },
      }}
    >
      {children}
    </motion.div>
  );
}

/** Distinct animation variants so different pages use distinct combos */
export type MotionCombo = 'rise' | 'slideLeft' | 'scaleSoft' | 'deckLift';

const COMBO_VARIANTS: Record<MotionCombo, { hidden: Record<string, number>; visible: Record<string, number> }> = {
  rise: {
    hidden: { opacity: 0, y: 18 },
    visible: { opacity: 1, y: 0 },
  },
  slideLeft: {
    hidden: { opacity: 0, x: 22 },
    visible: { opacity: 1, x: 0 },
  },
  scaleSoft: {
    hidden: { opacity: 0, scale: 0.96, y: 10 },
    visible: { opacity: 1, scale: 1, y: 0 },
  },
  deckLift: {
    hidden: { opacity: 0, y: 24, scale: 0.98 },
    visible: { opacity: 1, y: 0, scale: 1 },
  },
};

export function CascadeItem({
  children,
  className = '',
  combo = 'rise',
}: {
  children: React.ReactNode;
  className?: string;
  combo?: MotionCombo;
}) {
  const { state } = useApp();
  if (state.reducedMotion) return <div className={className}>{children}</div>;
  const v = COMBO_VARIANTS[combo];
  return (
    <motion.div
      className={className}
      variants={{
        hidden: v.hidden,
        visible: {
          ...v.visible,
          transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
        },
      }}
    >
      {children}
    </motion.div>
  );
}

/** Directional view transition for pages and tabs */
export function PageMotionShell({
  motionKey,
  combo = 'rise',
  children,
  className = '',
}: {
  motionKey: string;
  combo?: MotionCombo;
  children: React.ReactNode;
  className?: string;
}) {
  const { state } = useApp();
  if (state.reducedMotion) return <div className={className}>{children}</div>;
  const v = COMBO_VARIANTS[combo];
  return (
    <motion.div
      key={motionKey}
      className={className}
      initial={v.hidden}
      animate={v.visible}
      transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

/** Tactile interactive card with spring micro-lift */
export function TactileCard({
  children,
  className = '',
  onClick,
}: {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}) {
  const { state } = useApp();
  if (state.reducedMotion) {
    return (
      <div onClick={onClick} className={`mc-card rounded-2xl ${onClick ? 'cursor-pointer' : ''} ${className}`}>
        {children}
      </div>
    );
  }
  return (
    <motion.div
      layout
      whileHover={{ y: -3, transition: { type: 'spring', stiffness: 360, damping: 24 } }}
      whileTap={onClick ? { scale: 0.992 } : undefined}
      onClick={onClick}
      className={`mc-card mc-card-hover rounded-2xl ${onClick ? 'cursor-pointer' : ''} ${className}`}
    >
      {children}
    </motion.div>
  );
}

/** Ceremonial stamp reveal for Secret Ballot receipts & Finalised Minutes */
export function SealStampReveal({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const { state } = useApp();
  if (state.reducedMotion) return <div className={className}>{children}</div>;
  return (
    <motion.div
      initial={{ scale: 0.88, opacity: 0, rotate: -1.5 }}
      animate={{ scale: 1, opacity: 1, rotate: 0 }}
      transition={{ type: 'spring', stiffness: 320, damping: 22 }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/** Animated progress / quorum bar with optional quorum-crossed subtle emerald pulse */
export function AnimatedProgressBar({
  percent,
  thresholdPercent,
  tone = 'forest',
  heightClass = 'h-2.5',
}: {
  percent: number;
  thresholdPercent?: number;
  tone?: 'forest' | 'amber' | 'approved' | 'warn';
  heightClass?: string;
}) {
  const reduced = useReducedMotionState();
  const clamped = Math.max(0, Math.min(100, percent));
  const crossedThreshold = typeof thresholdPercent === 'number' && clamped >= thresholdPercent;
  const fillClass =
    tone === 'approved' || crossedThreshold
      ? 'bg-emerald-700'
      : tone === 'amber'
        ? 'bg-amber'
        : tone === 'warn'
          ? 'bg-amber-600'
          : 'bg-forest';

  return (
    <div className={`relative w-full ${heightClass} rounded-full bg-forest/10 overflow-hidden`}>
      {reduced ? (
        <div style={{ width: `${clamped}%` }} className={`h-full rounded-full ${fillClass}`} />
      ) : (
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${clamped}%` }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className={`h-full rounded-full ${fillClass}`}
        />
      )}
      {typeof thresholdPercent === 'number' && thresholdPercent > 0 && thresholdPercent < 100 && (
        <div
          title={`Quorum threshold: ${thresholdPercent}%`}
          style={{ left: `${thresholdPercent}%` }}
          className="absolute top-0 bottom-0 w-0.5 bg-forest-ink/60 z-10"
        />
      )}
    </div>
  );
}

/** Shared-layout sliding segmented tab bar */
export function SlidingTabBar<T extends string>({
  tabs,
  active,
  onChange,
  layoutGroup,
  variant = 'pill',
}: {
  tabs: { id: T; label: string; count?: number }[];
  active: T;
  onChange: (id: T) => void;
  layoutGroup: string;
  variant?: 'pill' | 'underline';
}) {
  const reduced = useReducedMotionState();
  return (
    <div
      className={
        variant === 'pill'
          ? 'inline-flex max-w-full overflow-x-auto items-center gap-1 p-1 rounded-xl bg-ivory-warm border border-forest/10'
          : 'flex items-center gap-1 overflow-x-auto border-b border-forest/12 pb-px'
      }
      role="tablist"
    >
      {tabs.map((tab) => {
        const isActive = tab.id === active;
        return (
          <button
            key={tab.id}
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab.id)}
            className={`relative px-3.5 py-2 text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
              variant === 'pill' ? 'rounded-lg' : 'rounded-t-lg'
            } ${isActive ? 'text-forest-ink' : 'text-forest-ink/65 hover:text-forest-ink'}`}
          >
            {isActive && variant === 'pill' && (
              reduced ? (
                <span className="absolute inset-0 rounded-lg bg-paper shadow-xs border border-forest/12" />
              ) : (
                <motion.span
                  layoutId={`tab-bg-${layoutGroup}`}
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-lg bg-paper shadow-xs border border-forest/12"
                />
              )
            )}
            {isActive && variant === 'underline' && (
              reduced ? (
                <span className="absolute left-2 right-2 bottom-0 h-0.5 bg-forest rounded-full" />
              ) : (
                <motion.span
                  layoutId={`tab-line-${layoutGroup}`}
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute left-2 right-2 bottom-0 h-0.5 bg-forest rounded-full"
                />
              )
            )}
            <span className="relative z-10 inline-flex items-center gap-1.5">
              {tab.label}
              {typeof tab.count === 'number' && (
                <span
                  className={`text-xs px-1.5 py-0.5 rounded-md tabular-nums ${
                    isActive ? 'bg-forest/12 text-forest' : 'bg-forest/6 text-forest-ink/60'
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/** Shared homepage motion configuration for durations, easing curves, stagger values, and viewport thresholds */
export const HOMEPAGE_MOTION = {
  ease: [0.22, 1, 0.36, 1] as const,
  curves: {
    reveal: [0.22, 1, 0.36, 1] as const,
    spatial: [0.2, 0.8, 0.2, 1] as const,
    crossfade: [0.4, 0, 0.2, 1] as const,
    interactive: [0.25, 1, 0.5, 1] as const,
    exit: [0.4, 0, 1, 1] as const,
  },
  durations: {
    micro: 0.18,
    fast: 0.22,
    stage: 0.28,
    card: 0.32,
    content: 0.36,
    editorial: 0.4,
    section: 0.5,
    large: 0.6,
  },
  stagger: {
    tight: 0.04,
    normal: 0.06,
    wide: 0.08,
  },
  viewport: {
    once: true,
    amount: 0.15,
  },
} as const;

/**
 * Keyboard navigation helper for ARIA role="tablist" (ArrowLeft/Right/Up/Down, Home, End).
 * Moves focus to the newly activated tab button.
 */
export function handleTabListKeyDown<T>(
  e: React.KeyboardEvent<HTMLElement>,
  items: readonly T[],
  currentIndex: number,
  onSelect: (index: number, item: T) => void,
  orientation: 'horizontal' | 'vertical' = 'horizontal',
) {
  const prevKey = orientation === 'horizontal' ? 'ArrowLeft' : 'ArrowUp';
  const nextKey = orientation === 'horizontal' ? 'ArrowRight' : 'ArrowDown';

  let nextIdx: number | null = null;
  if (e.key === nextKey) {
    nextIdx = (currentIndex + 1) % items.length;
  } else if (e.key === prevKey) {
    nextIdx = (currentIndex - 1 + items.length) % items.length;
  } else if (e.key === 'Home') {
    nextIdx = 0;
  } else if (e.key === 'End') {
    nextIdx = items.length - 1;
  }

  if (nextIdx === null) return;
  e.preventDefault();
  onSelect(nextIdx, items[nextIdx]);
  const tabs = e.currentTarget.querySelectorAll<HTMLElement>('[role="tab"]');
  tabs[nextIdx]?.focus();
}
