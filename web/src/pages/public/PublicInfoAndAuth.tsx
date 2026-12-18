import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Fingerprint,
  KeyRound,
  Lock,
  Mail,
  Phone,
  Search,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ProgressiveOnboardingStepper } from '../../components/ProgressiveOnboardingStepper';
import { PERSONAS } from '../../data/seedData';
import { PersonaId } from '../../types/mycircle';
import {
  EXP_CREDIBILITY_PHASES,
  EXP_HELP_ARTICLES,
  EXP_HELP_FAQS,
  EXP_TRUST_PILLARS,
} from '../../data/publicExpData';
import {
  AnimatedCounter,
  CascadeItem,
  PageMotionShell,
  SpotlightTiltCard,
  StaggerCascade,
  useReducedMotionState,
} from '../../components/ui/MotionPrimitives';
import { DemoBoundaryNotice, IntegrityBadge, PublicPageHero, StatusBadge } from '../../components/ui/Primitives';
import { CeremonialBackdropSVG } from '../../components/ui/EditorialArt';
import {
  firebaseRegisterEmail,
  firebaseSendPasswordReset,
  firebaseSignInEmail,
  firebaseSignInGoogle,
  isFirebaseConfigured,
} from '../../services/firebase';

export function PublicAbout() {
  const { navigatePublic } = useApp();
  return (
    <PageMotionShell motionKey="about" combo="rise">
      <PublicPageHero
        tone="dark"
        breadcrumb="About"
        kicker="Vision, Purpose & Philosophy"
        title="Dignified digital infrastructure for Kenya’s oldest financial engine: collective trust."
        lead="Across Nairobi, Kiambu, Nakuru, Mombasa, and Kisumu, millions of Kenyans build homes, educate children, and weather family emergencies through chamas, welfare groups, and investment syndicates. MyCircle exists to give these groups calm, lasting institutional memory without ever taking custody of their funds."
        badges={<IntegrityBadge classification="Confirmed Direction" />}
        maxWidth="5xl"
      />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {[
          {
            title: 'Non-Custodial Principle',
            body: 'We believe circles should keep full sovereign control over their own bank accounts and Paybills.',
          },
          {
            title: 'Privacy with Dignity',
            body: 'Confidential medical support, neutral dispute mediation, and secret ballots are isolated by design.',
          },
          {
            title: 'Institutional Continuity',
            body: 'When office bearers rotate every two years, versioned rules and locked minutes stay intact.',
          },
        ].map((card) => (
          <SpotlightTiltCard key={card.title} className="p-6 space-y-2">
            <h2 className="font-serif text-xl font-semibold text-forest-ink">{card.title}</h2>
            <p className="text-sm text-forest-ink/75 leading-relaxed">{card.body}</p>
          </SpotlightTiltCard>
        ))}
      </div>

      <button
        onClick={() => navigatePublic('/trust')}
        className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-forest text-paper font-semibold text-sm cursor-pointer"
      >
        Explore Trust &amp; Safeguards <ArrowRight className="w-4 h-4" />
      </button>
      </div>
    </PageMotionShell>
  );
}

export function PublicTrust() {
  return (
    <PageMotionShell motionKey="trust" combo="scaleSoft">
      <PublicPageHero
        tone="dark"
        breadcrumb="Trust & Safety"
        kicker="Governance, Privacy & Accountability"
        title="Eight structural safeguards—classified with radical honesty."
        lead="Every safeguard below distinguishes confirmed product design from demonstrated client prototypes, planned server-side architecture, and pending legal/regulatory approvals."
        badges={
          <>
            <IntegrityBadge classification="Confirmed Direction" />
            <IntegrityBadge classification="Planned Architecture" />
            <IntegrityBadge classification="Policy Approval Pending" />
          </>
        }
        maxWidth="6xl"
      />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">

      <DemoBoundaryNotice scope="governance" />

      <StaggerCascade className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {EXP_TRUST_PILLARS.map((item) => (
          <CascadeItem key={item.id} combo="rise">
            <SpotlightTiltCard className="h-full p-6 space-y-3">
              <IntegrityBadge classification={item.classification} />
              <h2 className="font-serif text-2xl font-semibold text-forest-ink">{item.title}</h2>
              <p className="text-sm font-semibold text-forest">{item.summary}</p>
              <p className="text-sm text-forest-ink/75 leading-relaxed">{item.detail}</p>
            </SpotlightTiltCard>
          </CascadeItem>
        ))}
      </StaggerCascade>

      {/* Credibility Phases */}
      <div className="mc-card rounded-3xl p-6 sm:p-8 space-y-4">
        <h2 className="font-serif text-2xl font-semibold text-forest-ink">Delivery &amp; Assurance Roadmap</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {EXP_CREDIBILITY_PHASES.map((ph) => (
            <div key={ph.phase} className="p-4 rounded-2xl bg-ivory/85 border border-forest/10 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-bold text-amber-ink uppercase">{ph.phase}</span>
              </div>
              <IntegrityBadge classification={ph.status} />
              <h3 className="font-serif text-base font-semibold text-forest-ink">{ph.title}</h3>
              <p className="text-xs text-forest-ink/75 leading-relaxed">{ph.summary}</p>
            </div>
          ))}
        </div>
      </div>
      </div>
    </PageMotionShell>
  );
}

