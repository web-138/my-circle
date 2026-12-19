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

export function CircleOverviewView() {
  const { state, activePersona, openCircleWorkspace, openGovernanceSuite } = useApp();
  const circle = state.circles.find((c) => c.id === state.activeCircleId) ?? state.circles[0];
  const dynamicRoles = getEffectiveCircleRoles(state, activePersona.id, circle.id);
  const myRoles = dynamicRoles;
  const circleVotes = state.votes.filter((v) => v.circleId === circle.id && v.status === 'Open');
  const circleProjects = state.goalsProjects.filter((g) => g.circleId === circle.id);
  const recentGovernanceActivity = state.governanceAuditLog
    .filter((entry) => entry.circleId === circle.id)
    .slice(0, 5);

  return (
    <PageMotionShell motionKey={`circle-ov-${circle.id}`} combo="deckLift" className="space-y-6">
      <CircleSectionHeader sectionTitle="Overview" compact />
      {/* Circle Identity Hero */}
      <div className="mc-card-forest rounded-3xl p-6 sm:p-8 text-paper relative overflow-hidden">
        <CeremonialBackdropSVG />
        <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge tone="amber">{circle.ruleVersion}</StatusBadge>
              <StatusBadge tone={circle.status === 'Archived' ? 'neutral' : 'approved'}>{circle.status}</StatusBadge>
              <span className="text-xs text-paper/75">Your Roles: <strong className="text-paper">{myRoles.length ? myRoles.join(' · ') : 'No assigned role'}</strong></span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold">{circle.name}</h1>
            <p className="text-sm text-paper/80 max-w-2xl">{circle.description}</p>
          </div>

          <div className="flex flex-wrap gap-2.5 shrink-0">
            <button
              onClick={() => openGovernanceSuite(circle.id, 'overview')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber text-forest-ink font-bold text-sm hover:bg-amber/90 cursor-pointer"
            >
              <Landmark className="w-4 h-4" />
              Open Meetings & Governance
            </button>
          </div>
        </div>
      </div>

      <MetricStrip
        items={[
          { label: 'Sample Reconciled Pool', value: formatKES(circle.treasurySampleKES), accent: 'approved', hint: 'Non-custodial bank total' },
          { label: 'Pending Declarations', value: formatKES(circle.pendingContributionsKES), accent: 'warn', hint: 'Awaiting Treasurer check' },
          { label: 'Constitutional Quorum', value: `${circle.quorumPercent}%`, hint: `${circle.eligibleVoters} eligible voters` },
          { label: 'Next Sitting', value: circle.nextMeetingDate.split('·')[0], hint: circle.nextMeetingDate.split('·')[1] ?? '' },
        ]}
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <SpotlightTiltCard onClick={() => openCircleWorkspace(circle.id, 'money')} className="p-5 space-y-2">
          <StatusBadge tone="approved">Money &amp; Loans</StatusBadge>
          <h3 className="font-serif text-xl font-semibold">Reconcile &amp; Track Loans</h3>
          <p className="text-xs text-forest-ink/75">Separate member-submitted external refs from reconciled statements.</p>
        </SpotlightTiltCard>

        <SpotlightTiltCard onClick={() => openCircleWorkspace(circle.id, 'welfare')} className="p-5 space-y-2">
          <StatusBadge tone="amber">Welfare &amp; Emergency</StatusBadge>
          <h3 className="font-serif text-xl font-semibold">Confidential Support Desk</h3>
          <p className="text-xs text-forest-ink/75">Private household intake with Kenya 999/112/1199 emergency notice.</p>
        </SpotlightTiltCard>

        <SpotlightTiltCard onClick={() => openCircleWorkspace(circle.id, 'goals')} className="p-5 space-y-2">
          <StatusBadge tone="info">Goals &amp; Projects</StatusBadge>
          <h3 className="font-serif text-xl font-semibold">{circleProjects.length} Active Initiatives</h3>
          <p className="text-xs text-forest-ink/75">Includes projects bridged directly from passed Governance Resolutions.</p>
        </SpotlightTiltCard>
      </div>

      {circle.memberCount === 1 && circle.treasurySampleKES === 0 && (
        <div className="mc-card rounded-2xl p-5 border-l-4 border-l-amber bg-amber-tint/40 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-amber-ink">
                Inaugural Circle Setup · {circle.ruleVersion}
              </p>
              <h3 className="font-serif text-xl font-semibold text-forest-ink mt-0.5">
                Your circle is live — complete these 3 founding steps
              </h3>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={() => openCircleWorkspace(circle.id, 'members')}
              className="px-3.5 py-2.5 rounded-xl bg-paper border border-forest/20 text-left hover:border-forest/45 cursor-pointer"
            >
              <span className="text-xs font-bold text-forest block">1. Invite Founding Members →</span>
              <span className="text-[11px] text-forest-ink/70">Issue single-use role-capped invite codes</span>
            </button>
            <button
              type="button"
              onClick={() => openGovernanceSuite(circle.id, 'meetings')}
              className="px-3.5 py-2.5 rounded-xl bg-paper border border-forest/20 text-left hover:border-forest/45 cursor-pointer"
            >
              <span className="text-xs font-bold text-forest block">2. Schedule Inaugural Sitting →</span>
              <span className="text-[11px] text-forest-ink/70">Set agenda &amp; notice period in Governance</span>
            </button>
            <button
              type="button"
              onClick={() => openCircleWorkspace(circle.id, 'money')}
              className="px-3.5 py-2.5 rounded-xl bg-paper border border-forest/20 text-left hover:border-forest/45 cursor-pointer"
            >
              <span className="text-xs font-bold text-forest block">3. Log First Contribution →</span>
              <span className="text-[11px] text-forest-ink/70">Declare external Paybill/Bank reference</span>
            </button>
          </div>
        </div>
      )}

      {circleVotes.length > 0 && (
        <div className="mc-card rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-l-4 border-l-forest">
          <div>
            <p className="text-xs font-bold uppercase text-amber-ink">Active Governance Attention</p>
            <h3 className="font-serif text-xl font-semibold text-forest-ink mt-0.5">
              {circleVotes.length} open vote/poll item(s) require member participation
            </h3>
          </div>
          <button
            onClick={() => openGovernanceSuite(circle.id, 'votes')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-forest text-paper text-xs font-bold cursor-pointer self-start sm:self-center"
          >
            Go to Votes & Elections <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <section className="mc-card rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-forest-tint text-forest flex items-center justify-center shrink-0">
            <Clock3 className="w-4 h-4" />
          </div>
          <div>
            <h2 className="font-serif text-xl font-semibold text-forest-ink">Recent governance activity</h2>
            <p className="text-xs text-forest-ink/65">
              Circle-level decisions and record changes; individual secret ballot choices are never shown.
            </p>
          </div>
        </div>
        <DemoBoundaryNotice scope="audit" />
        {recentGovernanceActivity.length === 0 ? (
          <p className="text-sm text-forest-ink/65">No governance activity has been recorded for this circle yet.</p>
        ) : (
          <div className="divide-y divide-forest/10">
            {recentGovernanceActivity.map((entry) => (
              <article key={entry.id} className="py-3 first:pt-0 last:pb-0 space-y-1">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge tone="neutral">{entry.action}</StatusBadge>
                    <span className="text-xs font-semibold text-forest-ink">{entry.actorName}</span>
                  </div>
                  <time className="text-[11px] text-forest-ink/55">{entry.timestamp}</time>
                </div>
                <p className="text-xs text-forest-ink/75">{entry.summary}</p>
              </article>
            ))}
          </div>
        )}
      </section>
    </PageMotionShell>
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

export function CircleGoalsProjectsView() {
  const { state, toggleProjectMilestone, openGovernanceSuite } = useApp();
  const circle = state.circles.find((c) => c.id === state.activeCircleId) ?? state.circles[0];
  const [kindFilter, setKindFilter] = useState<'All' | 'Goal' | 'Project' | 'Task'>('All');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const items = state.goalsProjects.filter(
    (g) => g.circleId === circle.id && (kindFilter === 'All' || g.kind === kindFilter)
  );
  const selectedItem: GoalProjectItem | undefined = state.goalsProjects.find((g) => g.id === selectedId);

  return (
    <PageMotionShell motionKey={`circle-goals-${circle.id}`} combo="slideLeft" className="space-y-6">
      <CircleSectionHeader sectionTitle="Projects & Shared Goals" />
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-forest-ink">Goals, Projects & Tasks</h1>
          <p className="text-sm text-forest-ink/70 mt-1">
            Click any card to open the detail drawer and check off milestones. Projects bridged from Governance Resolutions appear here live.
          </p>
        </div>
        <button
          onClick={() => openGovernanceSuite(circle.id, 'resolutions')}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-forest-tint text-forest text-xs font-bold hover:bg-forest hover:text-paper transition-colors self-start sm:self-auto cursor-pointer"
        >
          <Landmark className="w-3.5 h-3.5" /> Bridge from Resolutions
        </button>
      </div>

      <SlidingTabBar
        layoutGroup="goals-filter"
        active={kindFilter}
        onChange={setKindFilter}
        tabs={[
          { id: 'All', label: 'All Items' },
          { id: 'Goal', label: 'Goals' },
          { id: 'Project', label: 'Projects' },
          { id: 'Task', label: 'Tasks' },
        ]}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {items.map((item) => (
          <TactileCard
            key={item.id}
            onClick={() => setSelectedId(item.id)}
            className="p-5 space-y-3.5 flex flex-col justify-between"
          >
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                  <StatusBadge tone="info">{item.kind}</StatusBadge>
                  {item.linkedResolutionId && (
                    <StatusBadge tone="forest">Linked {item.linkedResolutionId}</StatusBadge>
                  )}
                </div>
                <StatusBadge tone={item.status === 'Completed' ? 'approved' : item.status === 'Needs Attention' ? 'warn' : 'neutral'}>
                  {item.status}
                </StatusBadge>
              </div>
              <h3 className="font-serif text-xl font-semibold text-forest-ink">{item.title}</h3>
              <p className="text-xs text-forest-ink/75 line-clamp-2">{item.description}</p>
            </div>

            <div className="space-y-2 pt-2">
              <div className="flex justify-between text-xs">
                <span className="text-forest-ink/65">Owner: <strong>{item.owner}</strong></span>
                <span className="font-bold tabular-nums text-forest">{item.progress}%</span>
              </div>
              <AnimatedProgressBar percent={item.progress} tone={item.progress === 100 ? 'approved' : 'forest'} heightClass="h-2" />
              <div className="flex justify-between text-[11px] text-forest-ink/60">
                <span>Due {item.dueDate}</span>
                {item.targetKES && <span className="tabular-nums font-semibold">{formatKES(item.raisedKES ?? 0)} / {formatKES(item.targetKES)}</span>}
              </div>
            </div>
          </TactileCard>
        ))}
      </div>

      {/* Interactive Detail Slide-Over Drawer */}
      <SlideDrawer
        open={Boolean(selectedItem)}
        onClose={() => setSelectedId(null)}
        title={selectedItem?.title ?? ''}
        subtitle={selectedItem ? `${selectedItem.kind} · Owner: ${selectedItem.owner} · Due ${selectedItem.dueDate}` : ''}
      >
        {selectedItem && (
          <div className="space-y-5">
            <div className="flex flex-wrap gap-2">
              <StatusBadge tone="info">{selectedItem.kind}</StatusBadge>
              {selectedItem.linkedResolutionId && (
                <StatusBadge tone="forest">Governance Resolution {selectedItem.linkedResolutionId}</StatusBadge>
              )}
            </div>
            <p className="text-sm text-forest-ink/80 leading-relaxed">{selectedItem.description}</p>
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold">
                <span>Completion Progress</span>
                <span className="tabular-nums text-forest">{selectedItem.progress}%</span>
              </div>
              <AnimatedProgressBar percent={selectedItem.progress} tone="approved" />
            </div>
            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-amber-ink">Milestones & Deliverables</h4>
              {selectedItem.milestones.map((m) => (
                <label
                  key={m.id}
                  className="flex items-start gap-3 p-3 rounded-xl bg-ivory border border-forest/10 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={m.done}
                    onChange={() => toggleProjectMilestone(selectedItem.id, m.id)}
                    className="mt-0.5 w-4 h-4 accent-forest cursor-pointer"
                  />
                  <span className={`text-sm ${m.done ? 'line-through text-forest-ink/50' : 'text-forest-ink font-medium'}`}>
                    {m.label}
                  </span>
                </label>
              ))}
            </div>
          </div>
        )}
      </SlideDrawer>
    </PageMotionShell>
  );
}

export function CircleDisputesView() {
  const {
    state,
    activePersona,
    submitDispute,
    updateMediationStage,
    toggleMediationChecklistItem,
    addNeutralMediationNote,
    isWriteBlocked,
  } = useApp();
  const circle = state.circles.find((c) => c.id === state.activeCircleId) ?? state.circles[0];
  const circleRoles = getEffectiveCircleRoles(state, activePersona.id, circle.id);
  const disputes = state.disputes.filter((d) => d.circleId === circle.id);
  const dossiers = state.mediationDossiers.filter((d) => d.circleId === circle.id);

  const [portalTab, setPortalTab] = useState<'desk' | 'mediation'>('desk');
  const [openModal, setOpenModal] = useState(false);
  const [topic, setTopic] = useState('');
  const [summary, setSummary] = useState('');
  const [noteByDossier, setNoteByDossier] = useState<Record<string, string>>({});
  const [busyDossierId, setBusyDossierId] = useState<string | null>(null);

  const MEDIATION_STAGES = [
    'Intake',
    'Voluntary Mediation',
    'Neutral Panel Review',
    'Settled / Closed',
  ] as const;

  const canFacilitate = hasCircleCapability(circleRoles, 'circle:disputes:review', circle);

  return (
    <PageMotionShell motionKey={`circle-disp-${circle.id}`} combo="rise" className="space-y-6">
      <CircleSectionHeader sectionTitle="Dispute Resolution & Mediation" />
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-forest-ink">Neutral Dispute &amp; Voluntary Mediation</h1>
          <p className="text-sm text-forest-ink/70 mt-1">
            Structured, confidential mediation desk with anonymized case dossiers before formal constitutional escalation.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <SlidingTabBar
            layoutGroup="disputes-portal"
            active={portalTab}
            onChange={setPortalTab}
            tabs={[
              { id: 'desk', label: `Dispute Desk (${disputes.length})` },
              { id: 'mediation', label: `Neutral Mediation Portal (${dossiers.length})` },
            ]}
          />
          <button
            disabled={isWriteBlocked}
            onClick={() => setOpenModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-forest text-paper text-xs font-bold disabled:opacity-50 cursor-pointer"
          >
            <Scale className="w-3.5 h-3.5" /> File Neutral Inquiry
          </button>
        </div>
      </div>

      {portalTab === 'desk' ? (
        <div className="space-y-4">
          {disputes.map((d) => (
            <div key={d.id} className="mc-card rounded-2xl p-5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-forest">{d.reference}</span>
                  <StatusBadge tone={d.stage === 'Resolved' ? 'approved' : 'amber'}>{d.stage}</StatusBadge>
                </div>
                <span className="text-xs text-forest-ink/60">Filed {d.filedAt}</span>
              </div>
              <h3 className="font-serif text-xl font-semibold text-forest-ink">{d.topic}</h3>
              <p className="text-sm text-forest-ink/80">{d.summary}</p>
              <p className="text-xs text-forest-ink/65 pt-2 border-t border-forest/10">
                Neutral Mediator: <strong>{d.mediator}</strong>
              </p>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-5">
          {/* Mandatory Legal & Accreditation Boundary Disclaimer (Safeguard 4) */}
          <div className="rounded-2xl bg-amber-tint/75 border border-amber/40 px-4 py-3 text-xs text-forest-ink flex items-start gap-2.5">
            <ShieldAlert className="w-4 h-4 text-amber-ink shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong>Simulated Neutral Mediation Demonstration:</strong> This portal demonstrates anonymized case-file organization and voluntary facilitator tracking only.{' '}
              <strong>It does not establish independent mediator accreditation, statutory arbitration standing, or legally binding authority under Kenyan law.</strong>
            </p>
          </div>

          {dossiers.length === 0 ? (
            <div className="mc-card rounded-2xl p-6 text-xs text-forest-ink/70">
              No anonymized mediation dossiers exist for {circle.name} yet.
            </div>
          ) : (
            <div className="space-y-5">
              {dossiers.map((dos) => {
                const currentIdx = MEDIATION_STAGES.indexOf(dos.stage);
                const nextStage =
                  currentIdx >= 0 && currentIdx < MEDIATION_STAGES.length - 1
                    ? MEDIATION_STAGES[currentIdx + 1]
                    : null;
                const noteDraft = noteByDossier[dos.id] ?? '';

                return (
                  <div key={dos.id} className="mc-card rounded-2xl p-5 sm:p-6 space-y-4">
                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-3 pb-3 border-b border-forest/10">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-bold text-forest bg-forest-tint px-2 py-0.5 rounded">
                            {dos.caseCode}
                          </span>
                          <StatusBadge tone={dos.stage === 'Settled / Closed' ? 'approved' : 'amber'}>
                            {dos.stage}
                          </StatusBadge>
                          <StatusBadge tone="neutral">{dos.linkedClauseRef}</StatusBadge>
                        </div>
                        <h3 className="font-serif text-xl font-semibold text-forest-ink">
                          {dos.partyAAlias} <span className="text-forest-ink/45 font-sans text-sm">vs.</span> {dos.partyBAlias}
                        </h3>
                        <p className="text-xs text-forest-ink/65">
                          Parties masked by alias inside neutral review workspace. Sequential stage progression enforced.
                        </p>
                      </div>

                      {nextStage && (
                        <button
                          type="button"
                          disabled={isWriteBlocked || busyDossierId === dos.id}
                          onClick={async () => {
                            setBusyDossierId(dos.id);
                            await updateMediationStage(
                              dos.id,
                              nextStage,
                              `Advanced sequentially to ${nextStage} by ${activePersona.name}.`
                            );
                            setBusyDossierId(null);
                          }}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-forest text-paper text-xs font-bold hover:bg-forest-mid disabled:opacity-50 self-start cursor-pointer"
                        >
                          Advance to {nextStage} <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    {/* Sequential Stage Progress Track */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                      {MEDIATION_STAGES.map((st, idx) => {
                        const isCurrent = idx === currentIdx;
                        const isDone = idx < currentIdx;
                        return (
                          <div
                            key={st}
                            className={`rounded-xl px-3 py-2 border font-semibold ${
                              isCurrent
                                ? 'bg-forest text-paper border-forest'
                                : isDone
                                ? 'bg-status-approved-bg text-status-approved-ink border-status-approved-ink/20'
                                : 'bg-ivory text-forest-ink/55 border-forest/10'
                            }`}
                          >
                            {idx + 1}. {st}
                          </div>
                        );
                      })}
                    </div>

                    {/* Evidence Checklist */}
                    <div className="space-y-2">
                      <div className="text-xs font-bold uppercase tracking-wider text-forest-ink/70">
                        Anonymized Evidence Checklist
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {dos.evidenceChecklist.map((item) => (
                          <label
                            key={item.id}
                            className="flex items-start gap-2.5 p-3 rounded-xl bg-ivory border border-forest/12 text-xs cursor-pointer"
                          >
                            <input
                              type="checkbox"
                              disabled={isWriteBlocked || busyDossierId === dos.id}
                              checked={item.verified}
                              onChange={async () => {
                                setBusyDossierId(dos.id);
                                await toggleMediationChecklistItem(dos.id, item.id);
                                setBusyDossierId(null);
                              }}
                              className="mt-0.5 w-4 h-4 accent-forest cursor-pointer"
                            />
                            <span className={item.verified ? 'text-forest font-semibold' : 'text-forest-ink/80'}>
                              {item.label}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>

                    {/* Neutral Facilitator Notes */}
                    <div className="space-y-2.5 pt-2 border-t border-forest/10">
                      <div className="text-xs font-bold uppercase tracking-wider text-forest-ink/70">
                        Neutral Facilitator Log ({dos.neutralNotes.length})
                      </div>
                      <div className="space-y-2">
                        {dos.neutralNotes.map((n) => (
                          <div key={n.id} className="rounded-xl bg-ivory p-3 border border-forest/10 text-xs space-y-1">
                            <div className="flex justify-between text-[11px] font-bold text-forest">
                              <span>{n.author}</span>
                              <span className="font-mono text-forest-ink/55">{n.timestamp}</span>
                            </div>
                            <p className="text-forest-ink/85">{n.body}</p>
                          </div>
                        ))}
                      </div>

                      <form
                        onSubmit={async (e) => {
                          e.preventDefault();
                          if (!noteDraft.trim()) return;
                          setBusyDossierId(dos.id);
                          const ok = await addNeutralMediationNote(dos.id, noteDraft.trim());
                          if (ok) {
                            setNoteByDossier((prev) => ({ ...prev, [dos.id]: '' }));
                          }
                          setBusyDossierId(null);
                        }}
                        className="flex flex-col sm:flex-row gap-2 pt-1"
                      >
                        <input
                          disabled={isWriteBlocked}
                          value={noteDraft}
                          onChange={(e) =>
                            setNoteByDossier((prev) => ({ ...prev, [dos.id]: e.target.value }))
                          }
                          placeholder={
                            canFacilitate
                              ? 'Append neutral facilitator summary note...'
                              : 'Switch to an Officer persona (David N., Grace M., Sarah W.) to append notes...'
                          }
                          className="flex-1 px-3 py-2 rounded-xl bg-ivory border border-forest/20 text-xs"
                        />
                        <button
                          type="submit"
                          disabled={isWriteBlocked || busyDossierId === dos.id || !noteDraft.trim()}
                          className="px-4 py-2 rounded-xl bg-forest text-paper text-xs font-bold hover:bg-forest-mid disabled:opacity-45 shrink-0 cursor-pointer"
                        >
                          Append Neutral Note
                        </button>
                      </form>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      <ModalDialog
        open={openModal}
        onClose={() => setOpenModal(false)}
        title="Neutral Dispute Intake"
        subtitle="Voluntary mediation keeps sensitive disagreements off general channels."
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!topic.trim() || !summary.trim()) return;
            submitDispute({ circleId: circle.id, topic: topic.trim(), summary: summary.trim() });
            setTopic('');
            setSummary('');
            setOpenModal(false);
          }}
          className="space-y-4"
        >
          <div>
            <label className="block text-xs font-bold uppercase text-forest-ink/70 mb-1">Topic / Rule Clause *</label>
            <input
              required
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. Clarification on proxy notice window"
              className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-forest/20 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-forest-ink/70 mb-1">Neutral Summary *</label>
            <textarea
              required
              rows={4}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Describe the concern neutrally for voluntary mediation review..."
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

const INVITE_ROLE_OPTIONS: CircleInviteRole[] = [
  'Voting Member',
  'Committee Member',
  'Secretary',
  'Treasurer',
  'Welfare Officer',
];

export function CircleMembersView() {
  const {
    state,
    activePersona,
    enterMemberWorkspace,
    issueCircleInvite,
    revokeCircleInvite,
    isWriteBlocked,
  } = useApp();
  const circle = state.circles.find((c) => c.id === state.activeCircleId) ?? state.circles[0];
  const p = state.privacy;
  const circleRoles = getEffectiveCircleRoles(state, activePersona.id, circle.id);

  const [issueOpen, setIssueOpen] = useState(false);
  const [targetContact, setTargetContact] = useState('');
  const [assignedRole, setAssignedRole] = useState<CircleInviteRole>('Voting Member');
  const [expiresHours, setExpiresHours] = useState('72');

  const circleInvites = state.circleInviteCodes.filter((ic) => ic.circleId === circle.id);
  const officerCanIssue =
    canPersonaIssueAnyInvite(activePersona, circleRoles) &&
    hasCircleCapability(circleRoles, 'circle:members:invite', circle);

  const handleIssueInvite = (e: React.FormEvent) => {
    e.preventDefault();
    const code = issueCircleInvite(
      circle.id,
      assignedRole,
      targetContact,
      Number(expiresHours) || 72
    );
    if (code) {
      setTargetContact('');
      setAssignedRole('Voting Member');
      setExpiresHours('72');
      setIssueOpen(false);
    }
  };

  return (
    <PageMotionShell motionKey={`circle-mem-${circle.id}`} combo="deckLift" className="space-y-6">
      <CircleSectionHeader sectionTitle="Members, Roles & Invitations" />
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-forest-ink">Circle Members &amp; Invitation Desk</h1>
          <p className="text-sm text-forest-ink/70 mt-1">
            Issue &amp; revoke single-use circle invites with strict authority ceiling, and inspect live privacy-respecting member cards.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <button
            disabled={isWriteBlocked || !officerCanIssue}
            onClick={() => setIssueOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-forest text-paper text-xs font-bold hover:bg-forest-mid disabled:opacity-50 cursor-pointer"
          >
            <KeyRound className="w-3.5 h-3.5" />
            Issue Single-Use Invite
          </button>
          <button
            onClick={() => enterMemberWorkspace('profile')}
            className="px-3.5 py-2 rounded-xl bg-ivory-warm border border-forest/15 text-xs font-bold text-forest cursor-pointer"
          >
            Adjust My Privacy Settings →
          </button>
        </div>
      </div>

      {/* Invitation Integrity Desk (Safeguard 1) */}
      <section className="mc-card rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-forest flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-ink" />
              Invitation Integrity Register ({circle.name})
            </div>
            <p className="text-xs text-forest-ink/70 mt-0.5">
              Every code is single-use, time-bound, revocable, blocks duplicate membership, and cannot assign permissions exceeding the issuing officer’s authority.
            </p>
          </div>
          <StatusBadge tone={officerCanIssue ? 'approved' : 'neutral'}>
            {officerCanIssue
              ? `Issuer: ${activePersona.shortName}`
              : 'Voting Member (Read-Only Register)'}
          </StatusBadge>
        </div>

        {circleInvites.length === 0 ? (
          <div className="rounded-xl bg-ivory border border-forest/10 p-4 text-xs text-forest-ink/70">
            No single-use invitation codes have been issued for {circle.name} yet. Click <strong>Issue Single-Use Invite</strong> as an officer to create one.
          </div>
        ) : (
          <div className="divide-y divide-forest/10 border border-forest/10 rounded-xl overflow-hidden bg-ivory/40">
            {circleInvites.map((inv) => {
              const isExpired = inv.status === 'Expired' || Date.now() > Date.parse(inv.expiresAt);
              const effectiveStatus = inv.status === 'Active' && isExpired ? 'Expired' : inv.status;
              return (
                <div
                  key={inv.id}
                  className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-paper"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-forest bg-ivory px-2 py-0.5 rounded border border-forest/15">
                        {inv.code}
                      </span>
                      <StatusBadge
                        tone={
                          effectiveStatus === 'Active'
                            ? 'approved'
                            : effectiveStatus === 'Redeemed'
                            ? 'info'
                            : effectiveStatus === 'Revoked'
                            ? 'danger'
                            : 'warn'
                        }
                      >
                        {effectiveStatus}
                      </StatusBadge>
                      <StatusBadge tone="neutral">{inv.assignedRole}</StatusBadge>
                      <span className="text-[11px] font-semibold text-forest-ink/60">Single-Use</span>
                    </div>
                    <p className="text-xs text-forest-ink/80">
                      Recipient: <strong>{inv.targetContact}</strong> · Issued by {inv.issuedByName} · Expires{' '}
                      <span className="tabular-nums font-medium">{inv.expiresAt.slice(0, 10)}</span>
                    </p>
                    {inv.redeemedByName && (
                      <p className="text-[11px] text-status-approved-ink">
                        Redeemed by {inv.redeemedByName} on {inv.redeemedAt?.slice(0, 10)} (code permanently locked)
                      </p>
                    )}
                    {inv.revokedBy && (
                      <p className="text-[11px] text-status-danger-ink">
                        Revoked by {inv.revokedBy} on {inv.revokedAt?.slice(0, 10)}
                      </p>
                    )}
                  </div>

                  {effectiveStatus === 'Active' && officerCanIssue && (
                    <button
                      disabled={isWriteBlocked}
                      onClick={() => revokeCircleInvite(inv.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-red-700/25 bg-status-danger-bg text-status-danger-ink text-xs font-semibold hover:opacity-90 disabled:opacity-50 self-start sm:self-center cursor-pointer shrink-0"
                    >
                      <Ban className="w-3.5 h-3.5" />
                      Revoke Code
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {Object.values(PERSONAS).map((member) => {
          const isSelf = member.id === state.activePersonaId;
          const effectiveRoles = getEffectiveCircleRoles(state, member.id, circle.id);
          const roles = effectiveRoles.length ? effectiveRoles : ['Not Enrolled in Circle'];
          return (
            <div key={member.id} className="mc-card rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-forest text-amber font-bold text-sm flex items-center justify-center">
                  {member.initials}
                </div>
                <div>
                  <h3 className="font-serif text-lg font-semibold text-forest-ink">
                    {member.name} {isSelf && <span className="text-xs font-sans text-amber-ink">(You)</span>}
                  </h3>
                  <p className="text-xs text-forest-ink/65">{member.location}</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {roles.map((r) => (
                  <StatusBadge key={r} tone={r.includes('Chair') || r.includes('Election') || r.includes('Secretary') || r.includes('Founder') ? 'forest' : 'neutral'}>
                    {r}
                  </StatusBadge>
                ))}
              </div>
              <p className="text-xs text-forest-ink/75">{member.bio}</p>
              <div className="pt-2 border-t border-forest/10 text-xs space-y-1 text-forest-ink/70">
                <p>
                  Phone:{' '}
                  {isSelf && !p.showPhoneInDirectory ? (
                    <span className="italic text-forest-ink/45">Hidden via Privacy Settings</span>
                  ) : (
                    <span className="tabular-nums font-medium">{member.phone}</span>
                  )}
                </p>
                <p>
                  Email:{' '}
                  {isSelf && !p.showEmailInDirectory ? (
                    <span className="italic text-forest-ink/45">Hidden via Privacy Settings</span>
                  ) : (
                    <span className="font-medium">{member.email}</span>
                  )}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Issue Single-Use Invite Modal */}
      <ModalDialog
        open={issueOpen}
        onClose={() => setIssueOpen(false)}
        title="Issue Single-Use Circle Invite"
        subtitle={`Issuing as ${activePersona.name} · Authority ceiling prevents granting roles beyond your officer permissions.`}
      >
        <form onSubmit={handleIssueInvite} className="space-y-4">
          {!officerCanIssue && (
            <div className="rounded-xl bg-amber-tint border border-amber/40 p-3 text-xs text-forest-ink flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 text-amber-ink shrink-0 mt-0.5" />
              <span>
                <strong>Authority Notice:</strong> {activePersona.shortName} holds Voting Member standing only. Submitting will be blocked by the officer invitation guard. Switch demo persona to David N., Grace M., Amina O., or Sarah W. to issue valid invites.
              </span>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold uppercase text-forest-ink/70 mb-1">
              Invited Member Name / Phone / Email *
            </label>
            <input
              required
              value={targetContact}
              onChange={(e) => setTargetContact(e.target.value)}
              placeholder="e.g. Dr. Njeri Kamau (+254 722 104 880)"
              className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-forest/20 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase text-forest-ink/70 mb-1">
                Assigned Circle Role (Authority Ceiling Checked)
              </label>
              <select
                value={assignedRole}
                onChange={(e) => setAssignedRole(e.target.value as CircleInviteRole)}
                className="w-full px-3 py-2.5 rounded-xl bg-ivory border border-forest/20 text-sm"
              >
                {INVITE_ROLE_OPTIONS.map((roleOpt) => {
                  const permitted = officerCanIssue && canIssuerAssignRole(activePersona, roleOpt, circleRoles);
                  return (
                    <option key={roleOpt} value={roleOpt}>
                      {roleOpt} {permitted ? '✓ Permitted' : '⊘ Exceeds Authority'}
                    </option>
                  );
                })}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-forest-ink/70 mb-1">
                Expiry Window (Hours)
              </label>
              <select
                value={expiresHours}
                onChange={(e) => setExpiresHours(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-ivory border border-forest/20 text-sm"
              >
                <option value="24">24 Hours (1 Day)</option>
                <option value="72">72 Hours (3 Days)</option>
                <option value="168">168 Hours (7 Days)</option>
                <option value="720">720 Hours (30 Days Max)</option>
              </select>
            </div>
          </div>

          {!canIssuerAssignRole(activePersona, assignedRole, circleRoles) && (
            <div className="rounded-xl bg-amber-tint/70 border border-amber/35 p-3 text-xs text-forest-ink flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-ink shrink-0 mt-0.5" />
              <span>
                <strong>Authority Ceiling Test:</strong> "{assignedRole}" exceeds {activePersona.shortName}’s constitutional permissions. Clicking Issue will demonstrate the role-escalation block.
              </span>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setIssueOpen(false)}
              className="px-4 py-2 rounded-xl border border-forest/20 text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-forest text-paper text-xs font-semibold hover:bg-forest-mid cursor-pointer"
            >
              Generate Single-Use Code
            </button>
          </div>
        </form>
      </ModalDialog>
    </PageMotionShell>
  );
}
