import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Brain,
  Briefcase,
  CheckCircle2,
  HeartHandshake,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AUDIENCE_SOLUTIONS } from '../../data/seedData';
import { EXP_HOW_STAGES, EXP_PILLARS } from '../../data/publicExpData';
import {
  CascadeItem,
  PageMotionShell,
  SlidingTabBar,
  SpotlightTiltCard,
  StaggerCascade,
  useReducedMotionState,
} from '../../components/ui/MotionPrimitives';
import { IntegrityBadge, StatusBadge } from '../../components/ui/Primitives';
import { CommunityAnchorArtSVG } from '../../components/ui/EditorialArt';

const PILLAR_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  money: Wallet,
  community: HeartHandshake,
  opportunity: Briefcase,
  trust: ShieldCheck,
  intelligence: Brain,
};

export function PublicHowItWorks() {
  const { enterMemberWorkspace, openGovernanceSuite } = useApp();

  return (
    <PageMotionShell motionKey="how-it-works" combo="slideLeft" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="max-w-3xl mb-12 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <IntegrityBadge classification="Confirmed Direction" />
          <span className="text-xs font-bold uppercase tracking-[0.14em] text-amber-ink">
            Five-Stage Connected Journey
          </span>
        </div>
        <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-forest-ink">
          Five calm stages from first sign-in to lasting institutional record.
        </h1>
        <p className="text-base text-forest-ink/75 leading-relaxed">
          Every stage connects member dignity, non-custodial money clarity, and Spec 04 rule-bound governance.
        </p>
      </div>

      <StaggerCascade className="space-y-5">
        {EXP_HOW_STAGES.map((s) => (
          <CascadeItem key={s.id} combo="slideLeft">
            <SpotlightTiltCard className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-2 flex md:flex-col items-center md:items-start gap-3">
                <span className="font-serif text-4xl sm:text-5xl font-semibold text-amber">{s.num}</span>
                <IntegrityBadge classification={s.classification} />
              </div>
              <div className="md:col-span-6 space-y-2">
                <h2 className="font-serif text-2xl font-semibold text-forest-ink">
                  {s.title} — {s.subtitle}
                </h2>
                <p className="text-sm sm:text-base text-forest-ink/75 leading-relaxed">{s.description}</p>
                <div className="flex flex-wrap gap-1.5 pt-2">
                  {s.deliverables.map((del) => (
                    <StatusBadge key={del} tone="approved">
                      {del}
                    </StatusBadge>
                  ))}
                </div>
              </div>
              <div className="md:col-span-4 rounded-xl bg-ivory-warm/80 border border-forest/12 p-4 space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-forest">{s.previewHeader}</p>
                {s.previewLines.map((line) => (
                  <div key={line.label} className="text-xs border-b last:border-b-0 border-forest/10 pb-1.5 last:pb-0">
                    <span className="font-semibold text-forest-ink block">{line.label}</span>
                    <span className="text-forest-ink/72">{line.value}</span>
                  </div>
                ))}
              </div>
            </SpotlightTiltCard>
          </CascadeItem>
        ))}
      </StaggerCascade>

      <div className="mt-10 flex flex-wrap gap-3">
        <button
          onClick={() => enterMemberWorkspace('home')}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-forest text-paper font-semibold text-sm hover:bg-forest-mid cursor-pointer"
        >
          Try Member Workspace <ArrowRight className="w-4 h-4" />
        </button>
        <button
          onClick={() => openGovernanceSuite('kbc', 'overview')}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-paper border border-forest/20 font-semibold text-sm cursor-pointer"
        >
          Try Governance Suite
        </button>
      </div>
    </PageMotionShell>
  );
}

