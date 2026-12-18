import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  Briefcase,
  Building2,
  Film,
  Lock,
  MapPin,
  Megaphone,
  Play,
  Search,
  Sparkles,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ExpDemoCircle } from '../data/publicExpData';
import {
  DISCOVER_REELS,
  DiscoverFeedItem,
  DiscoverFilterCategory,
  getSavedUserInterestIds,
  matchesDiscoverFilter,
  mergeDiscoverFeed,
} from '../data/discoverFeedData';
import {
  DiscoverDetailModal,
  GuestAuthGateModal,
  ReelPlayerModal,
} from './DiscoverFeedModals';
import { StatusBadge } from './ui/Primitives';

const FILTER_CATEGORIES: DiscoverFilterCategory[] = [
  'All',
  'Reels',
  'Communities',
  'Opportunities',
  'Businesses & Sponsored',
  'Achievements & Updates',
];

const PAGE_SIZE = 6;

interface MixedDiscoverFeedSectionProps {
  liveCircles: ExpDemoCircle[];
}

export function MixedDiscoverFeedSection({
  liveCircles,
}: MixedDiscoverFeedSectionProps) {
  const { apiUser, navigatePublic, enterMemberWorkspace, pushToast } = useApp();
  const isAuthenticated = Boolean(apiUser);

  const [category, setCategory] = useState<DiscoverFilterCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortMode, setSortMode] = useState<'for-you' | 'newest'>('for-you');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const [activeReelIndex, setActiveReelIndex] = useState<number | null>(null);
  const [selectedItem, setSelectedItem] = useState<DiscoverFeedItem | null>(null);
  const [guestGateAction, setGuestGateAction] = useState<string | null>(null);

  const userInterests = useMemo(() => getSavedUserInterestIds(), []);

  const allMixedItems = useMemo(
    () => mergeDiscoverFeed(liveCircles),
    [liveCircles],
  );

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const base =
      category === 'Reels'
        ? DISCOVER_REELS
        : allMixedItems.filter((item) => matchesDiscoverFilter(item, category));

    const searched = !q
      ? base
      : base.filter(
          (item) =>
            item.title.toLowerCase().includes(q) ||
            item.subtitle.toLowerCase().includes(q) ||
            item.summary.toLowerCase().includes(q) ||
            item.region.toLowerCase().includes(q) ||
            item.categoryLabel.toLowerCase().includes(q),
        );

    return [...searched].sort((a, b) => {
      if (sortMode === 'for-you' && userInterests.length > 0) {
        const scoreA = a.tags.filter((t) => userInterests.includes(t)).length;
        const scoreB = b.tags.filter((t) => userInterests.includes(t)).length;
        if (scoreB !== scoreA) return scoreB - scoreA;
      }
      return b.createdAt.localeCompare(a.createdAt);
    });
  }, [allMixedItems, category, searchQuery, sortMode, userInterests]);

  const visibleItems = filteredItems.slice(0, visibleCount);
  const remaining = Math.max(0, filteredItems.length - visibleCount);

  const handleItemAction = (item: DiscoverFeedItem) => {
    if (item.type === 'reel') {
      const idx = DISCOVER_REELS.findIndex((r) => r.id === item.id);
      setActiveReelIndex(idx >= 0 ? idx : 0);
      return;
    }

    if (item.requiresAuthAction && !isAuthenticated) {
      setSelectedItem(null);
      setGuestGateAction(`${item.ctaLabel.toLowerCase()} ("${item.title}")`);
      return;
    }

    setSelectedItem(null);
    if (item.type === 'opportunity') {
      enterMemberWorkspace('opportunities');
    } else if (item.type === 'community') {
      enterMemberWorkspace('my-circles');
    } else {
      pushToast(item.title, item.subtitle, 'info');
    }
  };

  const renderTypeIcon = (type: DiscoverFeedItem['type']) => {
    switch (type) {
      case 'reel':
        return <Film className="w-3.5 h-3.5" />;
      case 'sponsored':
        return <Megaphone className="w-3.5 h-3.5" />;
      case 'business':
        return <Building2 className="w-3.5 h-3.5" />;
      case 'opportunity':
        return <Briefcase className="w-3.5 h-3.5" />;
      case 'community':
        return <Users className="w-3.5 h-3.5" />;
      case 'announcement':
        return <Award className="w-3.5 h-3.5" />;
    }
  };

  return (
    <section
      className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8"
      data-testid="mixed-discover-feed"
      aria-label="Mixed Discover Feed"
    >
      {/* Search, Sort & Category Filters */}
      <div className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-forest-ink/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              placeholder="Search Reels, chamas, tenders, businesses, or announcements..."
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-paper border border-forest/15 text-sm focus:outline-none focus:border-forest"
            />
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <label className="text-xs font-semibold text-forest-ink/65">Sort:</label>
            <select
              value={sortMode}
              onChange={(e) => setSortMode(e.target.value as 'for-you' | 'newest')}
              className="px-3 py-2 rounded-xl bg-paper border border-forest/15 text-xs font-bold text-forest-ink focus:outline-none focus:border-forest cursor-pointer"
            >
              <option value="for-you">For You (Personalized)</option>
              <option value="newest">Newest First</option>
            </select>
          </div>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {FILTER_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setCategory(cat);
                setVisibleCount(PAGE_SIZE);
              }}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer shrink-0 ${
                category === cat
                  ? 'bg-forest text-amber'
                  : 'bg-paper border border-forest/15 text-forest-ink hover:border-forest/40'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Short-Form Vertical Reels Strip */}
      {(category === 'All' || category === 'Reels') && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Film className="w-4 h-4 text-forest" />
              <h2 className="font-serif text-xl font-semibold text-forest-ink">
                Community Reels
              </h2>
            </div>
            <span className="text-xs text-forest-ink/60">
              Short vertical updates from verified circles
            </span>
          </div>

          <div className="flex overflow-x-auto snap-x snap-mandatory gap-3 pb-2 no-scrollbar sm:grid sm:grid-cols-4 sm:overflow-visible sm:pb-0">
            {DISCOVER_REELS.map((reel, idx) => (
              <button
                key={reel.id}
                type="button"
                onClick={() => setActiveReelIndex(idx)}
                data-testid={`reel-card-${reel.id}`}
                className="group relative shrink-0 w-36 sm:w-auto snap-start aspect-[9/14] rounded-2xl overflow-hidden bg-gradient-to-b from-forest-deep via-forest to-forest-deep text-paper p-3.5 flex flex-col justify-between text-left border border-forest/20 hover:border-amber/60 transition-all cursor-pointer shadow-sm hover:shadow-md"
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="px-2 py-0.5 rounded-full bg-paper/15 text-[10px] font-bold">
                    0:{reel.durationSec}
                  </span>
                  <span className="w-7 h-7 rounded-full bg-amber text-forest-ink flex items-center justify-center group-hover:scale-105 transition-transform">
                    <Play className="w-3.5 h-3.5 ml-0.5" />
                  </span>
                </div>

                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-amber truncate">
                    {reel.region}
                  </p>
                  <p className="font-serif text-sm font-semibold leading-snug line-clamp-2 mt-0.5">
                    {reel.title}
                  </p>
                  <p className="text-[10px] text-paper/75 mt-1">{reel.metrics}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Unified Mixed Feed Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-xl font-semibold text-forest-ink">
            {category === 'All' ? 'Mixed Discover Stream' : category}
          </h2>
          <span className="text-xs text-forest-ink/60">
            Showing {visibleItems.length} of {filteredItems.length}
          </span>
        </div>

        {visibleItems.length === 0 ? (
          <div className="p-8 rounded-2xl bg-paper border border-forest/15 text-center space-y-2">
            <p className="font-serif text-lg font-semibold text-forest-ink">
              No matching Discover items
            </p>
            <p className="text-xs text-forest-ink/65">
              Try clearing your search query or switching to another category.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {visibleItems.map((item) => {
              const isPersonalizedMatch =
                userInterests.length > 0 &&
                item.tags.some((t) => userInterests.includes(t));

              return (
                <article
                  key={item.id}
                  data-testid={`discover-card-${item.type}`}
                  className="p-5 rounded-3xl bg-paper border border-forest/15 hover:border-forest/35 transition-colors flex flex-col justify-between space-y-4 shadow-xs"
                >
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {item.isSponsored ? (
                          <StatusBadge tone="amber">Sponsored</StatusBadge>
                        ) : (
                          <StatusBadge tone={item.accentTone}>
                            {renderTypeIcon(item.type)}
                            {item.categoryLabel}
                          </StatusBadge>
                        )}
                        {isPersonalizedMatch && (
                          <StatusBadge tone="amber">
                            <Sparkles className="w-3 h-3" />
                            For You
                          </StatusBadge>
                        )}
                      </div>
                      <span className="text-[11px] text-forest-ink/60 inline-flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {item.region}
                      </span>
                    </div>

                    <div>
                      <p className="text-xs font-semibold text-forest">
                        {item.isSponsored && item.sponsorName
                          ? `Sponsored by ${item.sponsorName}`
                          : item.subtitle}
                      </p>
                      <h3 className="font-serif text-lg font-semibold text-forest-ink leading-snug mt-0.5">
                        {item.title}
                      </h3>
                      <p className="text-xs text-forest-ink/75 mt-1.5 leading-relaxed">
                        {item.summary}
                      </p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-forest/10 flex items-center justify-between gap-3">
                    <span className="text-[11px] font-semibold text-forest-ink/60">
                      {item.metrics || item.createdAt}
                    </span>
                    <div className="flex items-center gap-2">
                      {item.type !== 'reel' && (
                        <button
                          type="button"
                          onClick={() => setSelectedItem(item)}
                          className="px-3 py-1.5 rounded-xl bg-ivory border border-forest/15 text-xs font-bold text-forest-ink hover:border-forest/40 cursor-pointer"
                        >
                          Details
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleItemAction(item)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-forest text-paper text-xs font-bold hover:bg-forest-deep cursor-pointer"
                      >
                        {!isAuthenticated && item.requiresAuthAction && (
                          <Lock className="w-3 h-3 text-amber" />
                        )}
                        {item.ctaLabel}
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Incremental Loading (Load More) */}
        {remaining > 0 && (
          <div className="pt-2 flex justify-center">
            <button
              type="button"
              onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
              data-testid="discover-load-more-btn"
              className="px-5 py-2.5 rounded-2xl bg-paper border border-forest/25 text-xs font-bold text-forest-ink hover:border-forest hover:bg-ivory transition-colors cursor-pointer"
            >
              Load More ({remaining} remaining)
            </button>
          </div>
        )}
      </div>

      {/* Modals */}
      <ReelPlayerModal
        reels={DISCOVER_REELS}
        activeIndex={activeReelIndex}
        onChangeIndex={setActiveReelIndex}
      />
      <DiscoverDetailModal
        item={selectedItem}
        isAuthenticated={isAuthenticated}
        onClose={() => setSelectedItem(null)}
        onAction={handleItemAction}
      />
      <GuestAuthGateModal
        open={Boolean(guestGateAction)}
        actionLabel={guestGateAction ?? 'continue'}
        onClose={() => setGuestGateAction(null)}
        onSignUp={() => {
          setGuestGateAction(null);
          navigatePublic('/register');
        }}
        onSignIn={() => {
          setGuestGateAction(null);
          navigatePublic('/login');
        }}
      />
    </section>
  );
}
