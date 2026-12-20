import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Ban,
  CheckCircle2,
  ClipboardCheck,
  Clock3,
  EyeOff,
  FileSpreadsheet,
  FolderKanban,
  HeartHandshake,
  KeyRound,
  Landmark,
  Lock,
  PhoneCall,
  Plus,
  RotateCcw,
  Scale,
  ShieldAlert,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PERSONAS } from '../../data/seedData';
import {
  AnimatedProgressBar,
  PageMotionShell,
  SlidingTabBar,
  SpotlightTiltCard,
  TactileCard,
} from '../../components/ui/MotionPrimitives';
import {
  DemoBoundaryNotice,
  formatKES,
  IntegrityBadge,
  MetricStrip,
  ModalDialog,
  SlideDrawer,
  StatusBadge,
} from '../../components/ui/Primitives';
import { CeremonialBackdropSVG } from '../../components/ui/EditorialArt';
import { CircleInviteRole, GoalProjectItem, StatementMatchStage } from '../../types/mycircle';
import { hasCircleCapability } from '../../utils/permissions';
import {
  canIssuerAssignRole,
  canPersonaIssueAnyInvite,
  getEffectiveCircleRoles,
} from '../../services/governanceGuards';
import {
  SAMPLE_BANK_EFT_CSV,
  SAMPLE_MPESA_PAYBILL_CSV,
  SAMPLE_MPESA_SMS_PASTE,
} from '../../services/repositories/statementParser';

