import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Coins,
  Plus,
  RefreshCw,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PageMotionShell } from '../../components/ui/MotionPrimitives';
import { formatKES, StatusBadge } from '../../components/ui/Primitives';

interface MgrObligationRow {
  memberId: string;
  memberName: string;
  position: number;
  requiredKES: number;
  paidKES: number;
  status: 'paid' | 'partially_paid' | 'unpaid';
}

const INITIAL_OBLIGATIONS: MgrObligationRow[] = [
  { memberId: 'm1', memberName: 'Amina Ochieng', position: 1, requiredKES: 1000, paidKES: 1000, status: 'paid' },
  { memberId: 'm2', memberName: 'Brian Kamau', position: 2, requiredKES: 1000, paidKES: 1000, status: 'paid' },
  { memberId: 'm3', memberName: 'Grace Mwangi', position: 3, requiredKES: 1000, paidKES: 1000, status: 'paid' },
  { memberId: 'm4', memberName: 'David Njoroge', position: 4, requiredKES: 1000, paidKES: 1000, status: 'paid' },
  { memberId: 'm5', memberName: 'Sarah Wanjiku', position: 5, requiredKES: 1000, paidKES: 1000, status: 'paid' },
  { memberId: 'm6', memberName: 'Peter Otieno', position: 6, requiredKES: 1000, paidKES: 1000, status: 'paid' },
  { memberId: 'm7', memberName: 'Faith Mutua', position: 7, requiredKES: 1000, paidKES: 1000, status: 'paid' },
  { memberId: 'm8', memberName: 'Joseph Kipchoge', position: 8, requiredKES: 1000, paidKES: 1000, status: 'paid' },
  { memberId: 'm9', memberName: 'Mercy Akinyi', position: 9, requiredKES: 1000, paidKES: 600, status: 'partially_paid' },
  { memberId: 'm10', memberName: 'Samuel Karanja', position: 10, requiredKES: 1000, paidKES: 0, status: 'unpaid' },
];

