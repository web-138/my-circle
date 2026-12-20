import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  Archive,
  CheckCircle2,
  Compass,
  Info,
  Layers,
  Lock,
  Scale,
  ShieldAlert,
  Sparkles,
  WifiOff,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { IntegrityClassification } from '../../types/mycircle';
import { AnimatedCounter } from './MotionPrimitives';

export function formatKES(amount: number): string {
  return `KES ${amount.toLocaleString('en-KE')}`;
}

export type BadgeTone = 'approved' | 'warn' | 'danger' | 'info' | 'neutral' | 'forest' | 'amber';

const BADGE_CLASSES: Record<BadgeTone, string> = {
  approved: 'bg-status-approved-bg text-status-approved-ink border-emerald-700/20',
  warn: 'bg-status-warn-bg text-status-warn-ink border-amber-700/25',
  danger: 'bg-status-danger-bg text-status-danger-ink border-red-700/25',
  info: 'bg-status-info-bg text-status-info-ink border-sky-700/20',
  neutral: 'bg-status-neutral-bg text-status-neutral-ink border-forest/12',
  forest: 'bg-forest text-paper border-forest',
  amber: 'bg-amber-tint text-amber-ink border-amber/40',
};

export function StatusBadge({
  children,
  tone = 'neutral',
  className = '',
}: {
  children: React.ReactNode;
  tone?: BadgeTone;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-semibold rounded-md border whitespace-nowrap ${BADGE_CLASSES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

/**
 * Standardized 4-Tier Content Integrity Classification Badge:
 * 1. Confirmed Direction
 * 2. Demonstrated Concept (optional custom label e.g. "Illustrative Scenario")
 * 3. Planned Architecture
 * 4. Policy Approval Pending
 */
const INTEGRITY_META: Record<
  IntegrityClassification,
  { tone: BadgeTone; icon: React.ComponentType<{ className?: string }>; description: string }
> = {
  'Confirmed Direction': {
    tone: 'approved',
    icon: Compass,
    description: 'Confirmed product principle guiding MyCircle architecture.',
  },
  'Demonstrated Concept': {
    tone: 'amber',
    icon: Sparkles,
    description: 'Interactive demonstration or illustrative scenario in this client-side prototype.',
  },
  'Planned Architecture': {
    tone: 'info',
    icon: Layers,
    description: 'Target production architecture requiring server-side services beyond this frontend POC.',
  },
  'Policy Approval Pending': {
    tone: 'warn',
    icon: Scale,
    description: 'Subject to formal legal, regulatory, or pilot governance policy approval.',
  },
};

export function IntegrityBadge({
  classification,
  label,
  className = '',
}: {
  classification: IntegrityClassification;
  label?: string;
  className?: string;
}) {
  const meta = INTEGRITY_META[classification];
  const Icon = meta.icon;
  return (
    <span
      title={meta.description}
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 text-[11px] font-semibold rounded-md border whitespace-nowrap ${BADGE_CLASSES[meta.tone]} ${className}`}
    >
      <Icon className="w-3 h-3 shrink-0" />
      <span>{label ?? classification}</span>
    </span>
  );
}

/**
 * Explicit Non-Authoritative Client Demo Boundary Disclosure Banner
 * Clearly distinguishes browser-local demo guards/logs from production server-backed authority.
 */
export function DemoBoundaryNotice({
  scope,
  className = '',
}: {
  scope: 'financial' | 'governance' | 'audit' | 'ballot';
  className?: string;
}) {
  const copy = {
    financial: {
      title: 'Non-Custodial Client Demo Ledger (Reference & Demonstration Data)',
      detail:
        'MyCircle does not hold funds. Balances and M-Pesa/Bank declarations shown here are persisted locally in your browser for workflow demonstration; production reconciliation requires independently verified server-side statements and server-enforced Treasurer authorization.',
    },
    governance: {
      title: 'Client-Side Governance Demonstration Guards',
      detail:
        'Role permissions, quorum checks, and lock seals are enforced in the client store to simulate Spec 04 governance rules. Client-side guards are not independently secure—production deployment requires authenticated server-side RBAC and verified records.',
    },
    ballot: {
      title: 'Demonstrated Secret Ballot Concept (Not Production-Secure)',
      detail:
        'Voter eligibility, duplicate prevention, and decoupled non-identifying receipts are simulated locally. Production secret ballots require server-side eligibility verification, split-custody anonymous ballot acceptance, and independent cryptographic tally audits.',
    },
    audit: {
      title: 'Local Append-Only Demo Audit Log (Non-Authoritative)',
      detail:
        'Events below illustrate governance auditability without ever recording secret ballot choices. Because this log lives in browser localStorage, it can be cleared locally; production audit trails require server-signed tamper-resistant WORM storage.',
    },
  }[scope];

  return (
    <div
      className={`px-4 py-3 rounded-xl bg-ivory-warm/90 border border-forest/14 flex items-start gap-3 text-xs text-forest-ink/80 ${className}`}
    >
      <ShieldAlert className="w-4 h-4 text-amber-ink shrink-0 mt-0.5" />
      <div>
        <p className="font-semibold text-forest-ink">{copy.title}</p>
        <p className="mt-0.5 leading-relaxed">{copy.detail}</p>
      </div>
    </div>
  );
}

/** Responsive Modal Dialog (centered desktop dialog, bottom sheet on small screens) */
export function ModalDialog({
  open,
  onClose,
  title,
  subtitle,
  children,
  maxWidth = 'max-w-xl',
  hasUnsavedChanges = false,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  maxWidth?: string;
  hasUnsavedChanges?: boolean;
}) {
  const [confirmDiscard, setConfirmDiscard] = React.useState(false);

  const handleRequestClose = React.useCallback(() => {
    if (hasUnsavedChanges && !confirmDiscard) {
      setConfirmDiscard(true);
      return;
    }
    setConfirmDiscard(false);
    onClose();
  }, [hasUnsavedChanges, confirmDiscard, onClose]);

  useEffect(() => {
    if (!open) {
      setConfirmDiscard(false);
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleRequestClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, handleRequestClose]);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleRequestClose}
            className="fixed inset-0 bg-forest-ink/45 backdrop-blur-[2px]"
          />
          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 360, damping: 30 }}
            className={`relative z-10 w-full ${maxWidth} max-h-[90vh] flex flex-col bg-paper border border-forest/15 rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden`}
          >
            <div className="flex items-start justify-between gap-4 px-5 sm:px-6 py-4 border-b border-forest/10 bg-ivory/70">
              <div>
                <h3 className="font-serif text-xl font-semibold text-forest-ink leading-snug">{title}</h3>
                {subtitle && <p className="text-xs sm:text-sm text-forest-ink/70 mt-0.5">{subtitle}</p>}
              </div>
              <button
                onClick={handleRequestClose}
                aria-label="Close modal"
                className="p-2 rounded-lg text-forest-ink/65 hover:text-forest-ink hover:bg-forest/8 transition-colors cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {confirmDiscard && (
              <div className="px-5 sm:px-6 py-3 bg-amber-tint border-b border-amber/30 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs sm:text-sm font-medium text-forest-ink">
                  You have unsaved changes in this form. Discard them and close?
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmDiscard(false)}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-paper border border-forest/15 text-forest-ink hover:bg-ivory cursor-pointer"
                  >
                    Keep editing
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmDiscard(false);
                      onClose();
                    }}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-status-danger-bg text-status-danger-ink hover:opacity-90 cursor-pointer"
                  >
                    Discard changes
                  </button>
                </div>
              </div>
            )}
            <div className="overflow-y-auto px-5 sm:px-6 py-5">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

/** Responsive Slide-Over Detail Drawer */
export function SlideDrawer({
  open,
  onClose,
  title,
  subtitle,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label={title}>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-forest-ink/40 backdrop-blur-[2px]"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            className="relative z-10 w-full max-w-lg h-full bg-paper border-l border-forest/15 shadow-2xl flex flex-col"
          >
            <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-forest/10 bg-ivory/80">
              <div>
                <h3 className="font-serif text-xl font-semibold text-forest-ink">{title}</h3>
                {subtitle && <p className="text-xs sm:text-sm text-forest-ink/70 mt-0.5">{subtitle}</p>}
              </div>
              <button
                onClick={onClose}
                aria-label="Close drawer"
                className="p-2 rounded-lg text-forest-ink/65 hover:text-forest-ink hover:bg-forest/8 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-5">{children}</div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}

/** Flat, hairline-divided Metric Strip with smooth AnimatedCounter (instant under Reduced Motion) */
export function MetricStrip({
  items,
  className = '',
}: {
  items: { label: string; value: string; hint?: string; accent?: 'forest' | 'amber' | 'approved' | 'warn' }[];
  className?: string;
}) {
  return (
    <div
      className={`mc-card rounded-2xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-forest/10 overflow-hidden ${className}`}
    >
      {items.map((item) => (
        <div key={item.label} className="px-4 sm:px-5 py-3 sm:py-4 flex flex-col justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-forest-ink/60">{item.label}</span>
          <AnimatedCounter
            value={item.value}
            className={`mt-1.5 text-2xl font-bold tracking-tight ${
              item.accent === 'amber'
                ? 'text-amber-ink'
                : item.accent === 'approved'
                  ? 'text-status-approved-ink'
                  : item.accent === 'warn'
                    ? 'text-status-warn-ink'
                    : 'text-forest-ink'
            }`}
          />
          {item.hint && <span className="mt-1 text-xs text-forest-ink/65">{item.hint}</span>}
        </div>
      ))}
    </div>
  );
}

/** Contextual Banner for Simulated System States */
export function SystemStateBanner() {
  const { state, setSystemState } = useApp();
  const circle = state.circles.find((c) => c.id === state.activeCircleId);
  const effectiveArchived = state.systemState === 'archived' || circle?.status === 'Archived';

  if (state.systemState === 'active' && !effectiveArchived) return null;

  const config =
    state.systemState === 'offline'
      ? {
          icon: WifiOff,
          bg: 'bg-status-warn-bg border-amber-700/25 text-status-warn-ink',
          title: 'Offline Demo Mode Active',
          desc: 'You can browse cached circles, agendas, and ledgers. Submitting payments, ballots, or edits is paused until reconnected.',
        }
      : state.systemState === 'suspended'
        ? {
            icon: AlertTriangle,
            bg: 'bg-status-danger-bg border-red-700/25 text-status-danger-ink',
            title: 'Simulated Suspended Membership State',
            desc: 'Standing checks restrict formal voting, nominations, and officer actions until standing is restored.',
          }
        : state.systemState === 'restricted'
          ? {
              icon: Lock,
              bg: 'bg-amber-tint border-amber/40 text-amber-ink',
              title: 'Restricted Route Test Mode Active',
              desc: 'Role-gated Governance Administration and Officer panels display explicit authorization boundaries.',
            }
          : {
              icon: Archive,
              bg: 'bg-status-neutral-bg border-forest/20 text-forest-ink',
              title: 'Archived Read-Only Circle Mode',
              desc: 'Historical meetings, finalised minutes, and decision ledgers remain inspectable in permanent read-only preservation.',
            };

  const Icon = config.icon;
  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      className={`mb-4 px-3 sm:px-4 py-2 sm:py-3 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3 ${config.bg}`}
    >
      <div className="flex items-start gap-2.5 sm:gap-3">
        <Icon className="w-4 h-4 sm:w-5 sm:h-5 shrink-0 mt-0.5" />
        <div>
          <p className="text-xs sm:text-sm font-bold">{config.title}</p>
          <p className="text-xs opacity-90 mt-0.5 hidden sm:block">{config.desc}</p>
        </div>
      </div>
      {state.systemState !== 'active' && (
        <button
          onClick={() => setSystemState('active')}
          className="text-xs font-bold underline underline-offset-2 self-start sm:self-center cursor-pointer whitespace-nowrap"
        >
          Return to Active State
        </button>
      )}
    </motion.div>
  );
}

/** Animated Toast Viewport */
export function ToastViewport() {
  const { toasts, dismissToast } = useApp();
  return (
    <div
      className="fixed bottom-4 right-4 left-4 sm:left-auto z-50 flex flex-col gap-2.5 sm:w-96 pointer-events-none"
      aria-live="polite"
    >
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, x: 30, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 380, damping: 28 }}
            className="pointer-events-auto bg-forest-deep text-paper border border-amber/35 rounded-xl px-4 py-3 shadow-xl flex items-start gap-3"
          >
            {toast.tone === 'warning' ? (
              <AlertTriangle className="w-4 h-4 text-amber shrink-0 mt-0.5" />
            ) : toast.tone === 'info' ? (
              <Info className="w-4 h-4 text-amber shrink-0 mt-0.5" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
            )}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold leading-tight">{toast.title}</p>
              {toast.detail && <p className="text-xs text-paper/80 mt-1 leading-relaxed">{toast.detail}</p>}
            </div>
            <button
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="text-paper/60 hover:text-paper cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

/**
 * Full-bleed architectural hero band matching the exp.html POC `.page-hero` rhythm.
 * Supports `dark` (deep forest) and `ivory` (editorial light) tones plus optional aside/badges.
 */
export function PublicPageHero({
  tone = 'dark',
  breadcrumb,
  kicker,
  title,
  lead,
  badges,
  aside,
  maxWidth = '6xl',
}: {
  tone?: 'dark' | 'ivory';
  breadcrumb: string;
  kicker?: string;
  title: string;
  lead?: string;
  badges?: React.ReactNode;
  aside?: React.ReactNode;
  maxWidth?: '5xl' | '6xl' | '7xl';
}) {
  const { navigatePublic } = useApp();
  const isDark = tone === 'dark';
  const widthCls =
    maxWidth === '5xl' ? 'max-w-5xl' : maxWidth === '7xl' ? 'max-w-7xl' : 'max-w-6xl';

  return (
    <section
      className={
        isDark
          ? 'relative overflow-hidden bg-forest-deep text-paper border-b border-amber/20'
          : 'relative overflow-hidden bg-paper/70 text-forest-ink border-b border-forest/12'
      }
    >
      {isDark && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-35"
          style={{
            background:
              'radial-gradient(circle at 85% 20%, rgba(217, 164, 65, 0.22), transparent 48%), radial-gradient(circle at 10% 90%, rgba(44, 110, 73, 0.45), transparent 52%)',
          }}
        />
      )}
      <div
        className={`relative z-10 ${widthCls} mx-auto px-4 sm:px-6 lg:px-8 ${
          isDark ? 'pt-24 sm:pt-28 pb-12 sm:pb-16' : 'py-12 sm:py-16'
        }`}
      >
        <nav
          aria-label="Breadcrumb"
          className={`text-xs font-medium mb-4 flex items-center gap-2 ${
            isDark ? 'text-paper/65' : 'text-forest-ink/60'
          }`}
        >
          <button
            type="button"
            onClick={() => navigatePublic('/')}
            className={`hover:underline cursor-pointer ${isDark ? 'text-paper/80' : 'text-forest'}`}
          >
            Home
          </button>
          <span aria-hidden="true">/</span>
          <span className={isDark ? 'text-amber' : 'text-forest-ink font-semibold'}>{breadcrumb}</span>
        </nav>

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-3xl space-y-3">
            {badges && <div className="flex flex-wrap items-center gap-2">{badges}</div>}
            {kicker && (
              <p className={`mc-kicker ${isDark ? 'mc-kicker-dark' : ''}`}>
                {kicker}
              </p>
            )}
            <h1
              className={`mc-display-xl ${
                isDark ? 'text-paper' : 'text-forest-ink'
              }`}
            >
              {title}
            </h1>
            {lead && (
              <p
                className={`text-base sm:text-lg leading-relaxed max-w-2xl ${
                  isDark ? 'text-paper/80' : 'text-forest-ink/75'
                }`}
              >
                {lead}
              </p>
            )}
          </div>
          {aside && <div className="shrink-0 self-start lg:self-end">{aside}</div>}
        </div>
      </div>
    </section>
  );
}


/**
 * Standardised Empty, Loading, Error, 403 Access Denied, and 404 Not Found
 * state primitives shared across all 5 MyCircle environments.
 */
export function EmptyState({
  title,
  description,
  action,
  icon: Icon = Compass,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
  icon?: React.ComponentType<{ className?: string }>;
}) {
  return (
    <div className="mc-card rounded-xl p-8 text-center flex flex-col items-center justify-center gap-3">
      <div className="w-11 h-11 rounded-full bg-forest-tint text-forest flex items-center justify-center">
        <Icon className="w-5 h-5" />
      </div>
      <h3 className="text-lg font-semibold text-forest-ink">{title}</h3>
      <p className="text-sm text-forest-ink/70 max-w-md">{description}</p>
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

export function LoadingState({ label = 'Loading…' }: { label?: string }) {
  return (
    <div
      className="mc-card rounded-xl p-8 flex flex-col items-center justify-center gap-3 text-forest-ink/70"
      role="status"
      aria-live="polite"
    >
      <div className="w-6 h-6 rounded-full border-2 border-forest/20 border-t-forest animate-spin motion-reduce:animate-none" />
      <span className="text-sm font-medium">{label}</span>
    </div>
  );
}

export function ErrorState({
  title = 'Something went wrong',
  description,
  onRetry,
}: {
  title?: string;
  description: string;
  onRetry?: () => void;
}) {
  return (
    <div className="mc-card rounded-xl p-6 border-red-700/25 bg-status-danger-bg/40 flex flex-col gap-3" role="alert">
      <div className="flex items-center gap-2 text-status-danger-ink font-semibold text-sm">
        <AlertTriangle className="w-4 h-4 shrink-0" />
        <span>{title}</span>
      </div>
      <p className="text-sm text-forest-ink/80">{description}</p>
      {onRetry && (
        <div>
          <button
            type="button"
            onClick={onRetry}
            className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-forest text-paper hover:bg-forest-deep transition-colors"
          >
            Try Again
          </button>
        </div>
      )}
    </div>
  );
}

export function AccessDeniedState({
  message = 'You do not have permission to access this area.',
  onReturn,
  returnLabel = 'Return Safely',
}: {
  message?: string;
  onReturn?: () => void;
  returnLabel?: string;
}) {
  return (
    <div className="mc-card rounded-xl p-6 max-w-xl mx-auto border-amber/50 flex flex-col gap-3" role="alert">
      <StatusBadge tone="danger">403 Forbidden</StatusBadge>
      <h2 className="text-xl font-semibold text-forest-ink">Access Restricted</h2>
      <p className="text-sm text-forest-ink/75">{message}</p>
      {onReturn && (
        <div>
          <button
            type="button"
            onClick={onReturn}
            className="px-4 py-2 rounded-lg text-xs font-semibold bg-forest text-paper hover:bg-forest-deep transition-colors"
          >
            {returnLabel}
          </button>
        </div>
      )}
    </div>
  );
}

export function NotFoundState({
  title = 'Page Not Found',
  message = 'The requested resource could not be found.',
  onReturn,
  returnLabel = 'Return',
}: {
  title?: string;
  message?: string;
  onReturn?: () => void;
  returnLabel?: string;
}) {
  return (
    <div className="mc-card rounded-xl p-6 max-w-xl mx-auto flex flex-col gap-3">
      <StatusBadge tone="neutral">404 Not Found</StatusBadge>
      <h2 className="text-xl font-semibold text-forest-ink">{title}</h2>
      <p className="text-sm text-forest-ink/75">{message}</p>
      {onReturn && (
        <div>
          <button
            type="button"
            onClick={onReturn}
            className="px-4 py-2 rounded-lg text-xs font-semibold bg-forest text-paper hover:bg-forest-deep transition-colors"
          >
            {returnLabel}
          </button>
        </div>
      )}
    </div>
  );
}