export function PublicPricing() {
  const { enterMemberWorkspace, navigatePublic } = useApp();
  const [annual, setAnnual] = useState(true);

  const plans = [
    {
      name: 'For Growing Chamas',
      tier: 'Community Circle',
      priceKES: annual ? 1500 : 1900,
      cadence: 'per circle / month',
      highlight: false,
      limits: [
        'Up to 35 active members',
        'Non-custodial contribution & loan ledger',
        'Monthly meetings, RSVP & 13-section minutes',
        'Confidential welfare intake desk',
        'Member Financial Passports included',
      ],
    },
    {
      name: 'For Investment Clubs & Syndicates',
      tier: 'Governance Plus',
      priceKES: annual ? 3900 : 4800,
      cadence: 'per circle / month',
      highlight: true,
      limits: [
        'Up to 150 active members',
        'Full Spec 04 Formal Secret Ballots & Quorum Guardrails',
        'Independent Election Admin & Ceremonial Elections',
        'Resolution-to-Project Bridge & Evidence Vault',
        'Versioned Constitutional Rules (GOV-RULE) + Audit Trail',
      ],
    },
    {
      name: 'For Associations & Established Orgs',
      tier: 'Institutional',
      priceKES: annual ? 9500 : 11500,
      cadence: 'per organisation / month',
      highlight: false,
      limits: [
        'Unlimited members & multi-committee workspaces',
        'Dedicated voluntary mediation & compliance logs',
        'Multi-year read-only circle archival preservation',
        'Priority Kenyan onboarding & secretarial training',
        'Custom governance rule templates',
      ],
    },
  ];

  return (
    <PageMotionShell motionKey="pricing" combo="deckLift">
      <PublicPageHero
        tone="dark"
        breadcrumb="Pricing"
        kicker="Transparent Commercial Alignment"
        title="Flat circle pricing. Zero transaction percentages."
        lead="Because MyCircle is non-custodial, we never take a cut of your members’ savings, levies, or capital calls. Final pilot pricing awaits formal commercial approval."
        badges={<IntegrityBadge classification="Policy Approval Pending" label="Illustrative Pricing · Subject to Pilot Review" />}
        aside={
          <div className="inline-flex items-center gap-2 p-1 rounded-xl bg-paper/10 border border-paper/20">
            <button
              onClick={() => setAnnual(true)}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold cursor-pointer ${
                annual ? 'bg-amber text-forest-ink' : 'text-paper/80 hover:text-paper'
              }`}
            >
              Annual (Save 20%)
            </button>
            <button
              onClick={() => setAnnual(false)}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold cursor-pointer ${
                !annual ? 'bg-amber text-forest-ink' : 'text-paper/80 hover:text-paper'
              }`}
            >
              Monthly
            </button>
          </div>
        }
        maxWidth="7xl"
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {plans.map((plan) => (
          <div
            key={plan.tier}
            className={`rounded-3xl p-6 sm:p-8 flex flex-col justify-between ${
              plan.highlight ? 'mc-card-forest text-paper relative overflow-hidden' : 'mc-card'
            }`}
          >
            {plan.highlight && <CeremonialBackdropSVG />}
            <div className="relative z-10 space-y-5">
              <div>
                <p className={`text-xs font-bold uppercase tracking-wider ${plan.highlight ? 'text-amber' : 'text-amber-ink'}`}>
                  {plan.name}
                </p>
                <h2 className="font-serif text-2xl font-semibold mt-1">{plan.tier}</h2>
              </div>
              <div className="pb-5 border-b border-current/15">
                <AnimatedCounter
                  value={`KES ${plan.priceKES.toLocaleString('en-KE')}`}
                  className="text-3xl sm:text-4xl font-bold block"
                />
                <span className={`block text-xs mt-1 ${plan.highlight ? 'text-paper/75' : 'text-forest-ink/65'}`}>
                  {plan.cadence} · billed {annual ? 'annually' : 'monthly'}
                </span>
              </div>
              <ul className="space-y-2.5 text-sm">
                {plan.limits.map((l) => (
                  <li key={l} className="flex items-start gap-2.5">
                    <CheckCircle2 className={`w-4 h-4 shrink-0 mt-0.5 ${plan.highlight ? 'text-amber' : 'text-forest'}`} />
                    <span className={plan.highlight ? 'text-paper/90' : 'text-forest-ink/85'}>{l}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="relative z-10 pt-8">
              <button
                onClick={() => (plan.highlight ? enterMemberWorkspace('home') : navigatePublic('/register'))}
                className={`w-full py-3 rounded-xl font-bold text-sm transition-colors cursor-pointer ${
                  plan.highlight
                    ? 'bg-amber text-forest-ink hover:bg-amber/90'
                    : 'bg-forest text-paper hover:bg-forest-mid'
                }`}
              >
                {plan.highlight ? 'Try Governance Plus Demo' : 'Start 30-Day Circle Trial'}
              </button>
            </div>
          </div>
        ))}
      </div>
      </div>
    </PageMotionShell>
  );
}

/**
 * Enriched /help Center:
 * Combines all 7 searchable, expandable Prototype Guides (EXP_HELP_ARTICLES)
 * AND the spring-animated FAQ Accordion (EXP_HELP_FAQS).
 */
export function PublicHelp() {
  const reduced = useReducedMotionState();
  const [search, setSearch] = useState('');
  const [openGuideId, setOpenGuideId] = useState<string | null>(EXP_HELP_ARTICLES[0].id);
  const [openFaqId, setOpenFaqId] = useState<string | null>(EXP_HELP_FAQS[0].id);

  const q = search.trim().toLowerCase();

  const filteredGuides = EXP_HELP_ARTICLES.filter(
    (g) =>
      !q ||
      g.title.toLowerCase().includes(q) ||
      g.summary.toLowerCase().includes(q) ||
      g.category.toLowerCase().includes(q) ||
      g.steps.some((s) => s.toLowerCase().includes(q))
  );

  const filteredFaqs = EXP_HELP_FAQS.filter(
    (f) => !q || f.question.toLowerCase().includes(q) || f.answer.toLowerCase().includes(q)
  );

  return (
    <PageMotionShell motionKey="help" combo="rise">
      <PublicPageHero
        tone="dark"
        breadcrumb="Help Centre"
        kicker="Help Centre"
        title="Prototype guides & clear answers on custody, ballots, and privacy."
        lead="Search 7 practical guides and frequently asked questions covering non-custodial M-Pesa reconciliation, secret ballots, minutes locking, and welfare confidentiality."
        badges={<IntegrityBadge classification="Demonstrated Concept" label="7 Prototype Guides + FAQs" />}
        maxWidth="5xl"
      />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">

      {/* Unified Search Input */}
      <div className="relative">
        <Search className="w-4 h-4 text-forest-ink/45 absolute left-4 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search all 7 guides and FAQs (e.g. M-Pesa, quorum, secret ballot, minutes, welfare, passport)..."
          className="w-full pl-11 pr-4 py-3 rounded-2xl bg-paper border border-forest/20 text-sm focus:outline-none focus:border-forest shadow-xs"
        />
      </div>

      {/* Section A: All 7 Expandable Prototype Guides */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-serif text-2xl font-semibold text-forest-ink inline-flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-forest" />
            Prototype Walkthrough Guides ({filteredGuides.length})
          </h2>
        </div>

        <div className="space-y-3">
          {filteredGuides.map((guide) => {
            const isOpen = openGuideId === guide.id;
            return (
              <div key={guide.id} className="mc-card rounded-2xl overflow-hidden">
                <button
                  onClick={() => setOpenGuideId(isOpen ? null : guide.id)}
                  aria-expanded={isOpen}
                  className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 cursor-pointer hover:bg-ivory/50 transition-colors"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-amber-ink">
                        {guide.category} · {guide.readTime}
                      </span>
                      <IntegrityBadge classification={guide.classification} />
                    </div>
                    <h3 className="font-serif text-lg sm:text-xl font-semibold text-forest-ink">
                      {guide.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-forest-ink/70">{guide.summary}</p>
                  </div>
                  <motion.span animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: reduced ? 0 : 0.2 }}>
                    <ChevronDown className="w-5 h-5 text-forest-ink/65 shrink-0" />
                  </motion.span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={reduced ? { opacity: 1 } : { height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
                      transition={{ duration: reduced ? 0 : 0.24 }}
                      className="overflow-hidden"
                    >
                      <ol className="px-5 pb-5 pt-3 space-y-2.5 border-t border-forest/10 bg-ivory/40">
                        {guide.steps.map((step, i) => (
                          <li key={step} className="flex items-start gap-3 text-sm text-forest-ink/85">
                            <span className="w-5 h-5 rounded-full bg-forest text-paper font-mono text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                              {i + 1}
                            </span>
                            <span>{step}</span>
                          </li>
                        ))}
                      </ol>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </section>

      {/* Section B: Frequently Asked Questions Accordion */}
      <section className="space-y-4 pt-4 border-t border-forest/12">
        <h2 className="font-serif text-2xl font-semibold text-forest-ink">
          Frequently Asked Questions ({filteredFaqs.length})
        </h2>

        <div className="space-y-3">
          {filteredFaqs.map((faq) => {
            const isOpen = openFaqId === faq.id;
            return (
              <div key={faq.id} className="mc-card rounded-2xl overflow-hidden">
                <button
                  onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                  className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 cursor-pointer"
                  aria-expanded={isOpen}
                >
                  <div className="space-y-1">
                    <IntegrityBadge classification={faq.classification} />
                    <h3 className="font-serif text-lg sm:text-xl font-semibold text-forest-ink">
                      {faq.question}
                    </h3>
                  </div>
                  <motion.span animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: reduced ? 0 : 0.2 }}>
                    <ChevronDown className="w-5 h-5 text-forest-ink/65 shrink-0" />
                  </motion.span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={reduced ? { opacity: 1 } : { height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
                      transition={{ duration: reduced ? 0 : 0.24 }}
                      className="overflow-hidden"
                    >
                      <div className="px-5 pb-5 pt-2 text-sm text-forest-ink/80 leading-relaxed border-t border-forest/8">
                        {faq.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </section>
      </div>
    </PageMotionShell>
  );
}

export function PublicContact() {
  const { pushToast } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [circleSize, setCircleSize] = useState('15–45 Members');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.includes('@')) return;
    setSent(true);
    pushToast('Message Received (Demo)', 'Our Nairobi onboarding desk responds within 1 business day.', 'success');
  };

  return (
    <PageMotionShell motionKey="contact" combo="slideLeft">
      <PublicPageHero
        tone="dark"
        breadcrumb="Contact"
        kicker="Contact Nairobi Desk"
        title="Talk with our circle onboarding specialists."
        lead="Need help importing historical balances, configuring GOV-RULE templates, or training your Secretary and Treasurer? Reach out below."
        maxWidth="5xl"
      />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-5">
          <h2 className="font-serif text-2xl font-semibold text-forest-ink">Direct Channels</h2>
          <div className="space-y-3 pt-2 text-sm">
            <div className="flex items-center gap-3">
              <Mail className="w-4 h-4 text-forest" />
              <span>support@mycircle.ke</span>
            </div>
            <div className="flex items-center gap-3">
              <Phone className="w-4 h-4 text-forest" />
              <span className="tabular-nums">+254 709 440 200 (Mon–Fri · 08:00–17:00 EAT)</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 mc-card rounded-3xl p-6 sm:p-8">
          {sent ? (
            <div className="py-10 text-center space-y-3">
              <CheckCircle2 className="w-12 h-12 text-forest mx-auto" />
              <h2 className="font-serif text-2xl font-semibold">Thank you, {name}.</h2>
              <p className="text-sm text-forest-ink/75">
                We’ve logged your inquiry for a {circleSize} group and sent a confirmation note to {email}.
              </p>
              <button
                onClick={() => setSent(false)}
                className="mt-2 px-4 py-2 rounded-xl border border-forest/20 text-sm font-semibold cursor-pointer"
              >
                Send Another Inquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-forest-ink/70 mb-1.5">Your Name *</label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Amina Ochieng"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-forest/20 text-sm focus:outline-none focus:border-forest"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-forest-ink/70 mb-1.5">Email Address *</label>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@circle.ke"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-forest/20 text-sm focus:outline-none focus:border-forest"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-forest-ink/70 mb-1.5">Circle Size</label>
                <select
                  value={circleSize}
                  onChange={(e) => setCircleSize(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-forest/20 text-sm focus:outline-none focus:border-forest"
                >
                  <option>Under 15 Members</option>
                  <option>15–45 Members</option>
                  <option>46–150 Members</option>
                  <option>150+ Association / Organisation</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-forest-ink/70 mb-1.5">How Can We Help? *</label>
                <textarea
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us about your circle's meetings, constitution, or onboarding goals..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-forest/20 text-sm focus:outline-none focus:border-forest"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-forest text-paper font-semibold text-sm hover:bg-forest-mid cursor-pointer"
              >
                Send Message to Onboarding Desk
              </button>
            </form>
          )}
        </div>
      </div>
      </div>
    </PageMotionShell>
  );
}

export function PublicAuthPage({ mode }: { mode: 'login' | 'register' | 'forgot-password' }) {
  const {
    navigatePublic,
    enterMemberWorkspace,
    enterGuestMode,
    setExperience,
    simulateSignIn,
    syncFromBackend,
    pushToast,
    state,
  } = useApp();
  const [showOnboardingStepper, setShowOnboardingStepper] = useState(false);
  const [selectedPersona, setSelectedPersona] = useState<PersonaId>(state.activePersonaId);
  const [email, setEmail] = useState(PERSONAS[state.activePersonaId].email);
  const [password, setPassword] = useState('••••••••••••');
  const [fullName, setFullName] = useState('');
  const [enrollPasskey, setEnrollPasskey] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [busyMethod, setBusyMethod] = useState<string | null>(null);
  const firebaseEnabled = isFirebaseConfigured();
  const [useFirebaseAuth, setUseFirebaseAuth] = useState(firebaseEnabled);

  const handleSimulatedMethod = async (method: 'email' | 'google' | 'passkey-preview') => {
    setBusyMethod(method);
    const ok = await simulateSignIn({
      method,
      email,
      personaId: selectedPersona,
      enrollPasskeyPreview: enrollPasskey || method === 'passkey-preview',
    });
    setBusyMethod(null);
    if (ok) {
      if (mode === 'register') {
        setShowOnboardingStepper(true);
      } else {
        enterMemberWorkspace('home');
      }
    }
  };

  const handleFirebaseMethod = async (method: 'email' | 'google') => {
    setBusyMethod(method);
    try {
      const user =
        method === 'google'
          ? await firebaseSignInGoogle()
          : mode === 'register'
            ? await firebaseRegisterEmail(email, password, fullName)
            : await firebaseSignInEmail(email, password);

      const idToken = await user.getIdToken();
      if (typeof window !== 'undefined') {
        window.sessionStorage.setItem('mycircle_firebase_token', idToken);
        window.sessionStorage.setItem('mycircle_firebase_uid', user.uid);
      }

      const ok = await simulateSignIn({
        method,
        email: user.email || email,
        personaId: selectedPersona,
        enrollPasskeyPreview: enrollPasskey,
      });
      if (ok) {
        const me = await syncFromBackend();
        pushToast(
          'Firebase Auth Connected',
          `Signed in via Firebase (${user.email || user.uid}).`,
          'success',
        );
        if (me?.platformRole) {
          setExperience('admin');
        } else if (mode === 'register' || (me && !me.onboardingCompleted && me.onboardingStep && me.onboardingStep !== 'welcome')) {
          setShowOnboardingStepper(true);
        } else {
          enterMemberWorkspace('home');
        }
      }
    } catch (err) {
      pushToast(
        'Firebase Auth Error',
        (err as Error).message || 'Could not complete Firebase authentication.',
        'warning',
      );
    } finally {
      setBusyMethod(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'forgot-password') {
      if (firebaseEnabled && useFirebaseAuth) {
        setBusyMethod('email');
        try {
          await firebaseSendPasswordReset(email);
          setResetSent(true);
          pushToast('Password Reset Sent', `Firebase sent a password reset link to ${email}.`, 'success');
        } catch (err) {
          pushToast('Reset Error', (err as Error).message, 'warning');
        } finally {
          setBusyMethod(null);
        }
        return;
      }
      setResetSent(true);
      pushToast('Reset Link Logged (Simulated)', `Simulated email recovery flow recorded for ${email}.`, 'info');
      return;
    }
    if (firebaseEnabled && useFirebaseAuth) {
      await handleFirebaseMethod('email');
      return;
    }
    await handleSimulatedMethod('email');
  };

  return (
    <PageMotionShell motionKey={`auth-${mode}`} combo="scaleSoft" className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mc-card rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-5 mc-card-forest text-paper p-8 relative overflow-hidden flex flex-col justify-between">
          <CeremonialBackdropSVG />
          <div className="relative z-10 space-y-4">
            <StatusBadge tone="amber">Simulated Demo Auth · Not Live Identity</StatusBadge>
            <h1 className="font-serif text-3xl font-semibold leading-tight">
              {mode === 'login'
                ? 'Welcome back to your circles.'
                : mode === 'register'
                  ? 'Begin your circle’s permanent record.'
                  : 'Recover account access securely.'}
            </h1>
            <p className="text-sm text-paper/80 leading-relaxed">
              This frontend models Firebase Spark-compatible sign-in flows (Email, Google, and Passkey UX preview) without transmitting credentials or requiring Blaze-billed SMS OTP during pilot testing.
            </p>
          </div>
          <div className="relative z-10 pt-8 space-y-2.5 text-xs text-paper/80">
            <p className="flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-amber shrink-0 mt-0.5" />
              <span>Real Firebase Auth &amp; WebAuthn Passkey verification will be wired by the backend team via <code className="font-mono text-amber">AuthKycRepository</code>.</span>
            </p>
            <p className="flex items-start gap-2">
              <Lock className="w-4 h-4 text-amber shrink-0 mt-0.5" />
              <span>Non-custodial financial coordination · Confidential welfare &amp; secret ballots</span>
            </p>
          </div>
        </div>

        <div className="lg:col-span-7 p-6 sm:p-10 bg-paper space-y-5">
          {/* Auth Mode Banner */}
          <div className="rounded-xl bg-amber-tint/75 border border-amber/35 px-4 py-3 text-xs text-forest-ink flex items-start justify-between gap-2.5">
            <div className="flex items-start gap-2.5">
              <ShieldAlert className="w-4 h-4 text-amber-ink shrink-0 mt-0.5" />
              <div>
                {firebaseEnabled && useFirebaseAuth ? (
                  <>
                    <strong>Live Firebase Auth Active:</strong> Authenticating against Firebase project{' '}
                    <code className="font-mono">mycircle-2p</code>. Select a demo persona below for local workspace role context.
                  </>
                ) : (
                  <>
                    <strong>Simulated Authentication Preview:</strong> No passwords, tokens, or real WebAuthn credentials are sent to any server. Choose any demonstration persona below to test role-gated workflows locally.
                  </>
                )}
              </div>
            </div>
            {firebaseEnabled && (
              <button
                type="button"
                onClick={() => setUseFirebaseAuth((v) => !v)}
                className="shrink-0 px-2.5 py-1 rounded-lg bg-paper border border-forest/20 text-[11px] font-semibold text-forest cursor-pointer"
              >
                {useFirebaseAuth ? 'Switch to Demo' : 'Use Firebase'}
              </button>
            )}
          </div>

          {mode === 'forgot-password' && resetSent ? (
            <div className="py-10 text-center space-y-4">
              <CheckCircle2 className="w-12 h-12 text-forest mx-auto" />
              <h2 className="font-serif text-2xl font-semibold">Simulated Recovery Logged</h2>
              <p className="text-sm text-forest-ink/75">
                In production, Firebase Auth sends a password reset link to <strong>{email}</strong> (free on Spark plan).
              </p>
              <button
                onClick={() => navigatePublic('/login')}
                className="px-5 py-2.5 rounded-xl bg-forest text-paper text-sm font-semibold cursor-pointer"
              >
                Return to Sign In
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <h2 className="font-serif text-2xl font-semibold text-forest-ink">
                {mode === 'login' ? 'Simulated Sign In to MyCircle' : mode === 'register' ? 'Create Demo Member Profile' : 'Simulated Password Reset'}
              </h2>

              {mode !== 'forgot-password' && (
                <div>
                  <label className="block text-xs font-bold text-forest-ink/75 mb-1.5">
                    Select Demonstration Persona (Simulated Role Context)
                  </label>
                  <select
                    value={selectedPersona}
                    onChange={(e) => {
                      const pid = e.target.value as PersonaId;
                      setSelectedPersona(pid);
                      setEmail(PERSONAS[pid].email);
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-forest/20 text-sm font-medium focus:outline-none focus:border-forest"
                  >
                    {Object.values(PERSONAS).map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} — {p.rolesByCircle.kbc?.join(', ') || 'Member'}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {mode === 'register' && (
                <div>
                  <label className="block text-xs font-bold text-forest-ink/75 mb-1.5">Display Name *</label>
                  <input
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Amina Ochieng (Demo)"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-forest/20 text-sm focus:outline-none focus:border-forest"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-forest-ink/75 mb-1.5">Email Address *</label>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-forest/20 text-sm focus:outline-none focus:border-forest"
                />
              </div>

              {mode !== 'forgot-password' && (
                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="text-xs font-bold text-forest-ink/75">Password (Demo Placeholder) *</label>
                    {mode === 'login' && (
                      <button
                        type="button"
                        onClick={() => navigatePublic('/forgot-password')}
                        className="text-xs font-semibold text-forest hover:underline cursor-pointer"
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>
                  <input
                    required
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-forest/20 text-sm focus:outline-none focus:border-forest"
                  />
                </div>
              )}

              {mode === 'register' && (
                <label className="flex items-start gap-2.5 p-3 rounded-xl bg-ivory border border-forest/15 text-xs text-forest-ink cursor-pointer">
                  <input
                    type="checkbox"
                    checked={enrollPasskey}
                    onChange={(e) => setEnrollPasskey(e.target.checked)}
                    className="mt-0.5 accent-forest cursor-pointer"
                  />
                  <span>
                    <strong>Enable Passkey Sign-In Preview (Simulated):</strong> Models passwordless WebAuthn enrollment UX; real cryptographic attestation will be wired on the backend server.
                  </span>
                </label>
              )}

              <button
                type="submit"
                disabled={busyMethod !== null}
                className="w-full py-3 rounded-xl bg-forest text-paper font-semibold text-sm hover:bg-forest-mid transition-colors disabled:opacity-50 cursor-pointer"
              >
                {busyMethod === 'email'
                  ? useFirebaseAuth
                    ? 'Authenticating with Firebase...'
                    : 'Simulating Sign-In...'
                  : mode === 'login'
                    ? useFirebaseAuth
                      ? 'Sign In with Email'
                      : 'Simulate Email Sign-In'
                    : mode === 'register'
                      ? useFirebaseAuth
                        ? 'Create Account & Enter Workspace'
                        : 'Create Demo Session & Enter Workspace'
                      : useFirebaseAuth
                        ? 'Send Password Reset Email'
                        : 'Log Simulated Recovery Link'}
              </button>

              {mode !== 'forgot-password' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                  <button
                    type="button"
                    disabled={busyMethod !== null}
                    onClick={() =>
                      firebaseEnabled && useFirebaseAuth
                        ? handleFirebaseMethod('google')
                        : handleSimulatedMethod('google')
                    }
                    className="inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-ivory border border-forest/20 text-forest-ink font-semibold text-xs hover:bg-ivory-warm disabled:opacity-50 cursor-pointer whitespace-nowrap"
                  >
                    <KeyRound className="w-3.5 h-3.5 text-forest" />
                    {useFirebaseAuth ? 'Continue with Google' : 'Google Sign-In (Simulated)'}
                  </button>
                  <button
                    type="button"
                    disabled={busyMethod !== null}
                    onClick={() => handleSimulatedMethod('passkey-preview')}
                    className="inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-amber-tint border border-amber/40 text-amber-ink font-semibold text-xs hover:bg-amber/20 disabled:opacity-50 cursor-pointer whitespace-nowrap"
                  >
                    <Fingerprint className="w-3.5 h-3.5" />
                    Passkey Preview (Simulated)
                  </button>
                </div>
              )}

              <div className="pt-3 space-y-3 text-center text-xs text-forest-ink/70">
                <div>
                  {mode === 'login' ? (
                    <>
                      New to MyCircle?{' '}
                      <button type="button" onClick={() => navigatePublic('/register')} className="font-bold text-forest underline cursor-pointer">
Sign Up
                      </button>
                    </>
                  ) : (
                    <>
Already have an account?{' '}
                      <button type="button" onClick={() => navigatePublic('/login')} className="font-bold text-forest underline cursor-pointer">
                        Sign In
                      </button>
                    </>
                  )}
                </div>
                <div className="pt-2 border-t border-forest/10 grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => enterGuestMode('interactive')}
                    data-testid="continue-as-guest-btn"
                    className="py-2 px-3 rounded-xl bg-ivory border border-forest/20 text-forest-ink font-semibold text-xs hover:border-forest cursor-pointer"
                  >
                    Continue as Guest
                  </button>
                  <button
                    type="button"
                    onClick={() => enterGuestMode('read-only')}
                    data-testid="continue-guest-readonly"
                    className="py-2 px-3 rounded-xl bg-paper border border-forest/15 text-forest-ink/75 font-semibold text-xs hover:border-forest cursor-pointer"
                  >
                    Read-Only Guest
                  </button>
                </div>
              </div>
            </form>
          )}
          {showOnboardingStepper && (
            <div className="mt-6 pt-6 border-t border-forest/15">
              <ProgressiveOnboardingStepper onComplete={() => enterMemberWorkspace('home')} />
            </div>
          )}
        </div>
      </div>
    </PageMotionShell>
  );
}

export function PublicLegalPage({ page }: { page: string }) {
  const { navigatePublic } = useApp();
  const content: Record<string, { title: string; updated: string; sections: { heading: string; text: string }[] }> = {
    privacy: {
      title: 'Privacy Policy',
      updated: 'Draft Policy Direction · Aligned with Kenya Data Protection Act (ODPC Review Pending)',
      sections: [
        { heading: '1. Member-Owned Visibility', text: 'Members explicitly control whether phone numbers, emails, skills, and attendance metrics appear in circle directories via live Profile & Privacy toggles.' },
        { heading: '2. Welfare & Dispute Confidentiality', text: 'Medical, bereavement, and dispute filings are segregated from general circle activity streams and displayed with redacted notification previews.' },
        { heading: '3. Secret Ballot Isolation', text: 'Individual selections in formal secret ballots are excluded from officer dashboards and audit tables.' },
      ],
    },
    terms: {
      title: 'Terms of Service',
      updated: 'Draft Terms Direction · Policy Approval Pending',
      sections: [
        { heading: '1. Non-Custodial Coordination Only', text: 'MyCircle is a governance, record-keeping, and coordination software platform. MyCircle does not hold, pool, transmit, or guarantee member funds.' },
        { heading: '2. Circle Constitution Supremacy', text: 'Each circle’s adopted GOV-RULE constitution governs quorum, voting majorities, and member standing.' },
      ],
    },
    'community-guidelines': {
      title: 'Community Guidelines',
      updated: 'Confirmed Direction',
      sections: [
        { heading: '1. Constructive Deliberation', text: 'Proposal discussions support pinned clarifications and non-destructive moderation preserving thread audit history.' },
        { heading: '2. Respect for Confidentiality', text: 'Members must never screenshot or redistribute private welfare or mediation communications.' },
      ],
    },
    cookies: {
      title: 'Cookie & Local Storage Notice',
      updated: 'Prototype Disclosure',
      sections: [
        { heading: '1. Local Demo Persistence', text: 'This interactive frontend demo uses browser localStorage (key mycircle_unified_demo_v1) exclusively to preserve simulated ballots, contributions, and preferences between refreshes. Use Reset in the Demo Bar at any time to clear it.' },
      ],
    },
    accessibility: {
      title: 'Accessibility Statement (WCAG 2.2 AA)',
      updated: 'Verified Continuous Standard',
      sections: [
        { heading: '1. Contrast, Keyboard & Motion Care', text: 'All status badges, buttons, and typography maintain WCAG 2.2 AA contrast. Keyboard navigation (including `/` search, Escape modals, and ARIA mega-menus) and a genuinely functional Reduced Motion system (respecting OS prefers-reduced-motion + manual toggle) are built directly into the workspace.' },
      ],
    },
    support: {
      title: 'Support Desk & Emergency Notice',
      updated: 'Nairobi Support Hours · Mon–Fri 08:00–17:00 EAT',
      sections: [
        { heading: '1. Circle Onboarding & Technical Help', text: 'Email support@mycircle.ke or call +254 709 440 200 for rule migration or secretarial assistance.' },
        { heading: '2. Immediate Life-Safety Emergencies (Kenya)', text: 'MyCircle Welfare Desks are not emergency dispatch services. For urgent medical, fire, or security emergencies in Kenya, dial 999, 112, or Kenya Red Cross 1199 immediately.' },
      ],
    },
  };

  const doc = content[page] ?? content.privacy;

  return (
    <PageMotionShell motionKey={`legal-${page}`} combo="rise">
      <PublicPageHero
        tone="ivory"
        breadcrumb={doc.title}
        kicker="Legal & Policy Documentation"
        title={doc.title}
        lead={doc.updated}
        badges={<IntegrityBadge classification="Policy Approval Pending" label="Documentation" />}
        maxWidth="5xl"
      />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
      <div className="mc-card rounded-2xl p-6 sm:p-8 space-y-6">
        {doc.sections.map((s) => (
          <div key={s.heading} className="space-y-1.5">
            <h2 className="font-serif text-xl font-semibold text-forest-ink">{s.heading}</h2>
            <p className="text-sm text-forest-ink/80 leading-relaxed">{s.text}</p>
          </div>
        ))}
      </div>
      <button
        onClick={() => navigatePublic('/help')}
        className="text-sm font-bold text-forest hover:underline cursor-pointer"
      >
        ← Browse Help Center &amp; Guides
      </button>
      </div>
    </PageMotionShell>
  );
}
