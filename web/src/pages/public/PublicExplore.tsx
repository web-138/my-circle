import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Compass,
  Lock,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { EXP_DEMO_CIRCLES, EXP_EXPLORE_ITEMS } from '../../data/publicExpData';
import {
  PageMotionShell,
  SlidingTabBar,
  SpotlightTiltCard,
  useReducedMotionState,
} from '../../components/ui/MotionPrimitives';
import {
  formatKES,
  IntegrityBadge,
  ModalDialog,
  StatusBadge,
} from '../../components/ui/Primitives';
import { CircleCardBannerArt } from '../../components/ui/EditorialArt';

type ExploreCategoryFilter =
  | 'All'
  | 'Shared Projects'
  | 'Opportunities'
  | 'Skills Exchange'
  | 'Services & Collective Buying';

/**
 * Distinct /explore Journey — Ecosystem Explorer Hub
 * Showcases all 8 EXP_EXPLORE_ITEMS across 4 dimensions + featured circles strip.
 */
export function PublicExploreHub() {
  const { navigatePublic, enterMemberWorkspace } = useApp();
  const reduced = useReducedMotionState();
  const [activeTab, setActiveTab] = useState<ExploreCategoryFilter>('All');

  const tabs: { id: ExploreCategoryFilter; label: string; count: number }[] = [
    { id: 'All', label: 'All Briefs', count: EXP_EXPLORE_ITEMS.length },
    {
      id: 'Shared Projects',
      label: 'Shared Projects',
      count: EXP_EXPLORE_ITEMS.filter((i) => i.category === 'Shared Projects').length,
    },
    {
      id: 'Opportunities',
      label: 'Opportunities',
      count: EXP_EXPLORE_ITEMS.filter((i) => i.category === 'Opportunities').length,
    },
    {
      id: 'Skills Exchange',
      label: 'Skills Exchange',
      count: EXP_EXPLORE_ITEMS.filter((i) => i.category === 'Skills Exchange').length,
    },
    {
      id: 'Services & Collective Buying',
      label: 'Services & Buying',
      count: EXP_EXPLORE_ITEMS.filter((i) => i.category === 'Services & Collective Buying').length,
    },
  ];

  const items = useMemo(
    () => (activeTab === 'All' ? EXP_EXPLORE_ITEMS : EXP_EXPLORE_ITEMS.filter((i) => i.category === activeTab)),
    [activeTab]
  );

  const featuredCircles = EXP_DEMO_CIRCLES.slice(0, 3);

  return (
    <PageMotionShell motionKey="explore-hub" combo="scaleSoft" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="max-w-3xl space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <IntegrityBadge classification="Demonstrated Concept" label="Ecosystem Explorer · Reference Data" />
            <span className="text-xs font-semibold text-forest-ink/65">Beyond the Core Platform</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-forest-ink">
            Explore projects, opportunities, skills &amp; collective buying.
          </h1>
          <p className="text-base text-forest-ink/75 leading-relaxed">
            See how disciplined Kenyan circles turn verified governance and steady savings into shared builds, county tenders, peer mentorship, and bulk procurement.
          </p>
        </div>

        <button
          onClick={() => navigatePublic('/discover')}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-forest text-paper text-sm font-semibold hover:bg-forest-mid cursor-pointer self-start lg:self-end shrink-0"
        >
          <Compass className="w-4 h-4 text-amber" />
          Browse All 6 Demo Circles (/discover)
        </button>
      </div>

      {/* Category Filter Tabs */}
      <SlidingTabBar
        layoutGroup="explore-hub-tabs"
        active={activeTab}
        onChange={setActiveTab}
        tabs={tabs}
      />

      {/* Reflowing 8-Item Grid */}
      <motion.div layout={!reduced} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {items.map((item) => (
          <SpotlightTiltCard key={item.id} className="p-6 flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <StatusBadge tone="neutral">{item.category}</StatusBadge>
                <IntegrityBadge classification={item.classification} />
              </div>
              <h2 className="font-serif text-xl font-semibold text-forest-ink leading-snug">{item.title}</h2>
              <p className="text-sm text-forest-ink/76 leading-relaxed">{item.summary}</p>
            </div>

            <div className="pt-4 border-t border-forest/10 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1 text-forest-ink/65">
                  <MapPin className="w-3.5 h-3.5 text-forest" />
                  {item.location}
                </span>
                <span className="font-mono font-bold text-forest">{item.valueHint}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-forest-ink/80 truncate">{item.circleHost}</span>
                <button
                  onClick={() => enterMemberWorkspace('opportunities')}
                  className="text-xs font-bold text-forest hover:underline inline-flex items-center gap-1 shrink-0 cursor-pointer"
                >
                  Open in Member Hub <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          </SpotlightTiltCard>
        ))}
      </motion.div>

      {/* Featured Circles Bridge Strip */}
      <div className="pt-8 border-t border-forest/12 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-ink">
              <Sparkles className="w-3.5 h-3.5" />
              Featured Kenyan Demo Circles
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-forest-ink mt-1">
              Inspect the communities powering these briefs
            </h2>
          </div>
          <button
            onClick={() => navigatePublic('/discover')}
            className="text-sm font-semibold text-forest hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            View all 6 circles in /discover <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {featuredCircles.map((c) => (
            <SpotlightTiltCard
              key={c.slug}
              onClick={() => navigatePublic(`/circles/${c.slug}`)}
              className="overflow-hidden flex flex-col justify-between"
            >
              <div>
                <CircleCardBannerArt slug={c.slug} hue={c.accentHue} code={c.category} />
                <div className="p-5 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <StatusBadge tone="approved">{c.privacy}</StatusBadge>
                    <span className="text-xs text-forest-ink/60">{c.region}</span>
                  </div>
                  <h3 className="font-serif text-lg font-semibold text-forest-ink">{c.name}</h3>
                  <p className="text-xs text-forest-ink/75 leading-relaxed">{c.tagline}</p>
                </div>
              </div>
              <div className="px-5 py-3 border-t border-forest/10 bg-ivory/50 flex items-center justify-between text-xs font-semibold text-forest">
                <span>{c.memberCount} members</span>
                <span className="inline-flex items-center gap-1">
                  Inspect Profile <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </SpotlightTiltCard>
          ))}
        </div>
      </div>
    </PageMotionShell>
  );
}

