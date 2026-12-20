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


export function CircleMoneyLoansView() {
  const {
    state,
    activePersona,
    reconcileLedgerEntry,
    ingestStatementBatch,
    reviewStatementMatch,
    commitReviewedMatches,
    setPersona,
    isWriteBlocked,
  } = useApp();
  const circle = state.circles.find((c) => c.id === state.activeCircleId) ?? state.circles[0];
  const circleRoles = getEffectiveCircleRoles(state, activePersona.id, circle.id);
  const entries = state.ledger.filter((l) => l.circleId === circle.id);
  const loans = state.loans.filter((l) => l.circleId === circle.id);
  const circleMatchRows = state.statementMatchRows.filter((r) => r.circleId === circle.id);

  const [rawStatement, setRawStatement] = useState(SAMPLE_MPESA_PAYBILL_CSV);
  const [sourceLabel, setSourceLabel] = useState('M-Pesa Paybill CSV (Demo Sample)');
  const [stageFilter, setStageFilter] = useState<'All' | StatementMatchStage | 'Duplicate'>('All');
  const [busyAction, setBusyAction] = useState<string | null>(null);

  const suggestedCount = circleMatchRows.filter((r) => r.stage === 'Suggested' && r.confidence !== 'Duplicate Already Reconciled').length;
  const reviewedRows = circleMatchRows.filter((r) => r.stage === 'Treasurer Reviewed');
  const reconciledMatchCount = circleMatchRows.filter((r) => r.stage === 'Reconciled Demo').length;
  const duplicateBlockedCount = circleMatchRows.filter((r) => r.confidence === 'Duplicate Already Reconciled').length;

  const filteredMatchRows =
    stageFilter === 'All'
      ? circleMatchRows
      : stageFilter === 'Duplicate'
      ? circleMatchRows.filter((r) => r.confidence === 'Duplicate Already Reconciled')
      : circleMatchRows.filter((r) => r.stage === stageFilter);

  const canReconcile = hasCircleCapability(circleRoles, 'circle:reconcile', circle);

  const handleIngestStatement = async () => {
    if (!rawStatement.trim()) return;
    setBusyAction('ingest');
    await ingestStatementBatch({
      circleId: circle.id,
      rawInput: rawStatement,
      sourceLabel,
    });
    setBusyAction(null);
  };

  const handleReviewRow = async (rowId: string, approve: boolean) => {
    setBusyAction(rowId);
    await reviewStatementMatch({
      rowId,
      approveForReconciliation: approve,
      treasurerNote: approve
        ? `Verified external statement line against ${circle.name} declaration.`
        : 'Returned to Stage 1 suggestions for additional statement check.',
    });
    setBusyAction(null);
  };

  const handleCommitReviewed = async () => {
    if (reviewedRows.length === 0) return;
    setBusyAction('commit');
    await commitReviewedMatches({
      circleId: circle.id,
      rowIds: reviewedRows.map((r) => r.id),
    });
    setBusyAction(null);
  };

  return (
    <PageMotionShell motionKey={`circle-money-${circle.id}`} combo="rise" className="space-y-6">
      <CircleSectionHeader sectionTitle="Money, Ledger & Loans" />
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-forest-ink">Circle Money &amp; Loans</h1>
          <p className="text-sm text-forest-ink/70 mt-1">
            {circle.name} · Non-custodial ledger separating Pending Declarations, Treasurer Review, and Reconciled Demonstration Records.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge tone={canReconcile ? 'approved' : 'neutral'}>
            {canReconcile ? 'Treasurer Reconciliation Enabled' : 'Member Read View'}
          </StatusBadge>
          <IntegrityBadge classification="Demonstrated Concept" label="Client Parse · 0 Cloud Calls" />
        </div>
      </div>

      <DemoBoundaryNotice scope="financial" />

      {/* Three-Stage M-Pesa & Bank CSV Statement Matcher (Safeguard 3) */}
      <section className="mc-card rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="text-[11px] font-bold uppercase tracking-wider text-forest flex items-center gap-1.5">
              <FileSpreadsheet className="w-3.5 h-3.5 text-amber-ink" />
              Three-Stage M-Pesa Paybill &amp; Bank CSV Statement Matcher
            </div>
            <h2 className="font-serif text-xl sm:text-2xl font-semibold text-forest-ink">
              Client-Side Statement Parsing &amp; Treasurer Reconciliation Queue
            </h2>
            <p className="text-xs text-forest-ink/75 max-w-3xl leading-relaxed">
              Paste Kenyan M-Pesa confirmation SMS lines or standard Paybill / Bank CSV rows locally in the browser.{' '}
              <strong>Automated parsing produces read-only suggestions only</strong> and never independently establishes that funds were received.
            </p>
          </div>
          {!canReconcile && (
            <button
              type="button"
              onClick={() => setPersona('amina')}
              className="px-3.5 py-2 rounded-xl bg-amber text-forest-ink text-xs font-bold shrink-0 self-start cursor-pointer"
            >
              Switch to Treasurer (Amina O.) →
            </button>
          )}
        </div>

        {/* 3-Stage Financial Reconciliation Integrity Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="rounded-xl p-3.5 bg-ivory border border-forest/15">
            <div className="flex items-center justify-between">
              <span className="font-bold text-forest-ink">1. Suggested Matches</span>
              <span className="font-mono font-bold tabular-nums text-amber-ink">{suggestedCount}</span>
            </div>
            <p className="text-[11px] text-forest-ink/65 mt-1">
              Client-side regex/CSV parse. Non-binding suggestions; ledger remains untouched.
            </p>
          </div>
          <div className="rounded-xl p-3.5 bg-ivory border border-forest/15">
            <div className="flex items-center justify-between">
              <span className="font-bold text-forest-ink">2. Treasurer Reviewed</span>
              <span className="font-mono font-bold tabular-nums text-forest">{reviewedRows.length}</span>
            </div>
            <p className="text-[11px] text-forest-ink/65 mt-1">
              Human officer verified external bank/Paybill proof and staged for commit.
            </p>
          </div>
          <div className="rounded-xl p-3.5 bg-ivory border border-forest/15">
            <div className="flex items-center justify-between">
              <span className="font-bold text-forest-ink">3. Reconciled Demo</span>
              <span className="font-mono font-bold tabular-nums text-status-approved-ink">{reconciledMatchCount}</span>
            </div>
            <p className="text-[11px] text-forest-ink/65 mt-1">
              Committed with preserved original declaration &amp; duplicate-receipt lock ({duplicateBlockedCount} blocked).
            </p>
          </div>
        </div>

        {/* Statement Input & Sample Loader */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="text-xs font-bold uppercase tracking-wider text-forest-ink/70">
              Paste M-Pesa Confirmation SMS or Kenyan Bank / Paybill CSV
            </label>
            <div className="flex flex-wrap gap-1.5 text-[11px]">
              <button
                type="button"
                onClick={() => {
                  setRawStatement(SAMPLE_MPESA_PAYBILL_CSV);
                  setSourceLabel('M-Pesa Paybill CSV (Demo Sample)');
                }}
                className="px-2.5 py-1 rounded-lg bg-ivory border border-forest/15 font-semibold text-forest hover:border-forest cursor-pointer"
              >
                Load M-Pesa Paybill CSV
              </button>
              <button
                type="button"
                onClick={() => {
                  setRawStatement(SAMPLE_BANK_EFT_CSV);
                  setSourceLabel('Kenyan Bank EFT CSV (Demo Sample)');
                }}
                className="px-2.5 py-1 rounded-lg bg-ivory border border-forest/15 font-semibold text-forest hover:border-forest cursor-pointer"
              >
                Load Bank EFT CSV
              </button>
              <button
                type="button"
                onClick={() => {
                  setRawStatement(SAMPLE_MPESA_SMS_PASTE);
                  setSourceLabel('Safaricom M-Pesa SMS Paste (Demo Sample)');
                }}
                className="px-2.5 py-1 rounded-lg bg-ivory border border-forest/15 font-semibold text-forest hover:border-forest cursor-pointer"
              >
                Load M-Pesa SMS Lines
              </button>
            </div>
          </div>

          <textarea
            rows={4}
            value={rawStatement}
            onChange={(e) => setRawStatement(e.target.value)}
            placeholder="Date,RefCode,Sender,AmountKES,Channel or paste raw M-Pesa SMS lines..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-forest/20 font-mono text-xs text-forest-ink leading-relaxed"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-[11px] text-forest-ink/60">
              Source Tag: <strong className="text-forest-ink">{sourceLabel}</strong> · Runs 100% in browser memory (Spark free-tier safe).
            </span>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={isWriteBlocked || busyAction !== null || !rawStatement.trim()}
                onClick={handleIngestStatement}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-forest text-paper text-xs font-bold hover:bg-forest-mid disabled:opacity-50 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                {busyAction === 'ingest' ? 'Parsing...' : 'Parse Suggested Matches (Stage 1)'}
              </button>
              <button
                type="button"
                disabled={isWriteBlocked || busyAction !== null || reviewedRows.length === 0}
                onClick={handleCommitReviewed}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber text-forest-ink text-xs font-bold hover:bg-amber/90 disabled:opacity-45 cursor-pointer"
              >
                <ClipboardCheck className="w-3.5 h-3.5" />
                Commit Stage 2 Reviewed ({reviewedRows.length})
              </button>
            </div>
          </div>
        </div>

        {/* Reconciliation Queue Table */}
        <div className="space-y-3 pt-2 border-t border-forest/10">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-forest-ink/70">
              Statement Evidence &amp; Match Queue ({circleMatchRows.length} rows)
            </h3>
            <div className="flex flex-wrap gap-1.5 text-[11px]">
              {(
                [
                  { id: 'All', label: 'All' },
                  { id: 'Suggested', label: 'Suggested' },
                  { id: 'Treasurer Reviewed', label: 'Treasurer Reviewed' },
                  { id: 'Reconciled Demo', label: 'Reconciled Demo' },
                  { id: 'Duplicate', label: 'Duplicate Blocked' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStageFilter(tab.id)}
                  className={`px-2.5 py-1 rounded-lg font-semibold border cursor-pointer ${
                    stageFilter === tab.id
                      ? 'bg-forest text-paper border-forest'
                      : 'bg-ivory text-forest-ink border-forest/15'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {filteredMatchRows.length === 0 ? (
            <div className="rounded-xl bg-ivory border border-forest/10 p-4 text-xs text-forest-ink/70">
              No statement rows in this stage yet. Click <strong>Parse Suggested Matches (Stage 1)</strong> above as Treasurer (Amina O.) to generate suggested matches.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-forest/15">
              <table className="w-full text-left border-collapse text-xs min-w-[760px]">
                <thead>
                  <tr className="bg-ivory border-b border-forest/15 text-[11px] uppercase tracking-wider text-forest-ink/65">
                    <th className="py-2.5 px-3 font-bold">Statement Evidence</th>
                    <th className="py-2.5 px-3 font-bold text-right">Statement KES</th>
                    <th className="py-2.5 px-3 font-bold">Matched Member Declaration</th>
                    <th className="py-2.5 px-3 font-bold">Confidence</th>
                    <th className="py-2.5 px-3 font-bold">Stage</th>
                    <th className="py-2.5 px-3 font-bold text-right">Treasurer Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-forest/10 bg-paper">
                  {filteredMatchRows.map((row) => {
                    const matchedEntry = row.suggestedLedgerId
                      ? entries.find((e) => e.id === row.suggestedLedgerId)
                      : undefined;
                    const isDuplicate = row.confidence === 'Duplicate Already Reconciled';
                    return (
                      <tr key={row.id} className="hover:bg-ivory/50 align-top">
                        <td className="py-3 px-3 space-y-0.5">
                          <div className="font-mono font-bold text-forest">{row.parsedRefCode}</div>
                          <div className="text-[11px] text-forest-ink/75">{row.senderMask}</div>
                          <div className="text-[10.5px] text-forest-ink/55 tabular-nums">
                            {row.parsedDate} · {row.channel}
                          </div>
                        </td>
                        <td className="py-3 px-3 text-right font-bold tabular-nums text-forest-ink">
                          {formatKES(row.parsedAmountKES)}
                        </td>
                        <td className="py-3 px-3 space-y-0.5">
                          {matchedEntry ? (
                            <>
                              <div className="font-semibold text-forest-ink">
                                {matchedEntry.memberName}{' '}
                                <span className="font-mono text-[11px] text-forest">({matchedEntry.referenceCode})</span>
                              </div>
                              <div className="text-[11px] text-forest-ink/65 tabular-nums">
                                Declared {formatKES(matchedEntry.amountKES)} · {matchedEntry.status}
                              </div>
                            </>
                          ) : row.suggestedMemberName ? (
                            <div className="text-forest-ink/75">
                              {row.suggestedMemberName} · Declared {formatKES(row.suggestedDeclaredKES ?? 0)}
                            </div>
                          ) : (
                            <span className="text-forest-ink/55 italic">
                              {isDuplicate
                                ? 'Reference already reconciled in ledger — duplicate credit prevented.'
                                : 'No matching pending member declaration found.'}
                            </span>
                          )}
                          {row.treasurerNote && (
                            <div className="text-[10.5px] text-forest font-medium pt-0.5">
                              Note: {row.treasurerNote}
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-3">
                          <StatusBadge
                            tone={
                              row.confidence === 'Exact Ref & Amount'
                                ? 'approved'
                                : isDuplicate
                                ? 'danger'
                                : row.confidence === 'Amount Variance'
                                ? 'info'
                                : 'warn'
                            }
                          >
                            {row.confidence}
                          </StatusBadge>
                        </td>
                        <td className="py-3 px-3">
                          <StatusBadge
                            tone={
                              row.stage === 'Reconciled Demo'
                                ? 'approved'
                                : row.stage === 'Treasurer Reviewed'
                                ? 'forest'
                                : isDuplicate
                                ? 'danger'
                                : 'amber'
                            }
                          >
                            {isDuplicate ? 'Duplicate Blocked' : row.stage}
                          </StatusBadge>
                        </td>
                        <td className="py-3 px-3 text-right">
                          {row.stage === 'Suggested' && !isDuplicate && row.suggestedLedgerId ? (
                            <button
                              type="button"
                              disabled={isWriteBlocked || busyAction !== null}
                              onClick={() => handleReviewRow(row.id, true)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-forest text-paper text-[11px] font-bold hover:bg-forest-mid disabled:opacity-50 cursor-pointer"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Confirm Stage 2
                            </button>
                          ) : row.stage === 'Treasurer Reviewed' ? (
                            <button
                              type="button"
                              disabled={isWriteBlocked || busyAction !== null}
                              onClick={() => handleReviewRow(row.id, false)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-forest/25 bg-ivory text-forest-ink text-[11px] font-semibold hover:border-forest disabled:opacity-50 cursor-pointer"
                            >
                              <RotateCcw className="w-3 h-3" />
                              Return to Stage 1
                            </button>
                          ) : isDuplicate ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-status-danger-ink">
                              <Lock className="w-3 h-3" /> Duplicate Locked
                            </span>
                          ) : row.stage === 'Reconciled Demo' ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-status-approved-ink">
                              <ShieldCheck className="w-3.5 h-3.5" /> Committed
                            </span>
                          ) : (
                            <span className="text-[11px] text-forest-ink/50">No pending declaration</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      {/* Circle Contribution & Repayment Ledger */}
      <div className="mc-card rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-forest/10 bg-ivory/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h2 className="font-serif text-xl font-semibold text-forest-ink">Circle Contribution &amp; Repayment Ledger</h2>
          <span className="text-xs text-forest-ink/65">
            Original member declarations remain preserved after Stage 3 reconciliation.
          </span>
        </div>
        <div className="divide-y divide-forest/10">
          {entries.map((entry) => (
            <div key={entry.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-ivory/50">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold text-sm text-forest-ink">{entry.memberName}</span>
                  <StatusBadge tone={entry.status === 'Sample Reconciled' ? 'approved' : 'warn'}>
                    {entry.status}
                  </StatusBadge>
                  {entry.statementEvidence && (
                    <StatusBadge tone="info">Stage 3 Statement Matched</StatusBadge>
                  )}
                </div>
                <p className="text-xs text-forest-ink/65">
                  {entry.date} · {entry.type} · {entry.channel} · Member Declared Ref{' '}
                  <span className="font-mono font-semibold">{entry.referenceCode}</span>
                </p>
                {entry.statementEvidence && (
                  <p className="text-[11px] text-forest bg-forest-tint/45 border border-forest/15 rounded-lg px-2.5 py-1 inline-block">
                    Statement Evidence Preserved: <span className="font-mono font-bold">{entry.statementEvidence.parsedRefCode}</span> ·{' '}
                    Reviewed by {entry.statementEvidence.reviewedBy} ({entry.statementEvidence.reconciledAt.slice(0, 10)})
                  </p>
                )}
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className="font-bold tabular-nums text-forest">{formatKES(entry.amountKES)}</span>
                {entry.status === 'Member-Submitted Pending' && (
                  <button
                    disabled={isWriteBlocked}
                    onClick={() => reconcileLedgerEntry(entry.id)}
                    className="px-3 py-1.5 rounded-lg bg-forest text-paper text-xs font-semibold hover:bg-forest-mid disabled:opacity-50 cursor-pointer"
                  >
                    Mark Reconciled
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <section className="space-y-3">
        <h2 className="font-serif text-xl font-semibold text-forest-ink">Circle Loans Book</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {loans.map((loan) => (
            <div key={loan.id} className="mc-card rounded-2xl p-5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-forest-ink">{loan.borrowerName}</span>
                <StatusBadge tone={loan.status === 'Active' ? 'info' : 'warn'}>{loan.status}</StatusBadge>
              </div>
              <p className="text-sm text-forest-ink/80">{loan.purpose}</p>
              <div className="flex justify-between text-xs pt-2 border-t border-forest/10">
                <span>Balance: <strong className="tabular-nums text-forest">{formatKES(loan.balanceKES)}</strong></span>
                <span>Guarantors: <strong>{loan.guarantors.join(', ')}</strong></span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </PageMotionShell>
  );
}