function CircleSectionHeader({
  sectionTitle,
  compact = false,
}: {
  sectionTitle: string;
  compact?: boolean;
}) {
  const { state, activePersona, enterMemberWorkspace, openCircleWorkspace } = useApp();
  const circle = state.circles.find((c) => c.id === state.activeCircleId) ?? state.circles[0];
  const dynamicRoles = getEffectiveCircleRoles(state, activePersona.id, circle.id);
  const myRoles = dynamicRoles;

  return (
    <div className="space-y-3">
      <nav aria-label="Breadcrumb" className="text-xs font-medium text-forest-ink/60 flex items-center gap-2 flex-wrap">
        <button
          type="button"
          onClick={() => enterMemberWorkspace('home')}
          className="text-forest hover:underline cursor-pointer"
        >
          Personal Home
        </button>
        <span aria-hidden="true">/</span>
        <button
          type="button"
          onClick={() => openCircleWorkspace(circle.id, 'overview')}
          className="text-forest hover:underline cursor-pointer"
        >
          {circle.name}
        </button>
        <span aria-hidden="true">/</span>
        <span className="font-semibold text-forest-ink">{sectionTitle}</span>
      </nav>
      {!compact && (
        <div className="mc-card-forest rounded-2xl px-5 py-4 text-paper flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-amber/20 border border-amber/50 text-amber font-serif font-bold text-sm flex items-center justify-center shrink-0">
              {circle.name.split(' ').map((w) => w[0]).join('').slice(0, 3).toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-paper/80">{circle.name}</span>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-amber/25 text-[#E2BA78]">
                  Role: {myRoles.length ? myRoles.join(' · ') : 'No assigned role'}
                </span>
                {circle.status === 'Archived' && <StatusBadge tone="neutral">Archived</StatusBadge>}
              </div>
              <h2 className="font-serif text-lg sm:text-xl font-medium text-paper">
                {circle.name} — {sectionTitle}
              </h2>
            </div>
          </div>
          <StatusBadge tone={circle.status === 'Archived' ? 'neutral' : 'approved'}>{circle.ruleVersion}</StatusBadge>
        </div>
      )}
    </div>
  );
}


export function CircleWelfareView() {
  const { state, activePersona, submitWelfareRequest, advanceWelfareStatus, isWriteBlocked } = useApp();
  const circle = state.circles.find((c) => c.id === state.activeCircleId) ?? state.circles[0];
  const circleRoles = getEffectiveCircleRoles(state, activePersona.id, circle.id);
  const requests = state.welfareRequests.filter((w) => w.circleId === circle.id);
  const canReview = hasCircleCapability(circleRoles, 'circle:welfare:review', circle);

  const [openModal, setOpenModal] = useState(false);
  const [cat, setCat] = useState<'Medical Support' | 'Bereavement' | 'Emergency Relocation' | 'Education Hardship'>('Medical Support');
  const [amount, setAmount] = useState('30000');
  const [summary, setSummary] = useState('');

  return (
    <PageMotionShell motionKey={`circle-welfare-${circle.id}`} combo="scaleSoft" className="space-y-6">
      <CircleSectionHeader sectionTitle="Welfare & Emergency Support" />
      {/* Pinned Kenya Emergency Notice */}
      <div className="rounded-2xl bg-status-danger-bg border border-red-700/25 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-status-danger-ink">
        <div className="flex items-start gap-3">
          <PhoneCall className="w-5 h-5 shrink-0 mt-0.5" />
          <div className="text-xs sm:text-sm">
            <strong className="font-bold block">Immediate Life-Safety Emergency in Kenya?</strong>
            MyCircle Welfare Desks coordinate community support, not emergency dispatch. Call{' '}
            <strong className="tabular-nums">999</strong>, <strong className="tabular-nums">112</strong>, or Kenya Red Cross{' '}
            <strong className="tabular-nums">1199</strong> immediately.
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-forest-ink">Welfare & Emergency Desk</h1>
          <p className="text-sm text-forest-ink/70 mt-1">
            Strictly confidential intake. Requests never appear in public feeds or general member activity streams.
          </p>
        </div>
        <button
          disabled={isWriteBlocked}
          onClick={() => setOpenModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-forest text-paper text-sm font-semibold hover:bg-forest-mid disabled:opacity-50 self-start sm:self-auto cursor-pointer"
        >
          <HeartHandshake className="w-4 h-4" />
          Submit Private Request
        </button>
      </div>

      <div className="space-y-4">
        {requests.map((req) => {
          const visibleDetails = req.isOwnRequest || canReview;
          return (
            <div key={req.id} className="mc-card rounded-2xl p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge tone="amber"><Lock className="w-3 h-3" /> {req.category}</StatusBadge>
                  <StatusBadge tone={req.status === 'Approved for Support' ? 'approved' : 'info'}>{req.status}</StatusBadge>
                </div>
                <span className="text-xs text-forest-ink/60 tabular-nums">{req.submittedAt}</span>
              </div>

              {visibleDetails ? (
                <>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-serif text-lg font-semibold text-forest-ink">{req.requesterName}</h3>
                    <span className="font-bold tabular-nums text-forest">{formatKES(req.requestedKES)}</span>
                  </div>
                  <p className="text-sm text-forest-ink/80">{req.confidentialSummary}</p>
                  {req.officerNote && (
                    <p className="text-xs bg-ivory p-3 rounded-xl border border-forest/10 text-forest-ink/75">
                      <strong>Welfare Officer Note:</strong> {req.officerNote}
                    </p>
                  )}
                  {canReview && req.status !== 'Approved for Support' && (
                    <div className="flex flex-wrap gap-2 pt-2">
                      <button
                        disabled={isWriteBlocked}
                        onClick={() =>
                          advanceWelfareStatus(req.id, 'Approved for Support', `Approved discreetly by ${activePersona.name}.`)
                        }
                        className="px-3.5 py-1.5 rounded-lg bg-forest text-paper text-xs font-semibold cursor-pointer"
                      >
                        Approve Support (Officer)
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <div className="p-3.5 rounded-xl bg-ivory-warm/70 border border-forest/10 text-xs text-forest-ink/70 flex items-center gap-2">
                  <EyeOff className="w-4 h-4 shrink-0" />
                  <span>
                    Privacy-shielded household record. Only the requesting member and vetted Welfare Officers (switch persona to Grace M.) can view case details.
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <ModalDialog
        open={openModal}
        onClose={() => setOpenModal(false)}
        title="Confidential Welfare Intake"
        subtitle="Encrypted from public feeds — routed exclusively to vetted Welfare Officers."
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!summary.trim()) return;
            submitWelfareRequest({
              circleId: circle.id,
              category: cat,
              requestedKES: Number(amount) || 25000,
              summary: summary.trim(),
            });
            setSummary('');
            setOpenModal(false);
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase text-forest-ink/70 mb-1">Category</label>
              <select
                value={cat}
                onChange={(e) => setCat(e.target.value as typeof cat)}
                className="w-full px-3 py-2.5 rounded-xl bg-ivory border border-forest/20 text-sm"
              >
                <option>Medical Support</option>
                <option>Bereavement</option>
                <option>Emergency Relocation</option>
                <option>Education Hardship</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-forest-ink/70 mb-1">Requested Amount (KES)</label>
              <input
                type="number"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-ivory border border-forest/20 text-sm tabular-nums"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-forest-ink/70 mb-1">Private Context *</label>
            <textarea
              required
              rows={4}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Share details privately with your circle's Welfare Officer..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-forest/20 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setOpenModal(false)} className="px-4 py-2 rounded-xl border border-forest/20 text-sm font-semibold cursor-pointer">
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-forest text-paper text-sm font-semibold cursor-pointer">
              Submit Confidentially
            </button>
          </div>
        </form>
      </ModalDialog>
    </PageMotionShell>
  );
}

