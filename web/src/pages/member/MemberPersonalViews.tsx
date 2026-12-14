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

export function MemberMyCirclesView() {
  const {
    state,
    activePersona,
    openCircleWorkspace,
    openGovernanceSuite,
    respondInvitation,
    createCircle,
    redeemCircleInvite,
    isWriteBlocked,
  } = useApp();

  const CATEGORY_PRESETS: Record<
    string,
    { dues: string; quorum: string; secretCap: string; cadence: string; hint: string }
  > = {
    'Chama & Table Banking': {
      dues: '5000',
      quorum: '60',
      secretCap: '100000',
      cadence: 'Monthly',
      hint: 'Disciplined monthly table-banking & rotational solidarity.',
    },
    'Investment & Construction': {
      dues: '25000',
      quorum: '67',
      secretCap: '500000',
      cadence: 'Monthly',
      hint: 'Capital calls, land parcels, and high-threshold secret ballots.',
    },
    'Welfare & Savings': {
      dues: '3000',
      quorum: '50',
      secretCap: '100000',
      cadence: 'Monthly',
      hint: 'Confidential medical/bereavement support & emergency reserve.',
    },
    'Professional Association': {
      dues: '4000',
      quorum: '50',
      secretCap: '250000',
      cadence: 'Quarterly',
      hint: 'Annual dues, mentorship tracks, and AGM officer elections.',
    },
  };

  // 3-Step Create Circle Wizard state
  const [createOpen, setCreateOpen] = useState(false);
  const [wizardStep, setWizardStep] = useState<1 | 2 | 3>(1);
  const [cName, setCName] = useState('');
  const [cType, setCType] = useState('Chama & Table Banking');
  const [cLocation, setCLocation] = useState('');
  const [cProfileName, setCProfileName] = useState('');
  const [cVisibility, setCVisibility] = useState<'private' | 'discoverable'>('private');
  const [cDescription, setCDescription] = useState('');
  const [cMonthlyDue, setCMonthlyDue] = useState('5000');
  const [cCadence, setCCadence] = useState('Monthly');
  const [cPaybillRef, setCPaybillRef] = useState('');
  const [cQuorum, setCQuorum] = useState('60');
  const [cSecretCap, setCSecretCap] = useState('100000');
  const [cNoticeDays, setCNoticeDays] = useState(14);
  const [cMajorityMode, setCMajorityMode] = useState<'standard' | 'strict'>('standard');
  const [cSubmitting, setCSubmitting] = useState(false);
  const [cError, setCError] = useState<string | null>(null);

  // Redeem Single-Use Invite Code Modal state
  const [redeemOpen, setRedeemOpen] = useState(false);
  const [inviteCodeInput, setInviteCodeInput] = useState('');
  const [redeemFeedback, setRedeemFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  const previewSlug =
    cName
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') || 'your-circle-slug';
  const previewRulePrefix =
    cName
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((w) => w[0])
      .join('')
      .toUpperCase()
      .slice(0, 4) || 'CIR';
  const previewRuleCode = `GOV-RULE-${previewRulePrefix}-v1.0`;

  const applyCategoryPreset = (nextType: string) => {
    setCType(nextType);
    const preset = CATEGORY_PRESETS[nextType];
    if (preset) {
      setCMonthlyDue(preset.dues);
      setCQuorum(preset.quorum);
      setCSecretCap(preset.secretCap);
      setCCadence(preset.cadence);
    }
  };

  const resetCreateWizard = () => {
    setWizardStep(1);
    setCName('');
    setCType('Chama & Table Banking');
    setCLocation('');
    setCProfileName('');
    setCVisibility('private');
    setCDescription('');
    setCMonthlyDue('5000');
    setCCadence('Monthly');
    setCPaybillRef('');
    setCQuorum('60');
    setCSecretCap('100000');
    setCNoticeDays(14);
    setCMajorityMode('standard');
    setCSubmitting(false);
    setCError(null);
    setCreateOpen(false);
  };

  const handleFinishCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCError(null);

    if (wizardStep < 3) {
      if (wizardStep === 1 && cName.trim().length < 3) {
        setCError('Please enter a circle name of at least 3 characters before continuing.');
        return;
      }
      setWizardStep((s) => (s === 1 ? 2 : 3));
      return;
    }

    if (cName.trim().length < 3) {
      setCError('Please enter a circle name of at least 3 characters.');
      setWizardStep(1);
      return;
    }

    const parsedQuorum = Math.min(95, Math.max(30, Number(cQuorum) || 60));
    setCSubmitting(true);
    const res = await createCircle({
      name: cName,
      type: cType,
      location: cLocation,
      monthlyDueKES: Math.max(0, Number(cMonthlyDue) || 0),
      quorumPercent: parsedQuorum,
      secretBallotThresholdKES: Math.max(10000, Number(cSecretCap) || 100000),
      description: cDescription,
      visibility: cVisibility,
      profileName: cProfileName,
      cadence: cCadence,
      paybillRef: cPaybillRef,
      noticeDays: cNoticeDays,
      ordinaryMajorityPercent: cMajorityMode === 'strict' ? 50 : 51,
      specialMajorityPercent: cMajorityMode === 'strict' ? 75 : 67,
    });
    setCSubmitting(false);

    if (res.ok) {
      resetCreateWizard();
    } else {
      setCError(res.error);
    }
  };

  const handleRedeemSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = redeemCircleInvite(inviteCodeInput);
    setRedeemFeedback({ ok: res.ok, message: res.message });
    if (res.ok) {
      setInviteCodeInput('');
    }
  };

  return (
    <PageMotionShell motionKey="my-circles" combo="deckLift" className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-forest-ink">My Circles &amp; Invitations</h1>
          <p className="text-sm text-forest-ink/70 mt-1">
            Found a new rule-bound circle, redeem a single-use invite code, or open an active circle workspace.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            disabled={isWriteBlocked}
            onClick={() => {
              setRedeemFeedback(null);
              setRedeemOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-paper border border-forest/20 text-forest-ink text-xs sm:text-sm font-semibold hover:bg-ivory-warm disabled:opacity-50 cursor-pointer"
          >
            <KeyRound className="w-4 h-4 text-amber-ink" />
            Join via Invite Code
          </button>
          <button
            disabled={isWriteBlocked}
            onClick={() => {
              setWizardStep(1);
              setCreateOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-forest text-paper text-xs sm:text-sm font-semibold hover:bg-forest-mid disabled:opacity-50 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Create New Circle
          </button>
        </div>
      </div>

      {/* Pending Invitations with Live Accept/Decline Animation */}
      <section className="space-y-3">
        <h2 className="font-serif text-xl font-semibold text-forest-ink">Pending Invitations</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <AnimatePresence>
            {state.invitations.map((inv) => (
              <motion.div
                key={inv.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="mc-card rounded-2xl p-5 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-xs font-bold text-amber-ink">{inv.category}</span>
                    <h3 className="font-serif text-xl font-semibold text-forest-ink">{inv.circleName}</h3>
                    <p className="text-xs text-forest-ink/65">Invited by {inv.invitedBy} · {inv.location}</p>
                  </div>
                  <StatusBadge
                    tone={inv.status === 'Accepted' ? 'approved' : inv.status === 'Declined' ? 'neutral' : 'warn'}
                  >
                    {inv.status}
                  </StatusBadge>
                </div>
                <p className="text-xs sm:text-sm text-forest-ink/80 leading-relaxed">{inv.note}</p>
                <div className="flex items-center justify-between pt-2 border-t border-forest/10">
                  <span className="text-xs font-bold tabular-nums text-forest">
                    {formatKES(inv.monthlyDueKES)} / mo target
                  </span>
                  {inv.status === 'Pending' && (
                    <div className="flex gap-2">
                      <button
                        disabled={isWriteBlocked}
                        onClick={() => respondInvitation(inv.id, 'Declined')}
                        className="px-3 py-1.5 rounded-lg border border-forest/20 text-xs font-semibold hover:bg-ivory-warm disabled:opacity-50 cursor-pointer"
                      >
                        Decline
                      </button>
                      <button
                        disabled={isWriteBlocked}
                        onClick={() => respondInvitation(inv.id, 'Accepted')}
                        className="px-3.5 py-1.5 rounded-lg bg-forest text-paper text-xs font-semibold hover:bg-forest-mid disabled:opacity-50 cursor-pointer"
                      >
                        Accept Invite
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </section>

      {/* Active & Archived Circles */}
      <section className="space-y-3">
        <h2 className="font-serif text-xl font-semibold text-forest-ink">Your Circles</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {state.circles.map((circle) => {
            const archived = circle.status === 'Archived';
            return (
              <TactileCard key={circle.id} className="overflow-hidden flex flex-col justify-between">
                <div>
                  <CircleCardBannerArt
                    slug={circle.id}
                    hue={archived ? 'earth' : circle.id === 'kbc' ? 'forest' : 'amber'}
                    code={circle.ruleVersion}
                  />
                  <div className="p-5 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <StatusBadge tone={archived ? 'neutral' : 'approved'}>
                        {archived && <Archive className="w-3 h-3" />}
                        {circle.status}
                      </StatusBadge>
                      <span className="text-xs tabular-nums text-forest-ink/60">{circle.memberCount} members</span>
                    </div>
                    <h3 className="font-serif text-xl font-semibold text-forest-ink">{circle.name}</h3>
                    <p className="text-xs text-forest-ink/75 leading-relaxed">{circle.description}</p>
                  </div>
                </div>
                <div className="px-5 py-3.5 border-t border-forest/10 bg-ivory/50 flex items-center justify-between gap-2">
                  <button
                    onClick={() => openCircleWorkspace(circle.id, 'overview')}
                    className="text-xs font-bold text-forest hover:underline cursor-pointer"
                  >
                    {archived ? 'Inspect Read-Only' : 'Open Circle'} →
                  </button>
                  {!archived && (
                    <button
                      onClick={() => openGovernanceSuite(circle.id, 'overview')}
                      className="px-2.5 py-1 rounded-lg bg-forest text-paper text-xs font-semibold hover:bg-forest-mid cursor-pointer"
                    >
                      Governance
                    </button>
                  )}
                </div>
              </TactileCard>
            );
          })}
        </div>
      </section>

      {/* 3-Step Create Circle Wizard Modal */}
      <ModalDialog
        open={createOpen}
        onClose={resetCreateWizard}
        maxWidth="max-w-2xl"
        title="Found a New MyCircle Group"
        subtitle={`Step ${wizardStep} of 3 · Non-custodial circle with inaugural ${previewRuleCode} constitution.`}
      >
        <form onSubmit={handleFinishCreate} className="space-y-5">
          {/* Interactive Step Indicator */}
          <div className="grid grid-cols-3 gap-2 text-[11px] font-bold">
            {[
              { step: 1 as const, label: '1. Identity & Privacy' },
              { step: 2 as const, label: '2. Non-Custodial Dues' },
              { step: 3 as const, label: '3. Constitution' },
            ].map((s) => {
              const canJump = s.step < wizardStep || (s.step === 2 && cName.trim().length >= 3);
              return (
                <button
                  key={s.step}
                  type="button"
                  disabled={!canJump && s.step !== wizardStep}
                  onClick={() => {
                    if (s.step === wizardStep) return;
                    if (canJump) {
                      setCError(null);
                      setWizardStep(s.step);
                    }
                  }}
                  className={`px-3 py-2.5 rounded-xl border text-center transition-colors flex items-center justify-center gap-1.5 ${
                    wizardStep === s.step
                      ? 'bg-forest text-paper border-forest'
                      : wizardStep > s.step
                        ? 'bg-emerald-50 text-emerald-900 border-emerald-200 hover:bg-emerald-100 cursor-pointer'
                        : 'bg-ivory text-forest-ink/55 border-forest/12'
                  }`}
                >
                  {wizardStep > s.step && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />}
                  <span>{s.label}</span>
                </button>
              );
            })}
          </div>

          {cError && (
            <div className="rounded-xl bg-amber-tint border border-amber/40 px-3.5 py-2.5 text-xs text-forest-ink flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-ink shrink-0 mt-0.5" />
              <span>{cError}</span>
            </div>
          )}

          <AnimatePresence mode="wait">
            {wizardStep === 1 && (
              <motion.div
                key="wizard-step-1"
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={{ duration: 0.16 }}
                className="space-y-3.5"
              >
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-bold uppercase text-forest-ink/70">Circle Name *</label>
                    <span className="text-[11px] font-mono text-forest-ink/55">/circles/{previewSlug}</span>
                  </div>
                  <input
                    required
                    value={cName}
                    onChange={(e) => {
                      setCName(e.target.value);
                      if (cError) setCError(null);
                    }}
                    placeholder="e.g. Karen Solar & Land Cooperative"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-forest/20 text-sm focus:outline-none focus:border-forest"
                  />
                  {cName.length > 0 && cName.trim().length < 3 && (
                    <p className="text-[11px] text-amber-ink mt-1">Enter at least 3 characters to continue.</p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold uppercase text-forest-ink/70 mb-1">
                      Circle Category (Applies Presets)
                    </label>
                    <select
                      value={cType}
                      onChange={(e) => applyCategoryPreset(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl bg-ivory border border-forest/20 text-sm focus:outline-none focus:border-forest"
                    >
                      {Object.keys(CATEGORY_PRESETS).map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                    {CATEGORY_PRESETS[cType] && (
                      <p className="text-[11px] text-forest-ink/60 mt-1">{CATEGORY_PRESETS[cType].hint}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-forest-ink/70 mb-1">
                      Primary Location
                    </label>
                    <input
                      value={cLocation}
                      onChange={(e) => setCLocation(e.target.value)}
                      placeholder="e.g. Westlands, Nairobi"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-forest/20 text-sm focus:outline-none focus:border-forest"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold uppercase text-forest-ink/70 mb-1">
                      Your Per-Circle Profile Name (DEC-08)
                    </label>
                    <input
                      value={cProfileName}
                      onChange={(e) => setCProfileName(e.target.value)}
                      placeholder={activePersona.name}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-forest/20 text-sm focus:outline-none focus:border-forest"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-forest-ink/70 mb-1">
                      Directory Privacy (BR-001)
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setCVisibility('private')}
                        className={`px-3 py-2 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer ${
                          cVisibility === 'private'
                            ? 'bg-forest text-paper border-forest'
                            : 'bg-ivory border-forest/20 text-forest-ink/75'
                        }`}
                      >
                        <Lock className="w-3.5 h-3.5" />
                        Private
                      </button>
                      <button
                        type="button"
                        onClick={() => setCVisibility('discoverable')}
                        className={`px-3 py-2 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer ${
                          cVisibility === 'discoverable'
                            ? 'bg-forest text-paper border-forest'
                            : 'bg-ivory border-forest/20 text-forest-ink/75'
                        }`}
                      >
                        <Globe className="w-3.5 h-3.5" />
                        Discoverable
                      </button>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-forest-ink/70 mb-1">
                    Mandate &amp; Purpose
                  </label>
                  <textarea
                    rows={2}
                    value={cDescription}
                    onChange={(e) => setCDescription(e.target.value)}
                    placeholder="Briefly describe your circle's savings objective or community solidarity mission..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-forest/20 text-sm focus:outline-none focus:border-forest"
                  />
                </div>
              </motion.div>
            )}

            {wizardStep === 2 && (
              <motion.div
                key="wizard-step-2"
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={{ duration: 0.16 }}
                className="space-y-4"
              >
                <div className="rounded-xl bg-amber-tint/60 border border-amber/30 p-3.5 text-xs text-forest-ink flex items-start gap-2.5">
                  <Landmark className="w-4 h-4 text-amber-ink shrink-0 mt-0.5" />
                  <div>
                    <strong>Non-Custodial Principle:</strong> MyCircle never holds funds. Members remit directly to your circle’s own bank or Paybill and declare external reference codes for Treasurer reconciliation.
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-forest-ink/70 mb-1.5">
                    Target Contribution Amount (KES)
                  </label>
                  <div className="flex flex-wrap gap-1.5 mb-2">
                    {['2000', '5000', '10000', '25000', '50000'].map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setCMonthlyDue(amt)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border tabular-nums cursor-pointer ${
                          cMonthlyDue === amt
                            ? 'bg-forest text-paper border-forest'
                            : 'bg-ivory border-forest/15 text-forest-ink/80 hover:border-forest/40'
                        }`}
                      >
                        KES {Number(amt).toLocaleString()}
                      </button>
                    ))}
                  </div>
                  <input
                    type="number"
                    min={0}
                    step={500}
                    value={cMonthlyDue}
                    onChange={(e) => setCMonthlyDue(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-forest/20 text-sm tabular-nums focus:outline-none focus:border-forest"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold uppercase text-forest-ink/70 mb-1">
                      Contribution Cadence
                    </label>
                    <select
                      value={cCadence}
                      onChange={(e) => setCCadence(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl bg-ivory border border-forest/20 text-sm focus:outline-none focus:border-forest"
                    >
                      <option value="Monthly">Monthly</option>
                      <option value="Bi-weekly">Bi-weekly</option>
                      <option value="Quarterly">Quarterly</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-forest-ink/70 mb-1">
                      External Paybill / Bank Ref (Optional)
                    </label>
                    <input
                      value={cPaybillRef}
                      onChange={(e) => setCPaybillRef(e.target.value)}
                      placeholder="e.g. Paybill 522522 · Acct KBC"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-forest/20 text-sm focus:outline-none focus:border-forest"
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {wizardStep === 3 && (
              <motion.div
                key="wizard-step-3"
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={{ duration: 0.16 }}
                className="space-y-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-xs font-bold uppercase text-forest-ink/70">
                        Constitutional Quorum
                      </label>
                      <span className="text-xs font-bold tabular-nums text-forest">{cQuorum}%</span>
                    </div>
                    <input
                      type="range"
                      min={30}
                      max={95}
                      step={5}
                      value={cQuorum}
                      onChange={(e) => setCQuorum(e.target.value)}
                      className="w-full accent-forest cursor-pointer"
                    />
                    <div className="flex gap-1.5 mt-1.5">
                      {['50', '60', '67', '75'].map((q) => (
                        <button
                          key={q}
                          type="button"
                          onClick={() => setCQuorum(q)}
                          className={`px-2 py-1 rounded text-[11px] font-semibold border cursor-pointer ${
                            cQuorum === q
                              ? 'bg-forest text-paper border-forest'
                              : 'bg-ivory border-forest/15 text-forest-ink/75'
                          }`}
                        >
                          {q}%
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-forest-ink/70 mb-1">
                      Secret Ballot Threshold (KES)
                    </label>
                    <input
                      type="number"
                      min={10000}
                      step={10000}
                      value={cSecretCap}
                      onChange={(e) => setCSecretCap(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl bg-ivory border border-forest/20 text-sm tabular-nums focus:outline-none focus:border-forest"
                    />
                    <div className="flex gap-1.5 mt-1.5">
                      {[
                        { val: '100000', label: '100K' },
                        { val: '250000', label: '250K' },
                        { val: '500000', label: '500K' },
                      ].map((t) => (
                        <button
                          key={t.val}
                          type="button"
                          onClick={() => setCSecretCap(t.val)}
                          className={`px-2 py-1 rounded text-[11px] font-semibold border cursor-pointer ${
                            cSecretCap === t.val
                              ? 'bg-forest text-paper border-forest'
                              : 'bg-ivory border-forest/15 text-forest-ink/75'
                          }`}
                        >
                          KES {t.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold uppercase text-forest-ink/70 mb-1">
                      Sitting Notice Period
                    </label>
                    <div className="grid grid-cols-3 gap-1.5">
                      {[7, 14, 21].map((d) => (
                        <button
                          key={d}
                          type="button"
                          onClick={() => setCNoticeDays(d)}
                          className={`py-2 rounded-xl border text-xs font-semibold cursor-pointer ${
                            cNoticeDays === d
                              ? 'bg-forest text-paper border-forest'
                              : 'bg-ivory border-forest/20 text-forest-ink/75'
                          }`}
                        >
                          {d} days
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-forest-ink/70 mb-1">
                      Ordinary / Special Majority
                    </label>
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() => setCMajorityMode('standard')}
                        className={`py-2 rounded-xl border text-xs font-semibold cursor-pointer ${
                          cMajorityMode === 'standard'
                            ? 'bg-forest text-paper border-forest'
                            : 'bg-ivory border-forest/20 text-forest-ink/75'
                        }`}
                      >
                        51% / 67%
                      </button>
                      <button
                        type="button"
                        onClick={() => setCMajorityMode('strict')}
                        className={`py-2 rounded-xl border text-xs font-semibold cursor-pointer ${
                          cMajorityMode === 'strict'
                            ? 'bg-forest text-paper border-forest'
                            : 'bg-ivory border-forest/20 text-forest-ink/75'
                        }`}
                      >
                        50% / 75%
                      </button>
                    </div>
                  </div>
                </div>

                {/* Live Inaugural Charter Card */}
                <div className="rounded-2xl bg-forest-deep text-paper p-4 space-y-2 border border-amber/30">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-mono uppercase tracking-wider text-amber">
                      {previewRuleCode} · Inaugural Charter
                    </span>
                    <StatusBadge tone={cVisibility === 'discoverable' ? 'approved' : 'amber'}>
                      {cVisibility === 'discoverable' ? 'Discoverable' : 'Private / Invite-Only'}
                    </StatusBadge>
                  </div>
                  <div className="font-serif text-lg font-semibold">
                    {cName.trim() || '(Enter circle name in Step 1)'}
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] text-paper/80 pt-1 border-t border-paper/15">
                    <div>
                      <span className="block text-paper/55">Founder Profile</span>
                      <strong>{cProfileName.trim() || activePersona.name}</strong>
                    </div>
                    <div>
                      <span className="block text-paper/55">Dues Target</span>
                      <strong className="tabular-nums">
                        {formatKES(Number(cMonthlyDue) || 0)} / {cCadence}
                      </strong>
                    </div>
                    <div>
                      <span className="block text-paper/55">Quorum &amp; Notice</span>
                      <strong className="tabular-nums">
                        {cQuorum}% · {cNoticeDays}d
                      </strong>
                    </div>
                    <div>
                      <span className="block text-paper/55">Secret Ballot</span>
                      <strong className="tabular-nums">&gt; {formatKES(Number(cSecretCap) || 0)}</strong>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex items-center justify-between pt-3 border-t border-forest/10">
            {wizardStep > 1 ? (
              <button
                type="button"
                disabled={cSubmitting}
                onClick={() => {
                  setCError(null);
                  setWizardStep((s) => (s === 3 ? 2 : 1));
                }}
                className="px-4 py-2 rounded-xl border border-forest/20 text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                ← Back
              </button>
            ) : (
              <button
                type="button"
                disabled={cSubmitting}
                onClick={resetCreateWizard}
                className="px-4 py-2 rounded-xl border border-forest/20 text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
            )}

            {wizardStep < 3 ? (
              <button
                type="button"
                disabled={wizardStep === 1 && cName.trim().length < 3}
                onClick={() => {
                  setCError(null);
                  setWizardStep((s) => (s === 1 ? 2 : 3));
                }}
                className="px-5 py-2.5 rounded-xl bg-forest text-paper text-xs font-semibold hover:bg-forest-mid disabled:opacity-45 cursor-pointer"
              >
                Continue →
              </button>
            ) : (
              <button
                type="submit"
                disabled={cName.trim().length < 3 || cSubmitting}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-forest text-paper text-xs font-semibold hover:bg-forest-mid disabled:opacity-45 cursor-pointer"
              >
                {cSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                {cSubmitting ? 'Founding Circle...' : 'Found Circle & Ratify Constitution'}
              </button>
            )}
          </div>
        </form>
      </ModalDialog>

      {/* Redeem Single-Use Invite Code Modal (Invitation Integrity Safeguard 1) */}
      <ModalDialog
        open={redeemOpen}
        onClose={() => setRedeemOpen(false)}
        title="Redeem Single-Use Circle Invite Code"
        subtitle="Enforces expiry, revocation, single-use replay protection, duplicate-membership block, and officer authority ceiling."
      >
        <form onSubmit={handleRedeemSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase text-forest-ink/70 mb-1">
              Invitation Code *
            </label>
            <input
              required
              value={inviteCodeInput}
              onChange={(e) => {
                setInviteCodeInput(e.target.value.toUpperCase());
                setRedeemFeedback(null);
              }}
              placeholder="e.g. INV-RAC-5218"
              className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-forest/20 text-sm font-mono uppercase tracking-wider"
            />
          </div>

          {/* Evaluator Quick-Fill Test Codes */}
          <div className="rounded-xl bg-ivory border border-forest/12 p-3 space-y-2 text-[11px]">
            <div className="font-bold text-forest-ink">Quick-Test Integrity Scenarios (click to fill):</div>
            <div className="flex flex-wrap gap-1.5">
              {state.circleInviteCodes.slice(0, 6).map((ic) => (
                <button
                  key={ic.id}
                  type="button"
                  onClick={() => {
                    setInviteCodeInput(ic.code);
                    setRedeemFeedback(null);
                  }}
                  className="px-2 py-1 rounded-md bg-paper border border-forest/15 hover:border-forest font-mono text-[11px] text-forest-ink cursor-pointer"
                  title={`${ic.circleName} (${ic.assignedRole}) — Status: ${ic.status}`}
                >
                  {ic.code}{' '}
                  <span className="font-sans text-[10px] text-forest-ink/60">({ic.status})</span>
                </button>
              ))}
            </div>
          </div>

          {redeemFeedback && (
            <div
              className={`rounded-xl p-3 text-xs flex items-start gap-2 border ${
                redeemFeedback.ok
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-amber-tint border-amber/40 text-forest-ink'
              }`}
            >
              {redeemFeedback.ok ? (
                <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
              ) : (
                <ShieldAlert className="w-4 h-4 text-amber-ink shrink-0 mt-0.5" />
              )}
              <span>{redeemFeedback.message}</span>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setRedeemOpen(false)}
              className="px-4 py-2 rounded-xl border border-forest/20 text-xs font-semibold cursor-pointer"
            >
              Close
            </button>
            <button
              type="submit"
              disabled={!inviteCodeInput.trim()}
              className="px-5 py-2 rounded-xl bg-forest text-paper text-xs font-semibold hover:bg-forest-mid disabled:opacity-50 cursor-pointer"
            >
              Verify &amp; Redeem Code
            </button>
          </div>
        </form>
      </ModalDialog>
    </PageMotionShell>
  );
}

export function MemberMyMoneyView() {
  const { state, activePersona, submitContribution, isWriteBlocked } = useApp();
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
          <h1 className="font-serif text-3xl font-semibold text-forest-ink">My Money (Non-Custodial)</h1>
          <p className="text-sm text-forest-ink/70 mt-1">
            Declare external M-Pesa Paybill or Bank EFT transfers. MyCircle never holds funds or verifies live bank rails.
          </p>
        </div>
        <button
          disabled={isWriteBlocked}
          onClick={() => setDeclareOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-forest text-paper text-sm font-semibold hover:bg-forest-mid disabled:opacity-50 self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Submit Payment Declaration
        </button>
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

export function MemberFinancialPassportView() {
  const { state, activePersona, updateState, createPassportShare, revokePassportShare, isWriteBlocked } = useApp();
  const [recipient, setRecipient] = useState('');
  const [purpose, setPurpose] = useState('');
  const cats = state.privacy.passportCategories;

  const toggleCat = (key: keyof typeof cats) => {
    updateState((prev) => ({
      ...prev,
      privacy: {
        ...prev.privacy,
        passportCategories: {
          ...prev.privacy.passportCategories,
          [key]: !prev.privacy.passportCategories[key],
        },
      },
    }));
  };

  const handleShare = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recipient.trim()) return;
    createPassportShare(recipient.trim(), purpose.trim() || 'Standing & Savings Verification');
    setRecipient('');
    setPurpose('');
  };

  return (
    <PageMotionShell motionKey="passport" combo="scaleSoft" className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-forest-ink">Financial Passport</h1>
        <p className="text-sm text-forest-ink/70 mt-1">
          Toggle which categories appear in your verifiable standing credential, then issue time-limited revocable share tokens.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Live Category Toggles + Create Share */}
        <div className="lg:col-span-5 space-y-5">
          <div className="mc-card rounded-2xl p-5 space-y-3">
            <h2 className="font-serif text-xl font-semibold text-forest-ink">Live Visibility Categories</h2>
            <p className="text-xs text-forest-ink/65">Watch the Passport credential update immediately as you toggle.</p>
            {(
              [
                { key: 'contributions', label: 'Contribution Consistency', desc: '48-month non-custodial saving cadence' },
                { key: 'loanStanding', label: 'Loan Repayment Standing', desc: 'Zero defaults & guarantor track record' },
                { key: 'attendance', label: 'Governance Attendance', desc: '96% verified sitting participation' },
                { key: 'roles', label: 'Elected Officer Roles', desc: 'Treasurer · Kilimani Builders Collective' },
              ] as { key: keyof typeof cats; label: string; desc: string }[]
            ).map((item) => (
              <label
                key={item.key}
                className="flex items-start justify-between gap-3 p-3 rounded-xl bg-ivory border border-forest/10 cursor-pointer"
              >
                <div>
                  <span className="text-sm font-semibold text-forest-ink block">{item.label}</span>
                  <span className="text-xs text-forest-ink/65">{item.desc}</span>
                </div>
                <input
                  type="checkbox"
                  checked={cats[item.key]}
                  onChange={() => toggleCat(item.key)}
                  className="mt-1 w-4 h-4 accent-forest cursor-pointer"
                />
              </label>
            ))}
          </div>

          <form onSubmit={handleShare} className="mc-card rounded-2xl p-5 space-y-3">
            <h2 className="font-serif text-xl font-semibold text-forest-ink">Issue Revocable Share</h2>
            <input
              required
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              placeholder="Recipient (e.g. KCB SME Desk, New Circle Panel)"
              className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-forest/20 text-sm"
            />
            <input
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              placeholder="Purpose (e.g. Equipment lease character check)"
              className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-forest/20 text-sm"
            />
            <button
              type="submit"
              disabled={isWriteBlocked}
              className="w-full py-2.5 rounded-xl bg-forest text-paper text-sm font-semibold hover:bg-forest-mid disabled:opacity-50 cursor-pointer"
            >
              Generate 30-Day Share Token
            </button>
          </form>
        </div>

        {/* Live Animated Passport Credential Card */}
        <div className="lg:col-span-7 space-y-5">
          <div className="mc-card-passport rounded-3xl p-6 sm:p-8 text-paper relative overflow-hidden">
            <CeremonialBackdropSVG />
            <div className="relative z-10 space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-amber/30 pb-4">
                <div>
                  <span className="text-[11px] font-mono uppercase tracking-[0.18em] text-amber font-bold">
                    MYCIRCLE FINANCIAL PASSPORT · LIVE PREVIEW
                  </span>
                  <h2 className="font-serif text-2xl sm:text-3xl font-semibold mt-1">{activePersona.name}</h2>
                  <p className="text-xs text-paper/75">{activePersona.location} · Member since {activePersona.memberSince}</p>
                </div>
                <div className="w-11 h-11 rounded-2xl bg-amber/20 border border-amber/50 flex items-center justify-center text-amber">
                  <Award className="w-6 h-6" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <AnimatePresence initial={false}>
                  {cats.contributions && (
                    <motion.div
                      key="cat-contrib"
                      layout
                      initial={{ opacity: 0, scale: 0.94 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.92 }}
                      className="rounded-xl bg-forest-ink/45 border border-paper/15 p-4"
                    >
                      <p className="text-[11px] uppercase tracking-wider text-amber font-bold">Contribution Standing</p>
                      <p className="text-xl font-bold tabular-nums mt-1">48 / 50 Months</p>
                      <p className="text-xs text-paper/75 mt-0.5">96% on-time external declarations</p>
                    </motion.div>
                  )}
                  {cats.loanStanding && (
                    <motion.div
                      key="cat-loans"
                      layout
                      initial={{ opacity: 0, scale: 0.94 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.92 }}
                      className="rounded-xl bg-forest-ink/45 border border-paper/15 p-4"
                    >
                      <p className="text-[11px] uppercase tracking-wider text-amber font-bold">Loan Repayment</p>
                      <p className="text-xl font-bold mt-1">Zero Arrears</p>
                      <p className="text-xs text-paper/75 mt-0.5">2 completed facilities · 1 active on-schedule</p>
                    </motion.div>
                  )}
                  {cats.attendance && (
                    <motion.div
                      key="cat-att"
                      layout
                      initial={{ opacity: 0, scale: 0.94 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.92 }}
                      className="rounded-xl bg-forest-ink/45 border border-paper/15 p-4"
                    >
                      <p className="text-[11px] uppercase tracking-wider text-amber font-bold">Sitting Attendance</p>
                      <p className="text-xl font-bold tabular-nums mt-1">92% Verified</p>
                      <p className="text-xs text-paper/75 mt-0.5">Across 2 active Kenyan circles</p>
                    </motion.div>
                  )}
                  {cats.roles && (
                    <motion.div
                      key="cat-roles"
                      layout
                      initial={{ opacity: 0, scale: 0.94 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.92 }}
                      className="rounded-xl bg-forest-ink/45 border border-paper/15 p-4"
                    >
                      <p className="text-[11px] uppercase tracking-wider text-amber font-bold">Trusted Officer Roles</p>
                      <p className="text-base font-bold mt-1">Elected Treasurer</p>
                      <p className="text-xs text-paper/75 mt-0.5">Kilimani Builders Collective (2024–2026)</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="pt-3 border-t border-paper/15 flex flex-wrap items-center justify-between gap-2 text-[11px] text-paper/70">
                <span className="inline-flex items-center gap-1.5"><Lock className="w-3.5 h-3.5 text-amber" /> Non-custodial standing summary · Private welfare excluded</span>
                <span className="font-mono">EAT VERIFIED SAMPLE</span>
              </div>
            </div>
          </div>

          {/* Active & Revoked Shares Table */}
          <div className="mc-card rounded-2xl p-5 space-y-3">
            <h3 className="font-serif text-xl font-semibold text-forest-ink">Issued Passport Shares</h3>
            <div className="space-y-2.5">
              {state.passportShares.map((share) => (
                <div
                  key={share.id}
                  className="p-3.5 rounded-xl bg-ivory border border-forest/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-forest-ink">{share.recipient}</span>
                      <StatusBadge tone={share.status === 'Active' ? 'approved' : 'neutral'}>{share.status}</StatusBadge>
                    </div>
                    <p className="text-xs text-forest-ink/70">{share.purpose}</p>
                    <p className="text-[11px] font-mono text-forest-ink/60">
                      Token: {share.tokenCode} · Expires {share.expiresAt} · Fields: {share.categories.join(', ')}
                    </p>
                  </div>
                  {share.status === 'Active' && (
                    <button
                      onClick={() => revokePassportShare(share.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-status-danger-bg text-status-danger-ink text-xs font-bold hover:opacity-85 self-start sm:self-center cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Revoke
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </PageMotionShell>
  );
}