export function MgrWorkspaceView() {
  const { pushToast, isWriteBlocked } = useApp();

  const [obligations, setObligations] = useState<MgrObligationRow[]>(INITIAL_OBLIGATIONS);
  const [payoutStatus, setPayoutStatus] = useState<'none' | 'awaiting_approval' | 'approved'>('none');
  const [payoutInitiator, setPayoutInitiator] = useState<string | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');

  const targetKES = useMemo(
    () => obligations.reduce((sum, o) => sum + o.requiredKES, 0),
    [obligations],
  );
  const collectedKES = useMemo(
    () => obligations.reduce((sum, o) => sum + o.paidKES, 0),
    [obligations],
  );
  const thresholdPct = 90;
  const thresholdKES = Math.ceil((targetKES * thresholdPct) / 100);
  const eligible = collectedKES >= thresholdKES;
  const progressPct = Math.min(100, Math.round((collectedKES / targetKES) * 100));

  const recordContribution = (memberId: string, amountKES: number) => {
    setObligations((prev) =>
      prev.map((o) => {
        if (o.memberId !== memberId) return o;
        const nextPaid = Math.min(o.requiredKES, o.paidKES + amountKES);
        const status: MgrObligationRow['status'] =
          nextPaid >= o.requiredKES ? 'paid' : nextPaid > 0 ? 'partially_paid' : 'unpaid';
        return { ...o, paidKES: nextPaid, status };
      }),
    );
    pushToast(
      'Contribution Allocated',
      `Confirmed ${formatKES(amountKES)} recorded in double-entry ledger.`,
      'success',
    );
  };

  const handleRequestPayout = () => {
    if (!eligible) {
      pushToast(
        'Threshold Not Met',
        `Actual confirmed collection (${formatKES(collectedKES)}) is below the 90% threshold (${formatKES(thresholdKES)}).`,
        'warning',
      );
      return;
    }
    setPayoutStatus('awaiting_approval');
    setPayoutInitiator('Treasurer (Current Officer)');
    pushToast(
      'Payout Request Submitted',
      `Gross payout basis: ${formatKES(collectedKES)} (Actual Funds Collected). Awaiting independent approver.`,
      'info',
    );
  };

  const handleApprovePayout = () => {
    setPayoutStatus('approved');
    pushToast(
      'Payout Approved (Dual Control)',
      `Independent approver verified ${formatKES(collectedKES)} for Cycle 1 recipient Amina Ochieng.`,
      'success',
    );
  };

  return (
    <PageMotionShell motionKey="mgr-workspace" combo="rise" className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-forest inline-flex items-center gap-1.5">
            <RefreshCw className="w-3.5 h-3.5 text-amber" />
            MYCIRCLE-MGR-PRD-001 · Actual Funds Collected
          </span>
          <h1 className="font-serif text-3xl font-semibold text-forest-ink mt-1">
            Merry-Go-Round &amp; Rotation Engine
          </h1>
          <p className="text-sm text-forest-ink/70 mt-1">
            10-member, 10-cycle rotating savings with 90% payout threshold, integer KES ledger, and dual-control payout approval.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreateForm((v) => !v)}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-forest text-paper text-xs font-bold hover:bg-forest-deep cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4 text-amber" />
          Create Merry-Go-Round
        </button>
      </div>

      {/* Create Group Quick Drawer */}
      {showCreateForm && (
        <div className="mc-card rounded-2xl p-5 space-y-3 border border-forest/20">
          <h2 className="font-serif text-lg font-semibold text-forest-ink">
            Create New Merry-Go-Round Group
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <input
              type="text"
              value={newGroupName}
              onChange={(e) => setNewGroupName(e.target.value)}
              placeholder="Group name (e.g. Kilimani 10-Member MGR)"
              className="px-3 py-2 rounded-xl bg-ivory border border-forest/15 sm:col-span-2"
            />
            <button
              type="button"
              onClick={() => {
                if (!newGroupName.trim()) return;
                pushToast(
                  'Merry-Go-Round Draft Created',
                  `${newGroupName.trim()} initialized (10 members · KES 1,000/cycle · 90% threshold).`,
                  'success',
                );
                setNewGroupName('');
                setShowCreateForm(false);
              }}
              className="px-4 py-2 rounded-xl bg-forest text-paper font-bold cursor-pointer"
            >
              Initialize Draft Group
            </button>
          </div>
        </div>
      )}

      {/* Cycle 1 Summary & 90% Actual Funds Collected Eligibility */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="mc-card rounded-2xl p-5 space-y-2">
          <span className="text-xs font-semibold text-forest-ink/60">Current Cycle &amp; Recipient</span>
          <p className="font-serif text-2xl font-semibold text-forest-ink">Cycle 1 of 10</p>
          <p className="text-xs text-forest font-semibold inline-flex items-center gap-1">
            <Users className="w-3.5 h-3.5" />
            Scheduled Recipient: Amina Ochieng (#1)
          </p>
        </div>

        <div className="mc-card rounded-2xl p-5 space-y-2">
          <span className="text-xs font-semibold text-forest-ink/60">
            Actual Confirmed Collection
          </span>
          <p className="font-serif text-2xl font-semibold text-forest-ink tabular-nums">
            {formatKES(collectedKES)}{' '}
            <span className="text-xs font-sans font-normal text-forest-ink/60">
              / {formatKES(targetKES)}
            </span>
          </p>
          <div className="w-full h-2 rounded-full bg-ivory overflow-hidden border border-forest/10">
            <div
              className={`h-full transition-all ${eligible ? 'bg-forest' : 'bg-amber'}`}
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        <div className="mc-card rounded-2xl p-5 space-y-2">
          <span className="text-xs font-semibold text-forest-ink/60">
            90% Payout Threshold ({formatKES(thresholdKES)})
          </span>
          <div className="pt-0.5">
            {eligible ? (
              <StatusBadge tone="approved">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Eligible · Gross Basis {formatKES(collectedKES)}
              </StatusBadge>
            ) : (
              <StatusBadge tone="warn">
                <AlertTriangle className="w-3.5 h-3.5" />
                Below 90% · Need {formatKES(thresholdKES - collectedKES)} more
              </StatusBadge>
            )}
          </div>
          <p className="text-[11px] text-forest-ink/65">
            Rule MGR-FIN-001: Payout reflects actual confirmed funds only, never expected funds.
          </p>
        </div>
      </div>

      {/* Dual-Control Payout Panel */}
      <div className="mc-card rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-serif text-lg font-semibold text-forest-ink inline-flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-forest" />
            Cycle 1 Payout Governance (Dual Control)
          </h2>
          <p className="text-xs text-forest-ink/70">
            {payoutStatus === 'none'
              ? 'Once confirmed collections reach KES 9,000 (90%), an officer may initiate a payout request for independent approval.'
              : payoutStatus === 'awaiting_approval'
                ? `Initiated by ${payoutInitiator}. A separate independent approver must verify recipient & amount (${formatKES(collectedKES)}).`
                : `Approved by independent approver for ${formatKES(collectedKES)} (Actual Funds Collected). Ready for provider settlement.`}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {payoutStatus === 'none' && (
            <button
              type="button"
              disabled={!eligible || isWriteBlocked}
              onClick={handleRequestPayout}
              className="px-4 py-2 rounded-xl bg-forest text-paper text-xs font-bold hover:bg-forest-deep disabled:opacity-45 cursor-pointer"
            >
              Request Payout ({formatKES(collectedKES)})
            </button>
          )}
          {payoutStatus === 'awaiting_approval' && (
            <button
              type="button"
              disabled={isWriteBlocked}
              onClick={handleApprovePayout}
              className="px-4 py-2 rounded-xl bg-amber text-forest-ink text-xs font-bold hover:bg-amber/90 cursor-pointer"
            >
              Independent Approve
            </button>
          )}
          {payoutStatus === 'approved' && (
            <StatusBadge tone="approved">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Approved · Idempotent Payout Reserved
            </StatusBadge>
          )}
        </div>
      </div>

      {/* Member Obligations & Paid/Partial/Unpaid Tracker */}
      <div className="mc-card rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-forest/10 flex items-center justify-between">
          <h2 className="font-serif text-lg font-semibold text-forest-ink">
            Cycle 1 Member Obligations (10 of 100 Rotation Obligations)
          </h2>
          <span className="text-xs text-forest-ink/60">
            Early recipients remain obligated for Cycles 2–10
          </span>
        </div>

        <div className="divide-y divide-forest/10">
          {obligations.map((ob) => {
            const outstanding = ob.requiredKES - ob.paidKES;
            return (
              <div
                key={ob.memberId}
                className="px-5 py-3 flex flex-wrap items-center justify-between gap-3 text-xs"
              >
                <div className="flex items-center gap-3 min-w-[200px]">
                  <span className="w-6 h-6 rounded-full bg-ivory border border-forest/15 font-mono font-bold text-[11px] flex items-center justify-center">
                    #{ob.position}
                  </span>
                  <div>
                    <p className="font-semibold text-forest-ink">{ob.memberName}</p>
                    <p className="text-[11px] text-forest-ink/60">
                      Paid {formatKES(ob.paidKES)} / {formatKES(ob.requiredKES)}
                      {outstanding > 0 ? ` · Outstanding ${formatKES(outstanding)}` : ''}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <StatusBadge
                    tone={
                      ob.status === 'paid'
                        ? 'approved'
                        : ob.status === 'partially_paid'
                          ? 'amber'
                          : 'neutral'
                    }
                  >
                    {ob.status === 'paid' ? (
                      <CheckCircle2 className="w-3 h-3" />
                    ) : (
                      <Clock className="w-3 h-3" />
                    )}
                    {ob.status.replace('_', ' ')}
                  </StatusBadge>

                  {outstanding > 0 && (
                    <button
                      type="button"
                      disabled={isWriteBlocked}
                      onClick={() => recordContribution(ob.memberId, outstanding)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-ivory border border-forest/20 font-bold text-forest hover:border-forest cursor-pointer"
                    >
                      <Coins className="w-3 h-3" />
                      Pay {formatKES(outstanding)}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </PageMotionShell>
  );
}
