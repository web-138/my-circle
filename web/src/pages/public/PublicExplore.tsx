import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertCircle,
  ArrowRight,
  Bookmark,
  Calendar,
  CheckCircle2,
  Compass,
  Heart,
  Lock,
  MapPin,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { EXP_DEMO_CIRCLES, EXP_EXPLORE_ITEMS, ExpDemoCircle, ExpExploreItem } from '../../data/publicExpData';
import { createNestJsApiClient, DiscoverableCircleApiRecord } from '../../services/repositories/nestJsClient';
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
  PublicPageHero,
  StatusBadge,
} from '../../components/ui/Primitives';
import { CircleCardBannerArt } from '../../components/ui/EditorialArt';
import { MixedDiscoverFeedSection } from '../../components/MixedDiscoverFeedSection';

type ExploreCategoryFilter =
  | 'All'
  | 'Shared Projects'
  | 'Opportunities'
  | 'Skills Exchange'
  | 'Services & Collective Buying';

type ExploreSortMode = 'featured' | 'az' | 'za';

function mapApiCircleToExpCircle(record: DiscoverableCircleApiRecord): ExpDemoCircle {
  const cfg = (record.configJson ?? {}) as Partial<ExpDemoCircle>;
  const fallbackCategory: ExpDemoCircle['category'] =
    record.type === 'investment'
      ? 'Investment Club'
      : record.type === 'welfare'
        ? 'Welfare Group'
        : record.type === 'professional'
          ? 'Association'
          : 'Chama';
  return {
    slug: record.slug,
    name: record.name,
    category: cfg.category ?? fallbackCategory,
    region: cfg.region ?? 'Kenya',
    memberCount: cfg.memberCount ?? record._count?.memberships ?? 1,
    foundedYear: cfg.foundedYear ?? new Date(record.createdAt).getFullYear(),
    privacy: cfg.privacy ?? (record.visibility === 'discoverable' ? 'Public Profile' : 'Private / Invite-Only'),
    monthlyContributionKES: cfg.monthlyContributionKES ?? 5000,
    meetingCadence: cfg.meetingCadence ?? 'Monthly',
    tagline: cfg.tagline ?? `${record.name} (${record.type})`,
    description: cfg.description ?? `Verified ${record.type} circle on MyCircle.`,
    governanceSummary: cfg.governanceSummary ?? 'Active governance ruleset.',
    highlights: Array.isArray(cfg.highlights) ? cfg.highlights : [record.type],
    rulesSummary: Array.isArray(cfg.rulesSummary) ? cfg.rulesSummary : ['Non-custodial ledger & transparent minutes.'],
    liveWorkspaceCircleId: cfg.liveWorkspaceCircleId,
    accentHue: cfg.accentHue ?? 'forest',
    classification: 'Demonstrated Concept',
  };
}

function useDiscoverableCircles() {
  const hasApi = Boolean(createNestJsApiClient());
  const [circles, setCircles] = useState<ExpDemoCircle[]>(() => (hasApi ? [] : EXP_DEMO_CIRCLES));
  const [loading, setLoading] = useState<boolean>(hasApi);
  const [fromApi, setFromApi] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    const client = createNestJsApiClient();
    if (!client) {
      setCircles(EXP_DEMO_CIRCLES);
      setLoading(false);
      setFromApi(false);
      setError(null);
      return () => {};
    }

    let active = true;
    setLoading(true);
    setError(null);

    client
      .listDiscoverableCircles()
      .then((records) => {
        if (!active) return;
        if (Array.isArray(records) && records.length > 0) {
          setCircles(records.map(mapApiCircleToExpCircle));
          setFromApi(true);
        } else {
          setCircles(EXP_DEMO_CIRCLES);
          setFromApi(false);
        }
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setCircles(EXP_DEMO_CIRCLES);
        setFromApi(false);
        const reason = err instanceof Error ? err.message : 'Unknown connection error';
        setError(`Live directory unavailable; showing reference data. (${reason})`);
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return load();
  }, [load]);

  return { circles, loading, fromApi, error, retry: load };
}

function CircleCardSkeleton() {
  return (
    <div className="mc-card rounded-xl overflow-hidden animate-pulse">
      <div className="h-36 bg-ivory-warm" />
      <div className="p-5 space-y-3">
        <div className="flex justify-between">
          <div className="h-5 w-24 rounded-full bg-ivory-warm" />
          <div className="h-4 w-20 rounded bg-ivory-warm" />
        </div>
        <div className="h-6 w-3/4 rounded bg-ivory-warm" />
        <div className="h-4 w-full rounded bg-ivory-warm" />
        <div className="h-4 w-2/3 rounded bg-ivory-warm" />
      </div>
      <div className="px-5 py-3.5 border-t border-forest/10 bg-ivory/45 flex justify-between">
        <div className="h-4 w-28 rounded bg-ivory-warm" />
        <div className="h-4 w-12 rounded bg-ivory-warm" />
      </div>
    </div>
  );
}

