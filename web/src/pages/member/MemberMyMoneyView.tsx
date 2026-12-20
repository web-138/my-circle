import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  Archive,
  ArrowRight,
  Award,
  Calendar,
  CheckCircle2,
  Circle,
  Clock,
  Globe,
  KeyRound,
  Landmark,
  Loader2,
  Lock,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trash2,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  AnimatedProgressBar,
  CascadeItem,
  PageMotionShell,
  SpotlightTiltCard,
  StaggerCascade,
  TactileCard,
} from '../../components/ui/MotionPrimitives';
import { formatKES, MetricStrip, ModalDialog, StatusBadge } from '../../components/ui/Primitives';
import { CeremonialBackdropSVG, CircleCardBannerArt } from '../../components/ui/EditorialArt';


export function MemberMyMoneyView() {
  const { state, activePersona, submitContribution, isWriteBlocked, openCircleWorkspace } = useApp();
  const [declareOpen, setDeclareOpen] = useState(false);
  const [circleId, setCircleId] = useState('kbc');
  const [amount, setAmount] = useState('25000');
  const [type, setType] = useState<'Contribution' | 'Loan Repayment' | 'Welfare Levy'>('Contribution');
  const [channel, setChannel] = useState<'M-Pesa Paybill (External)' | 'Bank EFT (External)' | 'Sacco Standing Order'>('M-Pesa Paybill (External)');
  const [refCode, setRefCode] = useState('');
  const [note, setNote] = useState('');

  const myEntries = state.ledger.filter((l) => l.memberName === activePersona.name);
  const myLoans = state.loans.filter((l) => l.borrowerName === activePersona.name);

  const pendingSum = myEntries
    .filter((l) => l.status === 'Member-Submitted Pending')
    .reduce((s, l) => s + l.amountKES, 0);
  const reconciledSum = myEntries
    .filter((l) => l.status === 'Sample Reconciled')
    .reduce((s, l) => s + l.amountKES, 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(amount);
    if (!num || !refCode.trim()) return;
    submitContribution({
      circleId,
      amountKES: num,
      type,
      channel,
      referenceCode: refCode.trim(),
      note,
    });
    setRefCode('');
    setNote('');
    setDeclareOpen(false);
  };

  return (
    <PageMotionShell motionKey="my-money" combo="rise" className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-forest-ink">My Money (Personal Overview)</h1>
          <p className="text-sm text-forest-ink/70 mt-1">
            Member-owned, read-only aggregation of your payment declarations and obligations across Circles. Circle treasury and officer approvals live in each Circle&apos;s Money workspace.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => openCircleWorkspace(state.activeCircleId, 'money')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-paper border border-forest/15 text-forest text-sm font-semibold hover:border-forest/35 cursor-pointer"
          >
            Open Circle Money
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            disabled={isWriteBlocked}
            onClick={() => setDeclareOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-forest text-paper text-sm font-semibold hover:bg-forest-mid disabled:opacity-50 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Submit Payment Declaration
          </button>
        </div>
      </div>

      {/* Explicit Non-Custodial Guardrail Notice */}
      <div className="rounded-2xl bg-amber-tint/70 border border-amber/40 px-4 py-3 text-xs sm:text-sm text-amber-ink flex items-start gap-2.5">
        <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
        <p>
          <strong>Non-Custodial Transparency:</strong> Member-submitted entries stay marked{' '}
          <strong>Member-Submitted Pending</strong> until your Circle Treasurer cross-checks the external bank or Paybill statement.
        </p>
      </div>

      <MetricStrip
        items={[
          { label: 'Sample Reconciled', value: formatKES(reconciledSum), accent: 'approved', hint: 'Verified by Treasurer' },
          { label: 'Member-Submitted Pending', value: formatKES(pendingSum), accent: 'warn', hint: 'Awaiting statement match' },
          { label: 'Active Loan Balance', value: formatKES(myLoans.reduce((s, l) => s + l.balanceKES, 0)), hint: 'Across active circles' },
          { label: 'Next Installment', value: myLoans[0] ? formatKES(myLoans[0].monthlyInstallmentKES) : 'KES 0', hint: myLoans[0]?.dueDate ?? 'No active dues' },
        ]}
      />

      {/* Responsive Declarations Ledger */}
      <section className="mc-card rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-forest/10 bg-ivory/70 flex items-center justify-between">
          <h2 className="font-serif text-xl font-semibold text-forest-ink">My External Payment Declarations</h2>
          <span className="text-xs font-semibold text-forest-ink/60 tabular-nums">{myEntries.length} records</span>
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-forest/10 bg-ivory/40 text-xs text-forest-ink/65">
                <th className="py-3 px-4 font-bold">Date</th>
                <th className="py-3 px-4 font-bold">Circle & Type</th>
                <th className="py-3 px-4 font-bold">External Ref</th>
                <th className="py-3 px-4 font-bold text-right">Amount</th>
                <th className="py-3 px-4 font-bold">Reconciliation Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-forest/10">
              {myEntries.map((entry) => (
                <tr key={entry.id} className="hover:bg-ivory/60">
                  <td className="py-3 px-4 tabular-nums text-xs">{entry.date}</td>
                  <td className="py-3 px-4">
                    <p className="font-semibold text-forest-ink">
                      {state.circles.find((c) => c.id === entry.circleId)?.name}
                    </p>
                    <p className="text-xs text-forest-ink/65">{entry.type} · {entry.channel}</p>
                  </td>
                  <td className="py-3 px-4 font-mono text-xs">{entry.referenceCode}</td>
                  <td className="py-3 px-4 text-right font-bold tabular-nums text-forest">{formatKES(entry.amountKES)}</td>
                  <td className="py-3 px-4">
                    <StatusBadge tone={entry.status === 'Sample Reconciled' ? 'approved' : 'warn'}>
                      {entry.status}
                    </StatusBadge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Stacked Ledger Cards */}
        <div className="md:hidden divide-y divide-forest/10">
          {myEntries.map((entry) => (
            <div key={entry.id} className="p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-mono font-bold text-forest-ink/75">{entry.referenceCode}</span>
                <StatusBadge tone={entry.status === 'Sample Reconciled' ? 'approved' : 'warn'}>
                  {entry.status}
                </StatusBadge>
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <p className="text-sm font-semibold">{state.circles.find((c) => c.id === entry.circleId)?.name}</p>
                <p className="text-base font-bold tabular-nums text-forest">{formatKES(entry.amountKES)}</p>
              </div>
              <p className="text-xs text-forest-ink/65">{entry.date} · {entry.type} · {entry.channel}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Personal Loans */}
      <section className="space-y-3">
        <h2 className="font-serif text-xl font-semibold text-forest-ink">Personal Circle Loans</h2>
        {myLoans.length === 0 ? (
          <div className="mc-card rounded-2xl p-6 text-sm text-forest-ink/70">No active personal loans for {activePersona.shortName}.</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {myLoans.map((loan) => {
              const pct = Math.round(((loan.principalKES - loan.balanceKES) / loan.principalKES) * 100);
              return (
                <div key={loan.id} className="mc-card rounded-2xl p-5 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-xs font-bold text-amber-ink">
                        {state.circles.find((c) => c.id === loan.circleId)?.name}
                      </span>
                      <h3 className="font-serif text-lg font-semibold text-forest-ink">{loan.purpose}</h3>
                    </div>
                    <StatusBadge tone={loan.status === 'Active' ? 'info' : 'warn'}>{loan.status}</StatusBadge>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="p-2.5 rounded-xl bg-ivory">
                      <span className="text-forest-ink/60 block">Remaining Balance</span>
                      <span className="font-bold text-sm tabular-nums text-forest">{formatKES(loan.balanceKES)}</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-ivory">
                      <span className="text-forest-ink/60 block">Monthly Installment</span>
                      <span className="font-bold text-sm tabular-nums">{formatKES(loan.monthlyInstallmentKES)}</span>
                    </div>
                  </div>
                  <AnimatedProgressBar percent={pct} tone="forest" heightClass="h-2" />
                  <p className="text-xs text-forest-ink/65">
                    Guarantors: <strong>{loan.guarantors.join(', ')}</strong> · Next Due: {loan.dueDate}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Declare External Payment Modal */}
      <ModalDialog
        open={declareOpen}
        onClose={() => setDeclareOpen(false)}
        title="Submit External Payment Declaration"
        subtitle="Creates a Member-Submitted Pending entry for your Treasurer to reconcile."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase text-forest-ink/70 mb-1">Circle</label>
              <select
                value={circleId}
                onChange={(e) => setCircleId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-ivory border border-forest/20 text-sm"
              >
                {state.circles.filter((c) => c.status === 'Active').map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-forest-ink/70 mb-1">Payment Type</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as typeof type)}
                className="w-full px-3 py-2.5 rounded-xl bg-ivory border border-forest/20 text-sm"
              >
                <option value="Contribution">Contribution</option>
                <option value="Loan Repayment">Loan Repayment</option>
                <option value="Welfare Levy">Welfare Levy</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase text-forest-ink/70 mb-1">Amount (KES) *</label>
              <input
                required
                type="number"
                min={100}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-ivory border border-forest/20 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-forest-ink/70 mb-1">External Channel</label>
              <select
                value={channel}
                onChange={(e) => setChannel(e.target.value as typeof channel)}
                className="w-full px-3 py-2.5 rounded-xl bg-ivory border border-forest/20 text-sm"
              >
                <option>M-Pesa Paybill (External)</option>
                <option>Bank EFT (External)</option>
                <option>Sacco Standing Order</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-forest-ink/70 mb-1">External Reference Code *</label>
            <input
              required
              value={refCode}
              onChange={(e) => setRefCode(e.target.value)}
              placeholder="e.g. UF16M88XKP or EFT-99210"
              className="w-full px-3 py-2.5 rounded-xl bg-ivory border border-forest/20 text-sm font-mono uppercase"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-forest-ink/70 mb-1">Note for Treasurer</label>
            <input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. July 2026 monthly contribution"
              className="w-full px-3 py-2.5 rounded-xl bg-ivory border border-forest/20 text-sm"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setDeclareOpen(false)} className="px-4 py-2 rounded-xl border border-forest/20 text-sm font-semibold cursor-pointer">
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-forest text-paper text-sm font-semibold cursor-pointer">
              Submit as Pending
            </button>
          </div>
        </form>
      </ModalDialog>
    </PageMotionShell>
  );
}

