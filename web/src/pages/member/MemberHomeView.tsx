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


export function MemberHomeView() {
  const {
    state,
    activePersona,
    enterMemberWorkspace,
    openCircleWorkspace,
    openGovernanceSuite,
    toggleOnboardingStep,
    setOnboardingDismissed,
  } = useApp();

  const sw = state.language === 'sw';
  const myLedger = state.ledger.filter((l) => l.memberName === activePersona.name);
  const myTotalReconciled = myLedger
    .filter((l) => l.status === 'Sample Reconciled')
    .reduce((sum, l) => sum + l.amountKES, 0);
  const openVotes = state.votes.filter((v) => v.status === 'Open' && v.kind === 'Formal Binding Vote');
  const pendingInvs = state.invitations.filter((i) => i.status === 'Pending');

  const onboardingSteps = [
    {
      id: 'verify-profile',
      title: 'Configure Directory & Privacy Toggles',
      detail: 'Control whether phone & email show inside circle directories.',
      cta: 'Profile & Privacy',
      onAction: () => enterMemberWorkspace('profile'),
    },
    {
      id: 'join-or-create',
      title: 'Join via Single-Use Invite or Found a Circle',
      detail: 'Redeem an integrity-checked invite code or create a new circle constitution.',
      cta: 'My Circles',
      onAction: () => enterMemberWorkspace('my-circles'),
    },
    {
      id: 'declare-contribution',
      title: 'Declare an External M-Pesa / Bank Payment',
      detail: 'Log a non-custodial reference code for Treasurer reconciliation.',
      cta: 'My Money',
      onAction: () => enterMemberWorkspace('my-money'),
    },
    {
      id: 'cast-secret-ballot',
      title: 'Cast a 3-Step Secret Ballot',
      detail: 'Experience decoupled privacy-preserving ballot receipts in Governance.',
      cta: 'Votes & Elections',
      onAction: () => openGovernanceSuite('kbc', 'votes'),
    },
    {
      id: 'configure-passport',
      title: 'Generate a Revocable Financial Passport Share',
      detail: 'Share selected standing categories with a lender or vetting panel.',
      cta: 'Financial Passport',
      onAction: () => enterMemberWorkspace('passport'),
    },
  ];
  const completedOnboardingCount = onboardingSteps.filter((s) =>
    state.onboardingCompletedIds.includes(s.id)
  ).length;
  const onboardingPct = Math.round((completedOnboardingCount / onboardingSteps.length) * 100);

  return (
    <PageMotionShell motionKey="member-home" combo="rise" className="space-y-7">
      {/* Greeting Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-amber-ink">
            {sw ? 'Karibu tena · EAT (UTC+3)' : 'Personal Member Hub · EAT (UTC+3)'}
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-forest-ink mt-1">
            {sw ? `Habari, ${activePersona.shortName}` : `Good day, ${activePersona.shortName}`}
          </h1>
          <p className="text-sm text-forest-ink/70 mt-1">
            {sw
              ? 'Muhtasari wa vikundi vyako, kura zilizo wazi, na michango yako.'
              : 'Your active circles, pending governance actions, and personal standing at a glance.'}
          </p>
        </div>
        <button
          onClick={() => enterMemberWorkspace('my-money')}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-forest text-paper text-sm font-semibold hover:bg-forest-mid whitespace-nowrap self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          {sw ? 'Wasilisha Mchango' : 'Declare External Payment'}
        </button>
      </div>

      {/* Flat Hairline Metric Strip */}
      <MetricStrip
        items={[
          { label: 'Active Circles', value: `${state.circles.filter((c) => c.status === 'Active').length}`, hint: '1 Archived read-only' },
          { label: 'Sample Reconciled (Self)', value: formatKES(myTotalReconciled), hint: 'Non-custodial verified', accent: 'approved' },
          { label: 'Open Formal Votes', value: `${openVotes.length}`, hint: 'Secret ballots awaiting seal', accent: 'amber' },
          { label: 'Pending Invitations', value: `${pendingInvs.length}`, hint: 'Review in My Circles' },
        ]}
      />

      {/* First-Run Member Onboarding Checklist */}
      {!state.onboardingDismissed ? (
        <section className="mc-card rounded-2xl p-5 sm:p-6 space-y-4 border border-forest/15">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-forest">
                <Sparkles className="w-3.5 h-3.5 text-amber-ink" />
                First-Run Member Onboarding Checklist
              </div>
              <h2 className="font-serif text-xl sm:text-2xl font-semibold text-forest-ink mt-0.5">
                Get Ready for Rule-Bound Circle Participation
              </h2>
            </div>
            <div className="flex items-center gap-3 self-start sm:self-center">
              <span className="text-xs font-bold tabular-nums text-forest">
                {completedOnboardingCount} / {onboardingSteps.length} complete ({onboardingPct}%)
              </span>
              <button
                onClick={() => setOnboardingDismissed(true)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-forest/15 text-xs font-semibold text-forest-ink/70 hover:text-forest-ink hover:bg-ivory cursor-pointer"
                title="Hide onboarding checklist"
              >
                <X className="w-3.5 h-3.5" />
                Hide
              </button>
            </div>
          </div>

          <AnimatedProgressBar percent={onboardingPct} tone={onboardingPct === 100 ? 'approved' : 'forest'} heightClass="h-2" />

          <div className="grid grid-cols-1 md:grid-cols-5 gap-2.5">
            {onboardingSteps.map((step) => {
              const done = state.onboardingCompletedIds.includes(step.id);
              return (
                <div
                  key={step.id}
                  className={`rounded-xl p-3.5 border flex flex-col justify-between gap-2.5 transition-colors ${
                    done
                      ? 'bg-emerald-50/50 border-emerald-200/80'
                      : 'bg-ivory border-forest/12'
                  }`}
                >
                  <div className="space-y-1.5">
                    <button
                      onClick={() => toggleOnboardingStep(step.id)}
                      className="flex items-start gap-2 text-left cursor-pointer group w-full"
                    >
                      {done ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                      ) : (
                        <Circle className="w-4 h-4 text-forest/40 group-hover:text-forest shrink-0 mt-0.5" />
                      )}
                      <span className={`text-xs font-bold leading-snug ${done ? 'line-through text-forest-ink/55' : 'text-forest-ink'}`}>
                        {step.title}
                      </span>
                    </button>
                    <p className="text-[11px] text-forest-ink/70 leading-relaxed pl-6">
                      {step.detail}
                    </p>
                  </div>
                  <button
                    onClick={step.onAction}
                    className="pl-6 inline-flex items-center gap-1 text-[11px] font-bold text-forest hover:underline cursor-pointer self-start"
                  >
                    {step.cta} <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      ) : (
        <div className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-ivory border border-forest/15 text-xs">
          <span className="text-forest-ink/75">
            Member Onboarding Checklist hidden ({completedOnboardingCount}/{onboardingSteps.length} steps complete).
          </span>
          <button
            onClick={() => setOnboardingDismissed(false)}
            className="font-bold text-forest hover:underline cursor-pointer"
          >
            Restore Checklist
          </button>
        </div>
      )}

      {/* Your Attention Action Queue */}
      <section className="space-y-3">
        <h2 className="font-serif text-2xl font-semibold text-forest-ink">
          {sw ? 'Mambo Yanayohitaji Umakini Wako' : 'Your Attention'}
        </h2>
        <StaggerCascade className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <CascadeItem combo="deckLift">
            <SpotlightTiltCard className="p-5 border-l-4 border-l-forest flex flex-col justify-between h-full">
              <div className="space-y-2">
                <StatusBadge tone="forest">Formal Secret Ballot</StatusBadge>
                <h3 className="font-serif text-lg font-semibold text-forest-ink">
                  VOTE-KBC-014 needs 1 more vote for quorum
                </h3>
                <p className="text-xs text-forest-ink/75">
                  Ruiru Phase II Soil &amp; Structural Survey (KES 680,000). Closes 08 Jul 2026.
                </p>
              </div>
              <button
                onClick={() => openGovernanceSuite('kbc', 'votes')}
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-forest hover:underline cursor-pointer"
              >
                Cast Secret Ballot <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </SpotlightTiltCard>
          </CascadeItem>

          <CascadeItem combo="deckLift">
            <SpotlightTiltCard className="p-5 border-l-4 border-l-amber flex flex-col justify-between h-full">
              <div className="space-y-2">
                <StatusBadge tone="amber">Confidential Inbox</StatusBadge>
                <h3 className="font-serif text-lg font-semibold text-forest-ink">
                  Private Welfare Update (#UWG-2026-04)
                </h3>
                <p className="text-xs text-forest-ink/75">
                  Redacted preview — open inside Inbox to view Welfare Officer Grace M.’s message.
                </p>
              </div>
              <button
                onClick={() => enterMemberWorkspace('inbox')}
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-amber-ink hover:underline cursor-pointer"
              >
                Open Encrypted Thread <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </SpotlightTiltCard>
          </CascadeItem>

          <CascadeItem combo="deckLift">
            <SpotlightTiltCard className="p-5 border-l-4 border-l-emerald-700 flex flex-col justify-between h-full">
              <div className="space-y-2">
                <StatusBadge tone="approved">Next Ordinary Sitting</StatusBadge>
                <h3 className="font-serif text-lg font-semibold text-forest-ink">
                  Kilimani Builders · Sat 04 Jul · 10:00 EAT
                </h3>
                <p className="text-xs text-forest-ink/75">
                  Agenda v1.2 published with 5 items including Treasurer election vetting.
                </p>
              </div>
              <button
                onClick={() => openGovernanceSuite('kbc', 'meetings')}
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-forest hover:underline cursor-pointer"
              >
                Review Meeting &amp; Agenda <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </SpotlightTiltCard>
          </CascadeItem>
        </StaggerCascade>
      </section>

      {/* My Circles Summary + Upcoming Commitments */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl font-semibold text-forest-ink">My Circles</h2>
            <button
              onClick={() => enterMemberWorkspace('my-circles')}
              className="text-xs font-bold text-forest hover:underline cursor-pointer"
            >
              View All & Invitations →
            </button>
          </div>
          <div className="space-y-3">
            {state.circles.filter((c) => c.status === 'Active').map((circle) => (
              <TactileCard
                key={circle.id}
                onClick={() => openCircleWorkspace(circle.id, 'overview')}
                className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-serif text-lg font-semibold text-forest-ink">{circle.name}</h3>
                    <StatusBadge tone={circle.myStanding === 'In Good Standing' ? 'approved' : 'warn'}>
                      {circle.myStanding}
                    </StatusBadge>
                  </div>
                  <p className="text-xs text-forest-ink/65">
                    {circle.ruleVersion} · {circle.memberCount} members · Next: {circle.nextMeetingDate}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      openGovernanceSuite(circle.id, 'overview');
                    }}
                    className="px-3 py-1.5 rounded-lg bg-forest-tint text-forest text-xs font-bold hover:bg-forest hover:text-paper transition-colors cursor-pointer"
                  >
                    Governance
                  </button>
                  <span className="text-xs font-bold text-forest inline-flex items-center gap-1">
                    Open <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </TactileCard>
            ))}
          </div>
        </div>

        {/* Personal Progress & Opportunities Preview */}
        <div className="lg:col-span-5 space-y-5">
          <div className="mc-card rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl font-semibold text-forest-ink">Personal Progress</h2>
              <button
                onClick={() => enterMemberWorkspace('passport')}
                className="text-xs font-bold text-forest hover:underline cursor-pointer"
              >
                Passport →
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <div className="flex justify-between mb-1">
                  <span className="font-semibold">Annual Contribution Discipline</span>
                  <span className="font-bold tabular-nums text-forest">96%</span>
                </div>
                <AnimatedProgressBar percent={96} tone="approved" heightClass="h-2" />
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <span className="font-semibold">Governance Sitting Attendance</span>
                  <span className="font-bold tabular-nums text-forest">92%</span>
                </div>
                <AnimatedProgressBar percent={92} tone="forest" heightClass="h-2" />
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <span className="font-semibold">Personal Bridge Loan Repayment</span>
                  <span className="font-bold tabular-nums text-amber-ink">52% repaid</span>
                </div>
                <AnimatedProgressBar percent={52} tone="amber" heightClass="h-2" />
              </div>
            </div>
          </div>

          <div className="mc-card rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl font-semibold text-forest-ink">Opportunities Preview</h2>
              <button
                onClick={() => enterMemberWorkspace('opportunities')}
                className="text-xs font-bold text-forest hover:underline cursor-pointer"
              >
                Explore All →
              </button>
            </div>
            {state.opportunities.slice(0, 2).map((opp) => (
              <div
                key={opp.id}
                onClick={() => enterMemberWorkspace('opportunities')}
                className="p-3 rounded-xl bg-ivory border border-forest/10 hover:border-forest/30 transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2">
                  <StatusBadge tone="info">{opp.category}</StatusBadge>
                  <span className="text-[11px] font-bold tabular-nums text-forest">{opp.valueLabel}</span>
                </div>
                <p className="text-sm font-semibold text-forest-ink mt-1.5 line-clamp-1">{opp.title}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Activity & Upcoming Commitments */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="mc-card rounded-2xl p-5 space-y-3">
          <h3 className="font-serif text-xl font-semibold text-forest-ink">Recent Activity</h3>
          <div className="divide-y divide-forest/10 text-xs sm:text-sm">
            <div className="py-2.5 flex items-center justify-between gap-2">
              <span>June KBC equity deposit reconciled (UF59K82LMN)</span>
              <span className="text-xs text-forest-ink/55 shrink-0">05 Jun</span>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-2">
              <span>Agenda v1.2 published for July Ordinary Sitting</span>
              <span className="text-xs text-forest-ink/55 shrink-0">12 Jun</span>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-2">
              <span>Pinned clarification added on PROP-KBC-09</span>
              <span className="text-xs text-forest-ink/55 shrink-0">13 Jun</span>
            </div>
          </div>
        </div>

        <div className="mc-card rounded-2xl p-5 space-y-3">
          <h3 className="font-serif text-xl font-semibold text-forest-ink">Upcoming Commitments</h3>
          <div className="space-y-2.5 text-xs sm:text-sm">
            <div className="p-3 rounded-xl bg-ivory border border-forest/10 flex items-center justify-between">
              <span className="flex items-center gap-2 font-medium"><Calendar className="w-4 h-4 text-forest" /> July Ordinary Sitting (KBC)</span>
              <span className="font-bold tabular-nums text-forest">04 Jul</span>
            </div>
            <div className="p-3 rounded-xl bg-ivory border border-forest/10 flex items-center justify-between">
              <span className="flex items-center gap-2 font-medium"><Clock className="w-4 h-4 text-amber-ink" /> Loan Installment Due (KES 27,500)</span>
              <span className="font-bold tabular-nums text-amber-ink">05 Jul</span>
            </div>
            <div className="p-3 rounded-xl bg-ivory border border-forest/10 flex items-center justify-between">
              <span className="flex items-center gap-2 font-medium"><Landmark className="w-4 h-4 text-forest" /> VOTE-KBC-014 Ballot Deadline</span>
              <span className="font-bold tabular-nums text-forest">08 Jul</span>
            </div>
          </div>
        </div>
      </div>
    </PageMotionShell>
  );
}