export function PublicFeatures() {
  const { enterMemberWorkspace, openCircleWorkspace, openGovernanceSuite } = useApp();
  const reduced = useReducedMotionState();
  const [activePillar, setActivePillar] = useState(EXP_PILLARS[0].id);

  const pillar = EXP_PILLARS.find((p) => p.id === activePillar) ?? EXP_PILLARS[0];
  const Icon = PILLAR_ICONS[pillar.id] ?? ShieldCheck;

  const launchTarget = () => {
    if (pillar.id === 'money') enterMemberWorkspace('my-money');
    else if (pillar.id === 'community') openCircleWorkspace('uwg', 'welfare');
    else if (pillar.id === 'opportunity') enterMemberWorkspace('opportunities');
    else if (pillar.id === 'intelligence') openGovernanceSuite('kbc', 'resolutions');
    else openGovernanceSuite('kbc', 'overview');
  };

  return (
    <PageMotionShell motionKey="features" combo="rise" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="max-w-3xl mb-8 space-y-2">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-amber-ink">Five Integrated Pillars</p>
        <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-forest-ink">
          Money, Community, Opportunity, Trust &amp; Intelligence.
        </h1>
        <p className="text-base text-forest-ink/75">
          Select any pillar below to inspect its architectural classification, concrete capabilities, and live workspace flow.
        </p>
      </div>

      <div className="mb-8">
        <SlidingTabBar
          layoutGroup="public-pillars"
          active={activePillar}
          onChange={setActivePillar}
          tabs={EXP_PILLARS.map((p) => ({
            id: p.id,
            label: `${p.num} ${p.name}${p.isHumanAnchor ? ' (Anchor)' : ''}`,
          }))}
        />
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={pillar.id}
          initial={reduced ? { opacity: 1 } : { opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, x: -12 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="mc-card rounded-3xl p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
        >
          <div className="lg:col-span-6 space-y-5">
            <div className="flex flex-wrap items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-forest text-amber flex items-center justify-center">
                <Icon className="w-6 h-6" />
              </div>
              <IntegrityBadge classification={pillar.classification} />
              {pillar.isHumanAnchor && <StatusBadge tone="amber">Human Anchor</StatusBadge>}
            </div>
            <h2 className="font-serif text-3xl font-semibold text-forest-ink">{pillar.headline}</h2>
            <p className="text-base text-forest-ink/75 leading-relaxed">{pillar.purpose}</p>
            {pillar.isHumanAnchor && <CommunityAnchorArtSVG />}
            <button
              onClick={launchTarget}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-forest text-paper font-semibold text-sm hover:bg-forest-mid cursor-pointer"
            >
              Inspect {pillar.name} in Live Demo
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          <div className="lg:col-span-6 space-y-4">
            <div className="rounded-2xl bg-ivory border border-forest/12 p-6 space-y-3.5">
              <p className="text-xs font-bold uppercase tracking-wider text-amber-ink">Concrete Capabilities</p>
              {pillar.capabilities.map((cap) => (
                <div key={cap} className="flex items-start gap-3 text-sm text-forest-ink/85">
                  <CheckCircle2 className="w-4 h-4 text-forest shrink-0 mt-0.5" />
                  <span>{cap}</span>
                </div>
              ))}
            </div>
            <div className="rounded-2xl bg-ivory-warm/80 border border-forest/12 p-5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-forest-ink/60 mb-2.5">
                {pillar.previewTitle}
              </p>
              <div className="divide-y divide-forest/10">
                {pillar.previewRows.map((row) => (
                  <div key={row.label} className="py-2 flex items-center justify-between gap-2 text-xs sm:text-sm">
                    <span className="font-medium text-forest-ink">{row.label}</span>
                    <span className="font-mono font-bold text-forest">{row.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </PageMotionShell>
  );
}

export function PublicSolutions({ initialAudience }: { initialAudience?: string }) {
  const { navigatePublic, enterMemberWorkspace } = useApp();
  const audienceKeys = Object.keys(AUDIENCE_SOLUTIONS);
  const normalizedSlug = initialAudience === 'cooperatives' ? 'organisations' : initialAudience;
  const activeKey = normalizedSlug && AUDIENCE_SOLUTIONS[normalizedSlug] ? normalizedSlug : 'chamas';
  const current = AUDIENCE_SOLUTIONS[activeKey];
  const [roleIdx, setRoleIdx] = useState(0);

  const safeRoleIdx = roleIdx < current.roleTabs.length ? roleIdx : 0;
  const activeRole = current.roleTabs[safeRoleIdx];

  return (
    <PageMotionShell motionKey={`sol-${activeKey}`} combo="deckLift" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="max-w-3xl space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <IntegrityBadge classification={activeKey === 'organisations' ? 'Planned Architecture' : 'Confirmed Direction'} />
          <span className="text-xs font-bold uppercase tracking-[0.14em] text-amber-ink">
            Solutions by Group Structure
          </span>
        </div>
        <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-forest-ink">
          {current.name}
        </h1>
        <p className="text-base text-forest-ink/75">{current.tagline}</p>
      </div>

      {/* Audience Selector Tabs */}
      <SlidingTabBar
        layoutGroup="solutions-aud"
        active={activeKey}
        onChange={(k) => {
          setRoleIdx(0);
          navigatePublic(`/solutions/${k}`);
        }}
        tabs={audienceKeys.map((k) => ({ id: k, label: AUDIENCE_SOLUTIONS[k].shortTitle }))}
      />

      {/* Main Audience Detail Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <SpotlightTiltCard className="lg:col-span-7 p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge tone="forest">{current.idealSize}</StatusBadge>
            <StatusBadge tone="amber">Non-Custodial Ready</StatusBadge>
          </div>
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-forest-ink/60 mb-1.5">Common Friction</h2>
            <p className="text-base font-medium text-forest-ink">{current.keyChallenge}</p>
          </div>
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-forest-ink/60 mb-3">How MyCircle Solves It</h2>
            <ul className="space-y-3">
              {current.howMyCircleHelps.map((h) => (
                <li key={h} className="flex items-start gap-2.5 text-sm text-forest-ink/85">
                  <CheckCircle2 className="w-4 h-4 text-forest shrink-0 mt-0.5" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            {current.metrics.map((m) => (
              <div key={m.label} className="rounded-xl bg-ivory p-3.5 border border-forest/10">
                <p className="text-[11px] font-bold uppercase text-forest-ink/60">{m.label}</p>
                <p className="text-sm font-bold text-forest mt-1">{m.value}</p>
              </div>
            ))}
          </div>
        </SpotlightTiltCard>

        {/* Interactive Role Tabs */}
        <div className="lg:col-span-5 mc-card rounded-3xl p-6 sm:p-8 bg-ivory/70 flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <h2 className="font-serif text-2xl font-semibold text-forest-ink">Experience by Role</h2>
            <div className="flex flex-wrap gap-1.5">
              {current.roleTabs.map((rt, idx) => (
                <button
                  key={rt.role}
                  onClick={() => setRoleIdx(idx)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    safeRoleIdx === idx
                      ? 'bg-forest text-paper'
                      : 'bg-paper border border-forest/15 text-forest-ink/75 hover:border-forest/35'
                  }`}
                >
                  {rt.role}
                </button>
              ))}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={`${activeKey}-${activeRole.role}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="space-y-3 pt-1"
              >
                <p className="text-sm text-forest-ink/85 leading-relaxed">{activeRole.summary}</p>
                <ul className="space-y-2">
                  {activeRole.actions.map((act) => (
                    <li
                      key={act}
                      className="px-3.5 py-2.5 rounded-xl bg-paper border border-forest/10 text-xs sm:text-sm font-semibold text-forest-ink flex items-center gap-2"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-amber shrink-0" />
                      {act}
                    </li>
                  ))}
                </ul>
              </motion.div>
            </AnimatePresence>
          </div>

          <button
            onClick={() => enterMemberWorkspace('home')}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-forest text-paper text-sm font-semibold hover:bg-forest-mid cursor-pointer"
          >
            Launch Live Demo Workspace <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Comparison Matrix */}
      <div className="mc-card rounded-2xl overflow-hidden">
        <div className="px-6 py-4 bg-ivory-warm border-b border-forest/10">
          <h3 className="font-serif text-xl font-semibold text-forest-ink">Capability Comparison Across Circle Models</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-forest/10 bg-ivory/60 text-forest-ink/70">
                <th className="py-3 px-4 font-bold">Capability</th>
                <th className="py-3 px-4 font-bold">Chamas</th>
                <th className="py-3 px-4 font-bold">Investment Clubs</th>
                <th className="py-3 px-4 font-bold">Welfare Groups</th>
                <th className="py-3 px-4 font-bold">Associations / Orgs</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-forest/10">
              <tr>
                <td className="py-3 px-4 font-semibold">Non-Custodial Ledger</td>
                <td className="py-3 px-4">Monthly savings &amp; loans</td>
                <td className="py-3 px-4">Equity calls &amp; tranches</td>
                <td className="py-3 px-4">Household levies</td>
                <td className="py-3 px-4">Annual subscriptions</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-semibold">Secret Ballots &amp; Quorum</td>
                <td className="py-3 px-4">Optional per rule</td>
                <td className="py-3 px-4">Mandatory &gt; KES 500K</td>
                <td className="py-3 px-4">Benevolence policy votes</td>
                <td className="py-3 px-4">Full Election Admin</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-semibold">Confidential Welfare Desk</td>
                <td className="py-3 px-4">Available</td>
                <td className="py-3 px-4">Hardship reserve</td>
                <td className="py-3 px-4">Core Primary Workflow</td>
                <td className="py-3 px-4">Member benevolence</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-semibold">13-Section Locked Minutes</td>
                <td className="py-3 px-4">Standardized monthly</td>
                <td className="py-3 px-4">Audited + Resolutions</td>
                <td className="py-3 px-4">Anonymised aggregate</td>
                <td className="py-3 px-4">Multi-term archive</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </PageMotionShell>
  );
}
