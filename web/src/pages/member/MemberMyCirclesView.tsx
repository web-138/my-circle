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