/**
 * Distinct /discover Journey — Searchable, Filterable Directory of all 6 DEMO_CIRCLES
 */
export function PublicDiscoverCircles() {
  const { navigatePublic } = useApp();
  const reduced = useReducedMotionState();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>('All');
  const [privacy, setPrivacy] = useState<string>('All');

  const categories = [
    'All',
    'Investment Club',
    'Agribusiness Cooperative',
    'Association',
    'Welfare Group',
    'Chama',
  ];

  const filtered = useMemo(() => {
    return EXP_DEMO_CIRCLES.filter((c) => {
      const q = query.trim().toLowerCase();
      const matchesQ =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.region.toLowerCase().includes(q) ||
        c.tagline.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q);
      const matchesCat = category === 'All' || c.category === category;
      const matchesPriv = privacy === 'All' || c.privacy === privacy;
      return matchesQ && matchesCat && matchesPriv;
    });
  }, [query, category, privacy]);

  return (
    <PageMotionShell motionKey="discover-circles" combo="scaleSoft" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
        <div className="max-w-3xl">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <IntegrityBadge classification="Demonstrated Concept" label="6 Illustrative Circles · Reference Data" />
            <span className="text-xs font-bold uppercase tracking-[0.12em] text-amber-ink">
              Circle Discovery Directory (/discover)
            </span>
          </div>
          <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-forest-ink">
            Discover structured Kenyan circles &amp; communities.
          </h1>
          <p className="text-base text-forest-ink/75 mt-3">
            Filter all six demonstration circles by category, region, or privacy model. Public profiles share governance summaries openly; Private circles stay protected behind an Invite-Only Privacy Gate.
          </p>
        </div>

        <button
          onClick={() => navigatePublic('/explore')}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-paper border border-forest/20 text-sm font-semibold text-forest-ink hover:border-forest/40 cursor-pointer self-start lg:self-end shrink-0"
        >
          Switch to Ecosystem Hub (/explore)
          <ArrowRight className="w-4 h-4 text-forest" />
        </button>
      </div>

      {/* Filter Bar */}
      <div className="mc-card rounded-2xl p-4 mb-8 flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-forest-ink/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by circle name, Kilimani, Nakuru, Mombasa, Karen, Kiambu, Umoja..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-ivory border border-forest/15 text-sm focus:outline-none focus:border-forest"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Filter by circle type"
            className="px-3.5 py-2.5 rounded-xl bg-ivory border border-forest/15 text-sm font-medium focus:outline-none focus:border-forest"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat === 'All' ? 'All Categories' : cat}
              </option>
            ))}
          </select>
          <select
            value={privacy}
            onChange={(e) => setPrivacy(e.target.value)}
            aria-label="Filter by privacy setting"
            className="px-3.5 py-2.5 rounded-xl bg-ivory border border-forest/15 text-sm font-medium focus:outline-none focus:border-forest"
          >
            <option value="All">All Privacy Levels</option>
            <option value="Public Profile">Public Profile</option>
            <option value="Private / Invite-Only">Private / Invite-Only</option>
          </select>
        </div>
      </div>

      {/* Animated Reflow Grid */}
      {filtered.length === 0 ? (
        <div className="mc-card rounded-2xl p-12 text-center space-y-3">
          <p className="font-serif text-xl font-semibold text-forest-ink">No matching circles found</p>
          <p className="text-sm text-forest-ink/70">Try clearing your region or category filter to inspect all six illustrative circles.</p>
          <button
            onClick={() => {
              setQuery('');
              setCategory('All');
              setPrivacy('All');
            }}
            className="px-4 py-2 rounded-xl bg-forest text-paper text-sm font-semibold cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <motion.div layout={!reduced} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((circle) => (
            <SpotlightTiltCard
              key={circle.slug}
              onClick={() => navigatePublic(`/circles/${circle.slug}`)}
              className="overflow-hidden flex flex-col justify-between"
            >
              <div>
                <CircleCardBannerArt slug={circle.slug} hue={circle.accentHue} code={circle.category} />
                <div className="p-5 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <StatusBadge tone={circle.privacy === 'Public Profile' ? 'approved' : 'amber'}>
                      {circle.privacy === 'Private / Invite-Only' && <Lock className="w-3 h-3" />}
                      {circle.privacy}
                    </StatusBadge>
                    <span className="text-xs text-forest-ink/60 font-medium inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      {circle.region}
                    </span>
                  </div>
                  <h2 className="font-serif text-xl font-semibold text-forest-ink">{circle.name}</h2>
                  <p className="text-sm text-forest-ink/75 leading-relaxed">{circle.tagline}</p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {circle.highlights.map((h) => (
                      <span
                        key={h}
                        className="text-[11px] font-semibold px-2 py-0.5 rounded bg-ivory-warm text-forest-ink/80 border border-forest/10"
                      >
                        {h}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
              <div className="px-5 py-3.5 border-t border-forest/10 bg-ivory/45 flex items-center justify-between text-xs">
                <div className="flex items-center gap-3">
                  <span className="font-bold tabular-nums text-forest">
                    {circle.privacy === 'Private / Invite-Only'
                      ? 'Invite-Only Terms'
                      : `${formatKES(circle.monthlyContributionKES)}/mo`}
                  </span>
                  <span className="text-forest-ink/60 tabular-nums">{circle.memberCount} members</span>
                </div>
                <span className="font-bold text-forest inline-flex items-center gap-1">
                  Open <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </SpotlightTiltCard>
          ))}
        </motion.div>
      )}
    </PageMotionShell>
  );
}