/**
 * Distinct /explore Journey — Ecosystem Explorer Hub
 * Showcases all 8 EXP_EXPLORE_ITEMS across 4 dimensions + featured circles strip.
 */
export function PublicExploreHub() {
  const {
    apiUser,
    navigatePublic,
    enterMemberWorkspace,
    guestMode,
    guestLikes,
    guestSaves,
    toggleGuestLike,
    toggleGuestSave,
    requireRegisteredAction,
  } = useApp();
  const reduced = useReducedMotionState();
  const { circles, loading: circlesLoading, fromApi } = useDiscoverableCircles();
  const [activeTab, setActiveTab] = useState<ExploreCategoryFilter>('All');
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<ExploreSortMode>('featured');
  const [selectedBrief, setSelectedBrief] = useState<ExpExploreItem | null>(null);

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

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = EXP_EXPLORE_ITEMS.filter((i) => {
      const matchesTab = activeTab === 'All' || i.category === activeTab;
      const matchesQ =
        !q ||
        i.title.toLowerCase().includes(q) ||
        i.summary.toLowerCase().includes(q) ||
        i.location.toLowerCase().includes(q) ||
        i.circleHost.toLowerCase().includes(q) ||
        i.category.toLowerCase().includes(q);
      return matchesTab && matchesQ;
    });

    if (sortBy === 'az') return [...filtered].sort((a, b) => a.title.localeCompare(b.title));
    if (sortBy === 'za') return [...filtered].sort((a, b) => b.title.localeCompare(a.title));
    return filtered;
  }, [activeTab, query, sortBy]);

  const featuredCircles = circles.slice(0, 3);

  const openBriefInMemberHub = (item: ExpExploreItem) => {
    setSelectedBrief(null);
    void item;
    if (!apiUser && !requireRegisteredAction('join-circle')) {
      return;
    }
    enterMemberWorkspace('opportunities');
  };

  return (
    <PageMotionShell motionKey="explore-hub" combo="scaleSoft">
      {guestMode !== 'off' && (
        <div
          data-testid="guest-mode-banner"
          className="bg-amber/15 border-b border-amber/30 px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-forest-ink"
        >
          <span className="font-semibold">
            Browsing as Guest · Sign up anytime to join circles, save interests, or vote.
          </span>
          <button
            type="button"
            onClick={() => navigatePublic('/register')}
            className="px-3 py-1 rounded-lg bg-forest text-paper font-bold hover:bg-forest-deep transition-colors cursor-pointer"
          >
            Sign Up
          </button>
        </div>
      )}
      <PublicPageHero
        tone="ivory"
        breadcrumb="Explore"
        kicker="Discover the Ecosystem"
        title="Explore projects, opportunities, skills & collective buying."
        lead="See how disciplined Kenyan circles turn verified governance and steady savings into shared builds, county tenders, peer mentorship, and bulk procurement."
        badges={<IntegrityBadge classification="Demonstrated Concept" label="Ecosystem Explorer · Reference Data" />}
        aside={
          <button
            onClick={() => navigatePublic('/discover')}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-forest text-paper text-sm font-semibold hover:bg-forest-mid cursor-pointer"
          >
            <Compass className="w-4 h-4 text-amber" />
            Browse Discoverable Circles (/discover)
          </button>
        }
        maxWidth="7xl"
      />
      {/* Unified Mixed Discover Feed (Reels, Sponsored, Businesses, Opportunities, Communities, Announcements) */}
      <MixedDiscoverFeedSection liveCircles={circles} />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
        {/* Search & Sort Toolbar */}
        <div className="mc-card rounded-xl p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-forest-ink/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search projects, skills, locations (e.g. Nakuru, Solar, Chama)..."
              aria-label="Search ecosystem briefs"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-ivory border border-forest/15 text-sm focus:outline-none focus:border-forest"
            />
          </div>
          <div className="flex items-center gap-2.5">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as ExploreSortMode)}
              aria-label="Sort ecosystem briefs"
              className="px-3.5 py-2.5 rounded-xl bg-ivory border border-forest/15 text-sm font-medium focus:outline-none focus:border-forest"
            >
              <option value="featured">Sort: Featured Concept</option>
              <option value="az">Sort: A → Z</option>
              <option value="za">Sort: Z → A</option>
            </select>
          </div>
        </div>

        {/* Category Filter Tabs + Live Count */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <SlidingTabBar
            layoutGroup="explore-hub-tabs"
            active={activeTab}
            onChange={setActiveTab}
            tabs={tabs}
          />
          <p aria-live="polite" className="text-xs font-semibold text-forest-ink/65 shrink-0">
            Showing {items.length} of {EXP_EXPLORE_ITEMS.length} ecosystem briefs
          </p>
        </div>

        {/* Reflowing Grid or Empty State */}
        {items.length === 0 ? (
          <div className="mc-card rounded-xl p-12 text-center space-y-3">
            <p className="font-serif text-xl font-semibold text-forest-ink">No matching ecosystem briefs</p>
            <p className="text-sm text-forest-ink/70">
              Try clearing your search query or switching back to All Briefs.
            </p>
            <button
              onClick={() => {
                setQuery('');
                setActiveTab('All');
                setSortBy('featured');
              }}
              className="px-4 py-2 rounded-xl bg-forest text-paper text-sm font-semibold cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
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
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleGuestLike(item.id)}
                        aria-label={`Like ${item.title}`}
                        title="Like locally (Interactive Guest)"
                        className={`p-1.5 rounded-lg border cursor-pointer ${
                          guestLikes.includes(item.id)
                            ? 'bg-amber/25 border-amber text-forest-ink'
                            : 'bg-ivory border-forest/15 text-forest-ink/65 hover:border-forest/40'
                        }`}
                      >
                        <Heart className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleGuestSave(item.id)}
                        aria-label={`Save ${item.title}`}
                        title="Save locally (preserved on Sign Up)"
                        className={`p-1.5 rounded-lg border cursor-pointer ${
                          guestSaves.includes(item.id)
                            ? 'bg-forest text-amber border-forest'
                            : 'bg-ivory border-forest/15 text-forest-ink/65 hover:border-forest/40'
                        }`}
                      >
                        <Bookmark className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setSelectedBrief(item)}
                        className="text-xs font-bold text-forest hover:underline inline-flex items-center gap-1 shrink-0 cursor-pointer ml-1"
                      >
                        Inspect Brief <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              </SpotlightTiltCard>
            ))}
          </motion.div>
        )}

        {/* Featured Circles Bridge Strip */}
        <div className="pt-8 border-t border-forest/12 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-ink">
                <Sparkles className="w-3.5 h-3.5" />
                {fromApi ? 'Featured Live Circles · PostgreSQL' : 'Featured Kenyan Demo Circles'}
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-forest-ink mt-1">
                Inspect the communities powering these briefs
              </h2>
            </div>
            <button
              onClick={() => navigatePublic('/discover')}
              className="text-sm font-semibold text-forest hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              View all {circles.length} circles in /discover <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {circlesLoading
              ? Array.from({ length: 3 }).map((_, idx) => <CircleCardSkeleton key={idx} />)
              : featuredCircles.map((c) => (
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
      </div>

      {/* In-Context Brief Detail Modal */}
      <ModalDialog
        open={selectedBrief !== null}
        onClose={() => setSelectedBrief(null)}
        title={selectedBrief?.title ?? ''}
        subtitle={selectedBrief ? `${selectedBrief.category} · ${selectedBrief.location}` : undefined}
      >
        {selectedBrief && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge tone="neutral">{selectedBrief.category}</StatusBadge>
              <IntegrityBadge classification={selectedBrief.classification} />
            </div>
            <p className="text-sm text-forest-ink/85 leading-relaxed">{selectedBrief.summary}</p>
            <div className="rounded-xl bg-ivory-warm/75 border border-forest/12 p-4 space-y-2 text-xs">
              <div className="flex justify-between gap-2">
                <span className="text-forest-ink/65">Hosted By</span>
                <span className="font-bold text-forest-ink">{selectedBrief.circleHost}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-forest-ink/65">Value / Terms</span>
                <span className="font-mono font-bold text-forest">{selectedBrief.valueHint}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-forest-ink/65">Location</span>
                <span className="font-semibold text-forest-ink">{selectedBrief.location}</span>
              </div>
            </div>
            <div className="flex flex-wrap justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSelectedBrief(null)}
                className="px-4 py-2.5 rounded-xl border border-forest/20 text-sm font-semibold cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => openBriefInMemberHub(selectedBrief)}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-forest text-paper text-sm font-semibold hover:bg-forest-mid cursor-pointer"
              >
                Open in Member Hub <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </ModalDialog>
    </PageMotionShell>
  );
}

/**
 * Distinct /discover Journey — Searchable, Filterable Directory of Discoverable Circles
 */
export function PublicDiscoverCircles() {
  const { navigatePublic } = useApp();
  const reduced = useReducedMotionState();
  const { circles, loading, fromApi, error, retry } = useDiscoverableCircles();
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

  const hasActiveFilters = query.trim() !== '' || category !== 'All' || privacy !== 'All';

  const filtered = useMemo(() => {
    return circles.filter((c) => {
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
  }, [circles, query, category, privacy]);

  return (
    <PageMotionShell motionKey="discover-circles" combo="scaleSoft">
      <PublicPageHero
        tone="ivory"
        breadcrumb="Discover"
        kicker="Circle Discovery Directory (/discover)"
        title="Discover structured Kenyan circles & communities."
        lead="Filter circles by category, region, or privacy model. Public profiles share governance summaries openly; Private circles stay protected behind an Invite-Only Privacy Gate."
        badges={
          <IntegrityBadge
            classification="Demonstrated Concept"
            label={
              loading
                ? 'Loading Circles...'
                : fromApi
                  ? `${circles.length} Live Circles · PostgreSQL`
                  : `${circles.length} Illustrative Circles · Reference Data`
            }
          />
        }
        aside={
          <button
            onClick={() => navigatePublic('/explore')}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-paper border border-forest/20 text-sm font-semibold text-forest-ink hover:border-forest/40 cursor-pointer"
          >
            Switch to Ecosystem Hub (/explore)
            <ArrowRight className="w-4 h-4 text-forest" />
          </button>
        }
        maxWidth="7xl"
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
        {error && (
          <div className="rounded-xl bg-amber-tint/75 border border-amber/35 px-4 py-3 text-xs text-forest-ink flex items-center justify-between gap-3">
            <span className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-amber-ink shrink-0" />
              <span>{error}</span>
            </span>
            <button
              type="button"
              onClick={retry}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-paper border border-forest/20 font-semibold text-forest cursor-pointer shrink-0"
            >
              <RefreshCw className="w-3 h-3" /> Retry
            </button>
          </div>
        )}

        {/* Search & Privacy Toolbar */}
        <div className="mc-card rounded-xl p-4 space-y-3">
          <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-forest-ink/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by circle name, Kilimani, Nakuru, Mombasa, Karen, Kiambu, Umoja..."
                aria-label="Search circles"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-ivory border border-forest/15 text-sm focus:outline-none focus:border-forest"
              />
            </div>
            <div className="flex flex-wrap items-center gap-2">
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
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setCategory('All');
                    setPrivacy('All');
                  }}
                  className="px-3 py-2.5 rounded-xl text-xs font-bold text-forest hover:bg-ivory-warm cursor-pointer"
                >
                  Clear all
                </button>
              )}
            </div>
          </div>

          {/* One-Click Category Pills */}
          <div className="flex items-center justify-between gap-3 flex-wrap pt-1 border-t border-forest/10">
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by circle category">
              {categories.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-forest text-paper'
                        : 'bg-ivory text-forest-ink/75 border border-forest/12 hover:border-forest/35'
                    }`}
                  >
                    {cat === 'All' ? 'All Categories' : cat}
                  </button>
                );
              })}
            </div>
            <span aria-live="polite" className="text-xs font-semibold text-forest-ink/60">
              {loading ? 'Loading...' : `${filtered.length} circle${filtered.length === 1 ? '' : 's'}`}
            </span>
          </div>
        </div>

        {/* Loading Skeletons / Empty State / Animated Reflow Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 3 }).map((_, idx) => (
              <CircleCardSkeleton key={idx} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="mc-card rounded-xl p-12 text-center space-y-3">
            <p className="font-serif text-xl font-semibold text-forest-ink">No matching circles found</p>
            <p className="text-sm text-forest-ink/70">
              Try clearing your region or category filter to inspect all available circles.
            </p>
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
      </div>
    </PageMotionShell>
  );
}

/** Backward-compatible alias */
export const PublicExplore = PublicDiscoverCircles;

export function PublicCircleProfile({ slug }: { slug: string }) {
  const { navigatePublic, enterMemberWorkspace, openCircleWorkspace, openGovernanceSuite, pushToast } = useApp();
  const [circle, setCircle] = useState<ExpDemoCircle | null>(() => {
    if (createNestJsApiClient()) return null;
    const normalizedSlug = slug === 'umoja-welfare-group' ? 'umoja-progressive-chama' : slug;
    return EXP_DEMO_CIRCLES.find((c) => c.slug === normalizedSlug) ?? null;
  });
  const [loading, setLoading] = useState<boolean>(Boolean(createNestJsApiClient()));
  const [fromApi, setFromApi] = useState(false);

  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteName, setInviteName] = useState('');
  const [invitePhone, setInvitePhone] = useState('+254 7');
  const [inviteNote, setInviteNote] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const normalizedSlug = slug === 'umoja-welfare-group' ? 'umoja-progressive-chama' : slug;
    const client = createNestJsApiClient();
    if (!client) {
      setCircle(EXP_DEMO_CIRCLES.find((c) => c.slug === normalizedSlug) ?? null);
      setLoading(false);
      setFromApi(false);
      return;
    }

    let active = true;
    setLoading(true);
    client
      .getDiscoverableCircle(normalizedSlug)
      .then((record) => {
        if (!active) return;
        setCircle(mapApiCircleToExpCircle(record));
        setFromApi(true);
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        const fallback = EXP_DEMO_CIRCLES.find((c) => c.slug === normalizedSlug) ?? null;
        setCircle(fallback);
        setFromApi(false);
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  const handleSubmitInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteName.trim() || !circle) return;
    setSubmitted(true);
    pushToast(
      'Invitation Request Logged (Demo)',
      `Your private inquiry was routed to the Secretary of ${circle.name}.`,
      'success'
    );
  };

  if (loading) {
    return (
      <PageMotionShell motionKey={`${slug}-loading`} combo="rise" className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="mc-card rounded-xl overflow-hidden animate-pulse">
          <div className="h-52 bg-ivory-warm" />
          <div className="p-8 space-y-4">
            <div className="h-6 w-48 rounded bg-ivory-warm" />
            <div className="h-10 w-2/3 rounded bg-ivory-warm" />
            <div className="h-4 w-full rounded bg-ivory-warm" />
            <div className="h-4 w-4/5 rounded bg-ivory-warm" />
          </div>
        </div>
      </PageMotionShell>
    );
  }

  if (!circle) {
    return (
      <PageMotionShell motionKey={`${slug}-not-found`} combo="rise">
        <PublicPageHero
          tone="ivory"
          breadcrumb="Circle Not Found"
          kicker="Circle Directory"
          title="We couldn't find a Circle at this address."
          lead="It may be a private invite-only Circle or the link may have changed."
          maxWidth="5xl"
        />
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="mc-card rounded-xl p-8 text-center space-y-4">
            <p className="text-sm text-forest-ink/75">
              Private Circles are excluded from public discovery by design (<code className="font-mono">BR-001</code>).
            </p>
            <button
              onClick={() => navigatePublic('/discover')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-forest text-paper text-sm font-semibold hover:bg-forest-mid cursor-pointer"
            >
              Browse Discoverable Circles <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </PageMotionShell>
    );
  }

  const isPrivate = circle.privacy === 'Private / Invite-Only';

  return (
    <PageMotionShell motionKey={slug} combo="rise" className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <nav aria-label="Breadcrumb" className="text-xs font-medium text-forest-ink/60 mb-6 flex items-center gap-2">
        <button type="button" onClick={() => navigatePublic('/')} className="text-forest hover:underline cursor-pointer">
          Home
        </button>
        <span aria-hidden="true">/</span>
        <button type="button" onClick={() => navigatePublic('/discover')} className="text-forest hover:underline cursor-pointer">
          Discover
        </button>
        <span aria-hidden="true">/</span>
        <span className="text-forest-ink font-semibold">{circle.name}</span>
      </nav>

      <div className="mc-card rounded-xl overflow-hidden">
        <CircleCardBannerArt slug={circle.slug} hue={circle.accentHue} code={`${circle.category} · Est. ${circle.foundedYear}`} tall />

        <div className="p-6 sm:p-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge tone={isPrivate ? 'amber' : 'approved'}>
                  {isPrivate && <Lock className="w-3 h-3" />}
                  {circle.privacy}
                </StatusBadge>
                <IntegrityBadge
                  classification={circle.classification}
                  label={fromApi ? 'Live Backend · PostgreSQL' : 'Illustrative Demo Circle'}
                />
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
              className="rounded-xl bg-amber-tint/70 border border-amber/40 p-6 sm:p-8 text-center space-y-4"
            >
              <div className="w-14 h-14 rounded-xl bg-forest-deep text-amber flex items-center justify-center mx-auto shadow-md">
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
              <div className="rounded-xl bg-ivory border border-forest/12 p-5 space-y-4 h-fit">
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
