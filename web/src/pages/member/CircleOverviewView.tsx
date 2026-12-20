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