/** Backward-compatible alias */
export const PublicExplore = PublicDiscoverCircles;

export function PublicCircleProfile({ slug }: { slug: string }) {
  const { navigatePublic, enterMemberWorkspace, openCircleWorkspace, openGovernanceSuite, pushToast } = useApp();
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteName, setInviteName] = useState('');
  const [invitePhone, setInvitePhone] = useState('+254 7');
  const [inviteNote, setInviteNote] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const circle =
    EXP_DEMO_CIRCLES.find((c) => c.slug === slug) ??
    (slug === 'umoja-welfare-group' ? EXP_DEMO_CIRCLES.find((c) => c.slug === 'umoja-progressive-chama') : undefined) ??
    EXP_DEMO_CIRCLES[0];

  const isPrivate = circle.privacy === 'Private / Invite-Only';

  const handleSubmitInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteName.trim()) return;
    setSubmitted(true);
    pushToast(
      'Invitation Request Logged (Demo)',
      `Your private inquiry was routed to the Secretary of ${circle.name}.`,
      'success'
    );
  };

  return (
    <PageMotionShell motionKey={slug} combo="rise" className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <button
        onClick={() => navigatePublic('/discover')}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest-ink/75 hover:text-forest mb-6 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Circle Directory (/discover)
      </button>

      <div className="mc-card rounded-3xl overflow-hidden">
        <CircleCardBannerArt slug={circle.slug} hue={circle.accentHue} code={`${circle.category} · Est. ${circle.foundedYear}`} tall />

        <div className="p-6 sm:p-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge tone={isPrivate ? 'amber' : 'approved'}>
                  {isPrivate && <Lock className="w-3 h-3" />}
                  {circle.privacy}
                </StatusBadge>
                <IntegrityBadge classification={circle.classification} label="Illustrative Demo Circle" />
              </div>
              <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-forest-ink">{circle.name}</h1>
              <p className="text-sm text-forest-ink/70 flex flex-wrap items-center gap-4">
                <span className="inline-flex items-center gap-1"><MapPin className="w-4 h-4 text-forest" /> {circle.region}</span>
                <span className="inline-flex items-center gap-1 tabular-nums"><Users className="w-4 h-4 text-forest" /> {circle.memberCount} Active Members</span>
                <span className="inline-flex items-center gap-1"><Calendar className="w-4 h-4 text-forest" /> {circle.meetingCadence}</span>
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5 shrink-0">
              {circle.liveWorkspaceCircleId && !isPrivate && (
                <>
                  <button
                    onClick={() => openCircleWorkspace(circle.liveWorkspaceCircleId!, 'overview')}
                    className="px-4 py-2.5 rounded-xl bg-forest text-paper text-sm font-semibold hover:bg-forest-mid cursor-pointer"
                  >
                    Open Live Workspace
                  </button>
                  <button
                    onClick={() => openGovernanceSuite(circle.liveWorkspaceCircleId!, 'overview')}
                    className="px-4 py-2.5 rounded-xl border border-forest/20 text-forest-ink text-sm font-semibold hover:bg-ivory-warm cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <ShieldCheck className="w-4 h-4 text-forest" />
                    Governance Suite
                  </button>
                </>
              )}
              {(!circle.liveWorkspaceCircleId || isPrivate) && (
                <button
                  onClick={() => {
                    setSubmitted(false);
                    setInviteOpen(true);
                  }}
                  className="px-5 py-2.5 rounded-xl bg-forest text-paper text-sm font-semibold hover:bg-forest-mid cursor-pointer"
                >
                  {isPrivate ? 'Request Private Invite' : 'Request to Join'}
                </button>
              )}
            </div>
          </div>

          {isPrivate ? (
            /* PRIVACY GATE FOR PRIVATE / INVITE-ONLY CIRCLES */
            <motion.div
              initial={{ scale: 0.98, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="rounded-2xl bg-amber-tint/70 border border-amber/40 p-6 sm:p-8 text-center space-y-4"
            >
              <div className="w-14 h-14 rounded-2xl bg-forest-deep text-amber flex items-center justify-center mx-auto shadow-md">
                <Lock className="w-7 h-7" />
              </div>
              <h2 className="font-serif text-2xl font-semibold text-forest-ink">
                Privacy Gate — Invite-Only Circle
              </h2>
              <p className="text-sm text-forest-ink/80 max-w-xl mx-auto leading-relaxed">
                {circle.name} protects its member directory, contribution schedule, welfare records, and governance decisions from public view. Submit a verified introduction request to the Circle Secretary to be considered for vetting.
              </p>
              <p className="text-xs font-semibold text-forest-ink/70">
                Governance Summary: {circle.governanceSummary}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  onClick={() => {
                    setSubmitted(false);
                    setInviteOpen(true);
                  }}
                  className="px-5 py-2.5 rounded-xl bg-forest text-paper text-sm font-semibold hover:bg-forest-mid cursor-pointer"
                >
                  Submit Vetted Invite Request
                </button>
                <button
                  onClick={() => enterMemberWorkspace('my-circles')}
                  className="px-5 py-2.5 rounded-xl bg-paper border border-forest/20 text-forest-ink text-sm font-semibold cursor-pointer"
                >
                  Already a Member? Open Demo
                </button>
              </div>
            </motion.div>
          ) : (
            /* FULL PUBLIC PROFILE DETAILS */
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
              <div className="md:col-span-2 space-y-5">
                <div>
                  <h2 className="font-serif text-xl font-semibold text-forest-ink mb-2">About This Circle</h2>
                  <p className="text-sm sm:text-base text-forest-ink/80 leading-relaxed">{circle.description}</p>
                </div>
                <div className="p-4 rounded-xl bg-ivory-warm/75 border border-forest/12">
                  <p className="text-xs font-bold uppercase tracking-wider text-amber-ink mb-1">
                    Public Governance Summary
                  </p>
                  <p className="text-sm font-medium text-forest-ink">{circle.governanceSummary}</p>
                </div>
                <div>
                  <h2 className="font-serif text-xl font-semibold text-forest-ink mb-3">
                    Published Governance &amp; Financial Principles
                  </h2>
                  <ul className="space-y-2.5">
                    {circle.rulesSummary.map((r) => (
                      <li key={r} className="flex items-start gap-2.5 text-sm text-forest-ink/80">
                        <CheckCircle2 className="w-4 h-4 text-forest shrink-0 mt-0.5" />
                        <span>{r}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <div className="rounded-2xl bg-ivory border border-forest/12 p-5 space-y-4 h-fit">
                <h3 className="text-xs font-bold uppercase tracking-wider text-amber-ink">Key Circle Terms</h3>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between gap-2 pb-2 border-b border-forest/10">
                    <span className="text-forest-ink/70">Monthly Target</span>
                    <span className="font-bold tabular-nums text-forest">{formatKES(circle.monthlyContributionKES)}</span>
                  </div>
                  <div className="flex justify-between gap-2 pb-2 border-b border-forest/10">
                    <span className="text-forest-ink/70">Founded</span>
                    <span className="font-bold tabular-nums">{circle.foundedYear}</span>
                  </div>
                  <div className="flex justify-between gap-2 pb-2 border-b border-forest/10">
                    <span className="text-forest-ink/70">Custody Model</span>
                    <span className="font-bold">Non-Custodial</span>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setSubmitted(false);
                    setInviteOpen(true);
                  }}
                  className="w-full py-2.5 rounded-xl bg-forest text-paper text-sm font-semibold hover:bg-forest-mid cursor-pointer"
                >
                  Request Introduction
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Request Invite Modal */}
      <ModalDialog
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        title={`Request Introduction — ${circle.name}`}
        subtitle="Your details are shared privately with the Circle Secretary only (demonstration form)."
      >
        {submitted ? (
          <div className="py-6 text-center space-y-3">
            <CheckCircle2 className="w-12 h-12 text-forest mx-auto" />
            <h4 className="font-serif text-xl font-semibold text-forest-ink">Request Delivered</h4>
            <p className="text-sm text-forest-ink/75">
              Thank you, {inviteName}. The Secretary of {circle.name} will review your introduction request and contact you via your provided Kenyan number.
            </p>
            <button
              onClick={() => setInviteOpen(false)}
              className="mt-2 px-5 py-2.5 rounded-xl bg-forest text-paper text-sm font-semibold cursor-pointer"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmitInvite} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-forest-ink/70 mb-1.5">
                Full Name *
              </label>
              <input
                required
                value={inviteName}
                onChange={(e) => setInviteName(e.target.value)}
                placeholder="e.g. Amina Ochieng"
                className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-forest/20 text-sm focus:outline-none focus:border-forest"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-forest-ink/70 mb-1.5">
                Kenyan Phone (+254) *
              </label>
              <input
                required
                value={invitePhone}
                onChange={(e) => setInvitePhone(e.target.value)}
                placeholder="+254 712 345 678"
                className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-forest/20 text-sm tabular-nums focus:outline-none focus:border-forest"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-forest-ink/70 mb-1.5">
                Brief Introduction / Referrer Name
              </label>
              <textarea
                rows={3}
                value={inviteNote}
                onChange={(e) => setInviteNote(e.target.value)}
                placeholder="Mention an existing member who knows you or why you'd like to join..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-forest/20 text-sm focus:outline-none focus:border-forest"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setInviteOpen(false)}
                className="px-4 py-2.5 rounded-xl border border-forest/20 text-sm font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-forest text-paper text-sm font-semibold hover:bg-forest-mid cursor-pointer"
              >
                Send Private Request
              </button>
            </div>
          </form>
        )}
      </ModalDialog>
    </PageMotionShell>
  );
}
