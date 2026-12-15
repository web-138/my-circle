import React, { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Info,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  EXP_AUDIENCES,
  EXP_COMMUNITY_STORIES,
  EXP_CREDIBILITY_PHASES,
  EXP_EXPLORE_ITEMS,
  EXP_HERO_STAGES,
  EXP_HOW_STAGES,
  EXP_PILLARS,
  EXP_TRUST_PILLARS,
} from '../../data/publicExpData';
import {
  AnimatedCounter,
  AnimatedProgressBar,
  CascadeItem,
  EditorialCurtain,
  HOMEPAGE_MOTION,
  ParallaxFrame,
  SpotlightTiltCard,
  StaggerCascade,
  handleTabListKeyDown,
  useReducedMotionState,
} from '../../components/ui/MotionPrimitives';
import { IntegrityBadge, StatusBadge } from '../../components/ui/Primitives';
import {
  CommunityAnchorArtSVG,
  HeroCommunityArtSVG,
  StorySceneSVG,
} from '../../components/ui/EditorialArt';
import { PublicRoute } from '../../types/mycircle';

const FRAGMENTED_POINTS = [
  'Contributions buried in WhatsApp screenshots and personal spreadsheets',
  'Meeting decisions forgotten or disputed months later without locked minutes',
  'Sensitive medical or bereavement pleas exposed to the entire chat group',
  'High-stakes capital votes swayed by public peer pressure instead of secret ballots',
];

const ECOSYSTEM_POINTS = [
  'Non-custodial M-Pesa & Bank declarations reconciled clearly by the Treasurer',
  'Immutable 13-section official minutes with transparent append-only amendments',
  'Private Welfare Intake isolated strictly to vetted Welfare Officers',
  'Rule-bound secret ballots, verifiable quorum bars, and bridged project milestones',
];

export function PublicHome() {
  const { navigatePublic, enterMemberWorkspace, openGovernanceSuite } = useApp();
  const reduced = useReducedMotionState();

  const [heroStageIdx, setHeroStageIdx] = useState(0);
  const [activePillarId, setActivePillarId] = useState(EXP_PILLARS[0].id);
  const [activeAudienceSlug, setActiveAudienceSlug] = useState(EXP_AUDIENCES[0].slug);
  const [activeHowIdx, setActiveHowIdx] = useState(0);
  const [carouselProgress, setCarouselProgress] = useState(0);
  const [activeCarouselIdx, setActiveCarouselIdx] = useState(0);
  const [carouselBounds, setCarouselBounds] = useState({ atStart: true, atEnd: false });

  const pillarsSectionRef = useRef<HTMLElement>(null);
  const carouselRef = useRef<HTMLDivElement>(null);

  const activeHeroStage = EXP_HERO_STAGES[heroStageIdx];
  const activePillar = EXP_PILLARS.find((p) => p.id === activePillarId) ?? EXP_PILLARS[0];
  const activeAudience = EXP_AUDIENCES.find((a) => a.slug === activeAudienceSlug) ?? EXP_AUDIENCES[0];
  const activeHowStage = EXP_HOW_STAGES[activeHowIdx];

  const featuredStory = EXP_COMMUNITY_STORIES[0];
  const secondaryStories = EXP_COMMUNITY_STORIES.slice(1);

  const jumpToPillar = (pillarId: string) => {
    setActivePillarId(pillarId);
    requestAnimationFrame(() => {
      pillarsSectionRef.current?.scrollIntoView({
        behavior: reduced ? 'auto' : 'smooth',
        block: 'start',
      });
    });
  };

  const scrollCarousel = (dir: 'prev' | 'next') => {
    const el = carouselRef.current;
    if (!el) return;
    const step = Math.min(360, el.clientWidth * 0.85);
    el.scrollBy({ left: dir === 'next' ? step : -step, behavior: reduced ? 'auto' : 'smooth' });
  };

  const handleCarouselScroll = () => {
    const el = carouselRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    if (max <= 0) {
      setCarouselProgress(100);
      setCarouselBounds({ atStart: true, atEnd: true });
      setActiveCarouselIdx(0);
      return;
    }
    const ratio = Math.max(0, Math.min(1, el.scrollLeft / max));
    setCarouselProgress(Math.round(ratio * 100));
    setCarouselBounds({ atStart: el.scrollLeft <= 2, atEnd: el.scrollLeft >= max - 2 });

    // Determine active card from actual child element positions
    const children = Array.from(el.children) as HTMLElement[];
    let closestIdx = 0;
    let minDist = Infinity;
    for (let i = 0; i < children.length; i++) {
      const dist = Math.abs(children[i].offsetLeft - el.scrollLeft);
      if (dist < minDist) {
        minDist = dist;
        closestIdx = i;
      }
    }
    setActiveCarouselIdx(closestIdx);
  };

  return (
    <div className="overflow-x-clip">
      {/* =====================================================================
          SECTION 1: HERO & 5-STAGE INTERACTIVE PRODUCT PREVIEW (exp.html)
         ===================================================================== */}
      <section className="relative overflow-hidden bg-forest-deep text-paper border-b border-amber/20 pt-24 sm:pt-28 pb-16 sm:pb-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-45"
          style={{
            background:
              'radial-gradient(circle at 82% 18%, rgba(199, 154, 82, 0.22), transparent 46%), radial-gradient(circle at 12% 88%, rgba(31, 97, 77, 0.55), transparent 52%)',
          }}
        />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Left 6 Cols: Editorial Copy, Primary CTAs & 3-Column Meta Strip */}
            <div className="lg:col-span-6 flex flex-col justify-between">
              <div>
                <p className="mc-kicker mc-kicker-dark mb-4">
                  Social-Economic Ecosystem for Organised Communities
                </p>

                <EditorialCurtain>
                  <h1 className="mc-display-xl text-paper">
                    Turn collective ambition into{' '}
                    <span className="text-amber italic font-normal">collective progress.</span>
                  </h1>
                </EditorialCurtain>

                <p className="mt-5 text-base sm:text-lg text-paper/82 max-w-xl leading-relaxed">
                  MyCircle brings people, resources, opportunities and shared goals into one organised ecosystem — helping communities build trust, work together and achieve more.
                </p>

                {/* Primary Hero Actions (exp.html btn-ivory + btn-outline-light + workspace links) */}
                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <button
                    onClick={() => navigatePublic('/explore')}
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-ivory text-forest-ink text-sm font-bold hover:bg-paper active:scale-[0.98] transition-all cursor-pointer shadow-sm"
                  >
                    Explore MyCircle
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => navigatePublic('/register')}
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-transparent border border-paper/30 text-paper text-sm font-semibold hover:bg-paper/10 hover:border-paper/55 transition-all cursor-pointer"
                  >
                    Get Started
                  </button>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-paper/75">
                  <button
                    onClick={() => enterMemberWorkspace('home')}
                    className="inline-flex items-center gap-1.5 font-semibold text-amber hover:underline underline-offset-4 cursor-pointer"
                  >
                    Open Interactive Member Demo <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => openGovernanceSuite('kbc', 'overview')}
                    className="inline-flex items-center gap-1.5 font-semibold text-paper/85 hover:text-paper hover:underline underline-offset-4 cursor-pointer"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-amber" />
                    Explore Governance Suite
                  </button>
                  <button
                    onClick={() => navigatePublic('/discover')}
                    className="inline-flex items-center gap-1.5 font-semibold text-paper/85 hover:text-paper hover:underline underline-offset-4 cursor-pointer"
                  >
                    Discover Circles
                  </button>
                </div>
              </div>

              {/* 3-Column Hero Meta Strip */}
              <div className="mt-10 pt-6 border-t border-paper/15 grid grid-cols-1 sm:grid-cols-3 gap-5">
                {[
                  {
                    title: 'One Unified Identity',
                    desc: 'Participate across multiple Circles with separate roles & privacy.',
                  },
                  {
                    title: 'Non-Custodial Clarity',
                    desc: 'Disciplined records & approvals while communities keep fund custody.',
                  },
                  {
                    title: 'Kenya-First Design',
                    desc: 'Built for chamas, welfare groups, clubs, associations & organisations.',
                  },
                ].map((meta) => (
                  <div key={meta.title}>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#E2BA78]">{meta.title}</p>
                    <p className="text-xs text-paper/75 mt-1 leading-relaxed">{meta.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Right 6 Cols: Layered Editorial Frame + 5-Stage Interactive Product Stage */}
            <div className="lg:col-span-6 rounded-2xl bg-forest-ink/55 border border-paper/15 p-3 sm:p-4 shadow-2xl space-y-3">
              <ParallaxFrame offset={10}>
                <HeroCommunityArtSVG activeStage={heroStageIdx} onSelectStage={setHeroStageIdx} />
              </ParallaxFrame>

              {/* 5-Stage Story Tabs */}
              <div
                className="flex flex-wrap gap-1.5 pt-1"
                role="tablist"
                aria-label="Product story stages"
                onKeyDown={(e) =>
                  handleTabListKeyDown(e, EXP_HERO_STAGES, heroStageIdx, (idx) => setHeroStageIdx(idx))
                }
              >
                {EXP_HERO_STAGES.map((stg, idx) => {
                  const active = idx === heroStageIdx;
                  return (
                    <button
                      key={stg.id}
                      id={`hero-tab-${stg.id}`}
                      role="tab"
                      aria-selected={active}
                      aria-controls="hero-stage-panel"
                      tabIndex={active ? 0 : -1}
                      onClick={() => setHeroStageIdx(idx)}
                      className={`relative px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'text-forest-ink'
                          : 'bg-paper/8 text-paper/80 border border-paper/12 hover:bg-paper/14 hover:text-paper'
                      }`}
                    >
                      {active && (
                        reduced ? (
                          <span className="absolute inset-0 rounded-lg bg-amber shadow-xs" />
                        ) : (
                          <motion.span
                            layoutId="hero-stage-pill"
                            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                            className="absolute inset-0 rounded-lg bg-amber shadow-xs"
                          />
                        )
                      )}
                      <span className="relative z-10">
                        <span className="font-mono opacity-80 mr-1">{stg.num}</span>
                        {stg.tabLabel}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Interactive Product Preview Shell */}
              <div
                id="hero-stage-panel"
                role="tabpanel"
                aria-labelledby={`hero-tab-${activeHeroStage.id}`}
                className="mc-card rounded-xl overflow-hidden text-forest-ink"
              >
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.div
                    key={activeHeroStage.id}
                    initial={reduced ? { opacity: 1 } : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
                    transition={{ duration: HOMEPAGE_MOTION.durations.stage, ease: HOMEPAGE_MOTION.ease }}
                    className="p-4 sm:p-5 space-y-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-mono font-bold text-amber-ink">
                        STAGE {activeHeroStage.num} · {activeHeroStage.tabLabel.toUpperCase()}
                      </span>
                      <IntegrityBadge classification={activeHeroStage.classification} />
                    </div>

                    <h2 className="font-serif text-lg sm:text-xl font-medium text-forest-ink leading-snug">
                      {activeHeroStage.title}
                    </h2>

                    <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-ivory/90 border border-forest/10">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-forest-ink/60">
                          {activeHeroStage.metricLabel}
                        </p>
                        <AnimatedCounter
                          value={activeHeroStage.metricValue}
                          className="block mt-1 text-base font-bold text-forest-ink"
                        />
                      </div>
                      <div className="border-l border-forest/10 pl-3">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-forest-ink/60">
                          {activeHeroStage.secondaryMetricLabel}
                        </p>
                        <span className="block mt-1 text-sm font-bold text-forest">
                          {activeHeroStage.secondaryMetricValue}
                        </span>
                      </div>
                    </div>

                    <ul className="space-y-1.5">
                      {activeHeroStage.bullets.map((b) => (
                        <li key={b} className="flex items-start gap-2 text-xs text-forest-ink/80">
                          <Check className="w-3.5 h-3.5 text-forest shrink-0 mt-0.5" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Dark Spotlight Hotspot Bar */}
              <div className="rounded-xl bg-paper/8 border border-paper/12 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-xs text-paper/85 leading-snug">
                  <strong className="text-[#E2BA78] mr-1.5">Spotlight:</strong>
                  {activeHeroStage.spotlight}
                </p>
                <div
                  className="flex items-center gap-1.5 shrink-0"
                  role="tablist"
                  aria-label="Hero preview hotspots"
                  onKeyDown={(e) =>
                    handleTabListKeyDown(e, EXP_HERO_STAGES, heroStageIdx, (idx) => setHeroStageIdx(idx))
                  }
                >
                  {EXP_HERO_STAGES.map((stg, idx) => {
                    const active = idx === heroStageIdx;
                    return (
                      <button
                        key={stg.id}
                        role="tab"
                        aria-selected={active}
                        aria-controls="hero-stage-panel"
                        tabIndex={active ? 0 : -1}
                        aria-label={`Stage ${idx + 1}: ${stg.tabLabel}`}
                        onClick={() => setHeroStageIdx(idx)}
                        className={`w-9 h-9 sm:w-8 sm:h-8 rounded-full text-xs font-bold transition-all cursor-pointer ${
                          active
                            ? 'bg-amber text-forest-ink scale-105'
                            : 'bg-paper/10 text-paper/75 border border-paper/15 hover:bg-paper/20'
                        }`}
                      >
                        {idx + 1}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 2: TRANSFORMATION BRIDGE + 5 PILLAR CONNECTOR CHIPS
         ===================================================================== */}
      <section className="py-16 sm:py-20 border-b border-forest/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-ink">
              The Structural Shift
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-forest-ink mt-1.5">
              From fragmented coordination to a calm, accountable ecosystem
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-11 gap-5 items-stretch">
            {/* Before: Fragmented Coordination */}
            <SpotlightTiltCard className="lg:col-span-5 p-6 border-red-900/12 bg-paper">
              <div className="flex items-center justify-between gap-2 pb-4 border-b border-forest/10">
                <span className="text-sm font-bold text-status-danger-ink">Fragmented Coordination</span>
                <StatusBadge tone="danger">Status Quo</StatusBadge>
              </div>
              <ul className="mt-4 space-y-3.5">
                {FRAGMENTED_POINTS.map((pt) => (
                  <li key={pt} className="flex items-start gap-3 text-sm text-forest-ink/80">
                    <span className="w-5 h-5 rounded-full bg-status-danger-bg text-status-danger-ink flex items-center justify-center shrink-0 mt-0.5">
                      <X className="w-3.5 h-3.5" />
                    </span>
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </SpotlightTiltCard>

            {/* Center Animated Directional Bridge */}
            <div className="lg:col-span-1 flex items-center justify-center py-2">
              <motion.div
                animate={reduced ? undefined : { x: [0, 5, 0] }}
                transition={reduced ? undefined : { duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                className="w-11 h-11 rounded-full bg-forest text-amber border-2 border-amber/50 flex items-center justify-center shadow-md rotate-90 lg:rotate-0"
                aria-hidden="true"
              >
                <ArrowRight className="w-5 h-5" />
              </motion.div>
            </div>

            {/* After: The MyCircle Ecosystem */}
            <SpotlightTiltCard className="lg:col-span-5 p-6 border-forest/25 bg-ivory/75">
              <div className="flex items-center justify-between gap-2 pb-4 border-b border-forest/10">
                <span className="text-sm font-bold text-forest">The MyCircle Ecosystem</span>
                <IntegrityBadge classification="Confirmed Direction" />
              </div>
              <ul className="mt-4 space-y-3.5">
                {ECOSYSTEM_POINTS.map((pt) => (
                  <li key={pt} className="flex items-start gap-3 text-sm text-forest-ink/85">
                    <span className="w-5 h-5 rounded-full bg-status-approved-bg text-status-approved-ink flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-3.5 h-3.5" />
                    </span>
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </SpotlightTiltCard>
          </div>

          {/* 5 Interactive Pillar Connector Chips -> smooth-scroll & activate Pillar in Section 3 */}
          <div className="mt-8 p-4 rounded-2xl bg-ivory-warm/80 border border-forest/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <span className="text-xs font-bold uppercase tracking-wider text-forest-ink/65">
              Jump directly to any Pillar below:
            </span>
            <div className="flex flex-wrap gap-2">
              {EXP_PILLARS.map((pillar) => (
                <button
                  key={pillar.id}
                  onClick={() => jumpToPillar(pillar.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    activePillarId === pillar.id
                      ? 'bg-forest text-paper shadow-xs'
                      : 'bg-paper text-forest-ink border border-forest/14 hover:border-forest/40'
                  }`}
                >
                  <span className="font-mono opacity-75">{pillar.num}</span>
                  <span>{pillar.name}</span>
                  {pillar.isHumanAnchor && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber/25 text-amber-ink font-bold">
                      Anchor
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 3: FIVE PILLARS ASYMMETRIC SHOWCASE (STICKY RIGHT STAGE)
         ===================================================================== */}
      <section
        id="five-pillars"
        ref={pillarsSectionRef}
        className="py-16 sm:py-20 border-b border-forest/10 bg-paper/60 scroll-mt-24"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-ink">
                Five Connected Pillars
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-forest-ink mt-1.5">
                Designed as one coherent architecture, anchored in human community
              </h2>
            </div>
            <button
              onClick={() => navigatePublic('/features')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest hover:underline underline-offset-4 cursor-pointer self-start md:self-end"
            >
              Inspect full Five Pillars specification
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Mobile Pillar Selector Strip (< lg) */}
          <div
            className="lg:hidden flex items-center gap-2 overflow-x-auto pb-3 mb-4"
            role="tablist"
            aria-label="Five Pillars mobile selector"
            onKeyDown={(e) => {
              const currentIdx = EXP_PILLARS.findIndex((p) => p.id === activePillar.id);
              handleTabListKeyDown(e, EXP_PILLARS, currentIdx, (_, p) => setActivePillarId(p.id));
            }}
          >
            {EXP_PILLARS.map((pillar) => {
              const isActive = pillar.id === activePillar.id;
              return (
                <button
                  key={pillar.id}
                  role="tab"
                  aria-selected={isActive}
                  aria-controls="pillar-stage-panel"
                  tabIndex={isActive ? 0 : -1}
                  onClick={() => setActivePillarId(pillar.id)}
                  className={`shrink-0 px-3.5 py-2.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-forest text-paper border-forest shadow-xs'
                      : 'bg-paper text-forest-ink border-forest/14'
                  }`}
                >
                  <span className="font-mono opacity-75 mr-1.5">{pillar.num}</span>
                  {pillar.name}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left 5 Cols: Numbered Pillar Selector (Desktop) */}
            <div
              className="hidden lg:block lg:col-span-5 space-y-2.5"
              role="tablist"
              aria-label="Five Pillars selector"
              aria-orientation="vertical"
              onKeyDown={(e) => {
                const currentIdx = EXP_PILLARS.findIndex((p) => p.id === activePillar.id);
                handleTabListKeyDown(e, EXP_PILLARS, currentIdx, (_, p) => setActivePillarId(p.id), 'vertical');
              }}
            >
              {EXP_PILLARS.map((pillar) => {
                const isActive = pillar.id === activePillar.id;
                return (
                  <button
                    key={pillar.id}
                    id={`pillar-tab-${pillar.id}`}
                    role="tab"
                    aria-selected={isActive}
                    aria-controls="pillar-stage-panel"
                    tabIndex={isActive ? 0 : -1}
                    onClick={() => setActivePillarId(pillar.id)}
                    className={`w-full text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                      isActive
                        ? 'bg-forest text-paper border-forest shadow-md'
                        : 'bg-paper text-forest-ink border-forest/12 hover:border-forest/35 hover:bg-ivory/70'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`font-mono text-xs font-bold px-2 py-0.5 rounded-md ${
                            isActive ? 'bg-amber text-forest-deep' : 'bg-ivory-warm text-amber-ink'
                          }`}
                        >
                          {pillar.num}
                        </span>
                        <span className="font-serif text-lg font-semibold">{pillar.name}</span>
                      </div>
                      {pillar.isHumanAnchor && (
                        <span
                          className={`text-[11px] font-bold px-2 py-0.5 rounded-md ${
                            isActive ? 'bg-paper/15 text-amber' : 'bg-amber-tint text-amber-ink'
                          }`}
                        >
                          Human Anchor
                        </span>
                      )}
                    </div>
                    <p
                      className={`text-xs mt-1.5 leading-relaxed ${
                        isActive ? 'text-paper/82' : 'text-forest-ink/70'
                      }`}
                    >
                      {pillar.tag}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Right 7 Cols: Sticky Detail Stage */}
            <div
              id="pillar-stage-panel"
              role="tabpanel"
              aria-labelledby={`pillar-tab-${activePillar.id}`}
              className="lg:col-span-7 lg:sticky lg:top-28"
            >
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.div
                  key={activePillar.id}
                  initial={reduced ? { opacity: 1 } : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduced ? { opacity: 0 } : { opacity: 0, y: -10 }}
                  transition={{ duration: HOMEPAGE_MOTION.durations.stage, ease: HOMEPAGE_MOTION.ease }}
                  className="mc-card rounded-2xl p-6 sm:p-7 space-y-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-mono font-bold uppercase tracking-wider text-amber-ink">
                      Pillar {activePillar.num} · {activePillar.tag}
                    </span>
                    <IntegrityBadge classification={activePillar.classification} />
                  </div>

                  <div>
                    <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-forest-ink leading-snug">
                      {activePillar.headline}
                    </h3>
                    <p className="mt-2.5 text-sm sm:text-base text-forest-ink/78 leading-relaxed">
                      {activePillar.purpose}
                    </p>
                  </div>

                  {/* Dedicated Animated Community Human Anchor SVG Banner */}
                  {activePillar.isHumanAnchor && <CommunityAnchorArtSVG />}

                  {/* Capabilities Checklist */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {activePillar.capabilities.map((cap) => (
                      <div
                        key={cap}
                        className="p-3 rounded-xl bg-ivory/80 border border-forest/10 flex items-start gap-2.5 text-xs sm:text-sm text-forest-ink/85"
                      >
                        <CheckCircle2 className="w-4 h-4 text-forest shrink-0 mt-0.5" />
                        <span>{cap}</span>
                      </div>
                    ))}
                  </div>

                  {/* Mini Realistic UI Preview */}
                  <div className="rounded-xl bg-ivory-warm/75 border border-forest/12 p-4">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-forest-ink/60 mb-2.5">
                      {activePillar.previewTitle}
                    </p>
                    <div className="divide-y divide-forest/10">
                      {activePillar.previewRows.map((row) => (
                        <div key={row.label} className="py-2 flex items-center justify-between gap-3 text-xs sm:text-sm">
                          <span className="font-medium text-forest-ink">{row.label}</span>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className="font-mono font-bold text-forest-ink">{row.value}</span>
                            <StatusBadge tone="neutral">{row.status}</StatusBadge>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 4: COMMUNITY STORIES (ILLUSTRATIVE KENYAN SCENARIOS — NOT TESTIMONIALS)
         ===================================================================== */}
      <section className="py-16 sm:py-20 border-b border-forest/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
            <div className="max-w-2xl">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-ink">
                Illustrative Kenyan Scenarios
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-forest-ink mt-1.5">
                How real Kenyan circles put MyCircle to work
              </h2>
            </div>
            <IntegrityBadge classification="Demonstrated Concept" label="Illustrative Scenarios · Not Testimonials" />
          </div>

          {/* Explicit Non-Testimonial Disclosure Banner */}
          <div className="mb-8 px-4 py-3 rounded-xl bg-amber-tint/70 border border-amber/35 flex items-start gap-3 text-xs text-forest-ink/85">
            <Info className="w-4 h-4 text-amber-ink shrink-0 mt-0.5" />
            <p>
              <strong>Illustrative Reference Scenarios Only:</strong> The five Kenyan community scenarios below demonstrate how MyCircle workflows serve chamas, welfare groups, investment clubs, associations, and cooperatives. They are illustrative prototypes—not actual customer testimonials or live member endorsements.
            </p>
          </div>

          {/* Asymmetric Magazine Grid: 1 Featured Left + 4 Stacked Right */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Featured Large Story Card */}
            <SpotlightTiltCard className="lg:col-span-6 flex flex-col">
              <ParallaxFrame offset={8}>
                <StorySceneSVG scene={featuredStory.scene} featured />
              </ParallaxFrame>
              <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <span className="text-xs font-bold text-amber-ink">{featuredStory.location}</span>
                    <IntegrityBadge classification="Demonstrated Concept" label="Illustrative Scenario" />
                  </div>
                  <EditorialCurtain>
                    <h3 className="font-serif text-2xl font-semibold text-forest-ink leading-snug">
                      {featuredStory.title}
                    </h3>
                  </EditorialCurtain>
                  <p className="mt-3 text-sm text-forest-ink/80 leading-relaxed">{featuredStory.scenario}</p>
                </div>
                <div className="pt-4 border-t border-forest/10 space-y-3">
                  <div className="flex flex-wrap gap-1.5">
                    {featuredStory.pillarsUsed.map((p) => (
                      <StatusBadge key={p} tone="approved">
                        {p}
                      </StatusBadge>
                    ))}
                  </div>
                  <p className="text-xs italic text-forest-ink/65">{featuredStory.outcomeNote}</p>
                </div>
              </div>
            </SpotlightTiltCard>

            {/* 4 Stacked Secondary Story Cards in 2x2 Grid */}
            <StaggerCascade inView className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
              {secondaryStories.map((story) => (
                <CascadeItem key={story.id} combo="scaleSoft">
                  <SpotlightTiltCard className="h-full flex flex-col">
                    <StorySceneSVG scene={story.scene} />
                    <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="text-[11px] font-bold text-amber-ink truncate">{story.location}</span>
                          <IntegrityBadge classification="Demonstrated Concept" label="Illustrative" />
                        </div>
                        <h3 className="font-serif text-base font-semibold text-forest-ink leading-snug">
                          {story.title}
                        </h3>
                        <p className="mt-2 text-xs text-forest-ink/75 leading-relaxed">{story.scenario}</p>
                      </div>
                      <div className="pt-2.5 border-t border-forest/10 flex flex-wrap gap-1">
                        {story.pillarsUsed.map((p) => (
                          <span
                            key={p}
                            className="text-[11px] px-2 py-0.5 rounded bg-ivory-warm text-forest-ink/75 font-medium"
                          >
                            {p}
                          </span>
                        ))}
                      </div>
                    </div>
                  </SpotlightTiltCard>
                </CascadeItem>
              ))}
            </StaggerCascade>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 5: WHO MYCIRCLE SERVES + 5-CARD MINI STRIP
         ===================================================================== */}
      <section className="py-16 sm:py-20 border-b border-forest/10 bg-paper/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-8">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-ink">
              Who MyCircle Serves
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-forest-ink mt-1.5">
              Built for every stage of Kenyan collective life
            </h2>
          </div>

          {/* Interactive Audience Tabs */}
          <div
            className="flex items-center gap-2 overflow-x-auto pb-2 mb-6"
            role="tablist"
            aria-label="Audience solutions"
            onKeyDown={(e) => {
              const currentIdx = EXP_AUDIENCES.findIndex((a) => a.slug === activeAudience.slug);
              handleTabListKeyDown(e, EXP_AUDIENCES, currentIdx, (_, aud) => setActiveAudienceSlug(aud.slug));
            }}
          >
            {EXP_AUDIENCES.map((aud) => {
              const active = aud.slug === activeAudience.slug;
              return (
                <button
                  key={aud.slug}
                  id={`audience-tab-${aud.slug}`}
                  role="tab"
                  aria-selected={active}
                  aria-controls="audience-panel"
                  tabIndex={active ? 0 : -1}
                  onClick={() => setActiveAudienceSlug(aud.slug)}
                  className={`relative shrink-0 px-4 py-2 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'text-paper'
                      : 'bg-paper border border-forest/14 text-forest-ink/80 hover:border-forest/40'
                  }`}
                >
                  {active && (
                    reduced ? (
                      <span className="absolute inset-0 rounded-xl bg-forest shadow-xs" />
                    ) : (
                      <motion.span
                        layoutId="audience-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-xl bg-forest shadow-xs"
                      />
                    )
                  )}
                  <span className="relative z-10">{aud.shortTitle}</span>
                </button>
              );
            })}
          </div>

          {/* Active Audience 2-Column Detail Panel */}
          <div id="audience-panel" role="tabpanel" aria-labelledby={`audience-tab-${activeAudience.slug}`}>
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div
                key={activeAudience.slug}
                initial={reduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
                transition={{ duration: HOMEPAGE_MOTION.durations.stage, ease: HOMEPAGE_MOTION.ease }}
                className="mc-card rounded-2xl p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6"
              >
              <div className="lg:col-span-7 space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <IntegrityBadge classification={activeAudience.classification} />
                  {activeAudience.recommendedPillars.map((p) => (
                    <StatusBadge key={p} tone="neutral">
                      Pillar: {p}
                    </StatusBadge>
                  ))}
                </div>
                <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-forest-ink">
                  {activeAudience.title}
                </h3>
                <p className="text-sm sm:text-base font-medium text-forest">{activeAudience.tagline}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div className="p-4 rounded-xl bg-ivory-warm/75 border border-forest/10">
                    <p className="text-xs font-bold uppercase tracking-wider text-status-danger-ink">Common Friction</p>
                    <p className="text-xs sm:text-sm text-forest-ink/80 mt-1.5 leading-relaxed">
                      {activeAudience.painPoint}
                    </p>
                  </div>
                  <div className="p-4 rounded-xl bg-status-approved-bg/50 border border-emerald-800/15">
                    <p className="text-xs font-bold uppercase tracking-wider text-status-approved-ink">
                      With MyCircle
                    </p>
                    <p className="text-xs sm:text-sm text-forest-ink/85 mt-1.5 leading-relaxed">
                      {activeAudience.howMyCircleHelps}
                    </p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 flex flex-col justify-between p-5 rounded-xl bg-ivory/90 border border-forest/10">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-forest-ink/60 mb-3">
                    Key Capabilities Activated
                  </p>
                  <ul className="space-y-3">
                    {activeAudience.outcomes.map((out) => (
                      <li key={out} className="flex items-start gap-2.5 text-sm text-forest-ink/85">
                        <CheckCircle2 className="w-4 h-4 text-forest shrink-0 mt-0.5" />
                        <span>{out}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="mt-6 pt-4 border-t border-forest/10 flex flex-wrap gap-2">
                  <button
                    onClick={() => navigatePublic(`/solutions/${activeAudience.slug}` as PublicRoute)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-forest text-paper text-xs font-semibold hover:bg-forest-mid cursor-pointer"
                  >
                    Read Full Solution Brief
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => enterMemberWorkspace('home')}
                    className="px-4 py-2 rounded-xl border border-forest/20 text-xs font-semibold text-forest-ink hover:bg-paper cursor-pointer"
                  >
                    Try Live Demo
                  </button>
                </div>
              </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* 5-Card Interactive Mini Overview Strip */}
          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {EXP_AUDIENCES.map((aud) => {
              const active = aud.slug === activeAudience.slug;
              return (
                <button
                  key={aud.slug}
                  onClick={() => setActiveAudienceSlug(aud.slug)}
                  className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                    active
                      ? 'bg-forest/8 border-forest/40 shadow-xs'
                      : 'bg-paper border-forest/10 hover:border-forest/30'
                  }`}
                >
                  <p className="text-xs font-bold text-forest-ink">{aud.shortTitle}</p>
                  <p className="text-[11px] text-forest-ink/65 mt-1 line-clamp-2">{aud.tagline}</p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 6: HOW MYCIRCLE WORKS (5-STAGE CONNECTED JOURNEY)
         ===================================================================== */}
      <section className="py-16 sm:py-20 border-b border-forest/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-ink">
                Five-Stage Connected Journey
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-forest-ink mt-1.5">
                How MyCircle works from first sign-in to lasting institutional memory
              </h2>
            </div>
            <button
              onClick={() => navigatePublic('/how-it-works')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest hover:underline underline-offset-4 cursor-pointer"
            >
              Full How It Works guide
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Mobile 01-05 Stepper (< lg) */}
          <div
            className="lg:hidden flex items-center gap-2 overflow-x-auto pb-3 mb-4"
            role="tablist"
            aria-label="Five stages of MyCircle mobile stepper"
            onKeyDown={(e) =>
              handleTabListKeyDown(e, EXP_HOW_STAGES, activeHowIdx, (idx) => setActiveHowIdx(idx))
            }
          >
            {EXP_HOW_STAGES.map((stg, idx) => {
              const active = idx === activeHowIdx;
              return (
                <button
                  key={stg.id}
                  role="tab"
                  aria-selected={active}
                  aria-controls="how-stage-panel"
                  tabIndex={active ? 0 : -1}
                  onClick={() => setActiveHowIdx(idx)}
                  className={`shrink-0 px-3.5 py-2.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer flex items-center gap-2 ${
                    active
                      ? 'bg-forest text-paper border-forest shadow-xs'
                      : 'bg-paper text-forest-ink border-forest/14'
                  }`}
                >
                  <span className="font-mono opacity-80">{stg.num}</span>
                  <span>{stg.title}</span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left 5 Cols: Vertical 5-Stage Selector (Desktop) */}
            <div
              className="hidden lg:block lg:col-span-5 space-y-2.5"
              role="tablist"
              aria-label="Five stages of MyCircle"
              aria-orientation="vertical"
              onKeyDown={(e) =>
                handleTabListKeyDown(e, EXP_HOW_STAGES, activeHowIdx, (idx) => setActiveHowIdx(idx), 'vertical')
              }
            >
              {EXP_HOW_STAGES.map((stg, idx) => {
                const active = idx === activeHowIdx;
                return (
                  <button
                    key={stg.id}
                    id={`how-tab-${stg.id}`}
                    role="tab"
                    aria-selected={active}
                    aria-controls="how-stage-panel"
                    tabIndex={active ? 0 : -1}
                    onClick={() => setActiveHowIdx(idx)}
                    className={`w-full text-left p-4 rounded-2xl border transition-all cursor-pointer flex items-start gap-3.5 ${
                      active
                        ? 'bg-forest text-paper border-forest shadow-md'
                        : 'bg-paper text-forest-ink border-forest/12 hover:border-forest/35'
                    }`}
                  >
                    <span
                      className={`w-8 h-8 rounded-lg font-mono text-xs font-bold flex items-center justify-center shrink-0 ${
                        active ? 'bg-amber text-forest-deep' : 'bg-ivory-warm text-amber-ink'
                      }`}
                    >
                      {stg.num}
                    </span>
                    <div>
                      <p className="font-serif text-lg font-semibold leading-tight">{stg.title}</p>
                      <p className={`text-xs mt-1 ${active ? 'text-paper/80' : 'text-forest-ink/68'}`}>
                        {stg.subtitle}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Right 7 Cols: Synchronized Live Stage Preview Card */}
            <div
              id="how-stage-panel"
              role="tabpanel"
              aria-labelledby={`how-tab-${activeHowStage.id}`}
              className="lg:col-span-7"
            >
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.div
                  key={activeHowStage.id}
                  initial={reduced ? { opacity: 1 } : { opacity: 0, x: 14 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={reduced ? { opacity: 0 } : { opacity: 0, x: -10 }}
                  transition={{ duration: HOMEPAGE_MOTION.durations.stage, ease: HOMEPAGE_MOTION.ease }}
                  className="mc-card rounded-2xl p-6 sm:p-8 space-y-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-mono font-bold text-amber-ink">
                      STAGE {activeHowStage.num} OF 05
                    </span>
                    <IntegrityBadge classification={activeHowStage.classification} />
                  </div>
                  <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-forest-ink">
                    {activeHowStage.title} — {activeHowStage.subtitle}
                  </h3>
                  <p className="text-sm sm:text-base text-forest-ink/78 leading-relaxed">
                    {activeHowStage.description}
                  </p>

                  <div className="flex flex-wrap gap-2">
                    {activeHowStage.deliverables.map((del) => (
                      <StatusBadge key={del} tone="approved">
                        {del}
                      </StatusBadge>
                    ))}
                  </div>

                  <div className="rounded-xl bg-ivory-warm/80 border border-forest/12 p-4 space-y-2.5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-forest-ink/60">
                      {activeHowStage.previewHeader}
                    </p>
                    {activeHowStage.previewLines.map((line) => (
                      <div
                        key={line.label}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 py-1.5 border-b last:border-b-0 border-forest/10 text-xs sm:text-sm"
                      >
                        <span className="font-semibold text-forest-ink">{line.label}</span>
                        <span className="text-forest-ink/75">{line.value}</span>
                      </div>
                    ))}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 7: BEYOND THE CORE PLATFORM — GROW TOGETHER & GO FURTHER + HORIZONTAL SHOWCASE
         ===================================================================== */}
      <section className="py-16 sm:py-20 border-b border-forest/10 bg-paper/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-ink">
              Beyond the Core Platform
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-forest-ink mt-1.5">
              Grow Together &amp; Go Further
            </h2>
          </div>

          {/* Dual Dimension Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
            <SpotlightTiltCard className="p-6 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-amber-ink">
                  Dimension 01
                </span>
                <IntegrityBadge classification="Demonstrated Concept" />
              </div>
              <h3 className="font-serif text-2xl font-semibold text-forest-ink">Grow Together</h3>
              <p className="text-sm text-forest-ink/78 leading-relaxed">
                Pool skills, peer mentorship, and structured governance discipline so every circle member builds lasting financial standing and capability.
              </p>
            </SpotlightTiltCard>

            <SpotlightTiltCard className="p-6 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-forest">
                  Dimension 02
                </span>
                <IntegrityBadge classification="Planned Architecture" />
              </div>
              <h3 className="font-serif text-2xl font-semibold text-forest-ink">Go Further</h3>
              <p className="text-sm text-forest-ink/78 leading-relaxed">
                Connect disciplined circles to shared land due diligence, county/institutional tenders, collective bulk procurement, and vetted professional panels.
              </p>
            </SpotlightTiltCard>
          </div>

          {/* Interactive Horizontal Scroll Showcase (All 8 EXPLORE_ITEMS) + Prev/Next + Progress Bar */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-serif text-xl font-semibold text-forest-ink">
                  Illustrative Ecosystem Showcase ({EXP_EXPLORE_ITEMS.length} Briefs)
                </h3>
                <p className="text-xs text-forest-ink/65">
                  Scroll or use Previous / Next to inspect Shared Projects, Opportunities, Skills Exchange &amp; Collective Buying.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => scrollCarousel('prev')}
                  disabled={carouselBounds.atStart}
                  aria-label="Previous showcase items"
                  className="p-2 rounded-xl bg-paper border border-forest/15 text-forest-ink hover:border-forest/40 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => scrollCarousel('next')}
                  disabled={carouselBounds.atEnd}
                  aria-label="Next showcase items"
                  className="p-2 rounded-xl bg-paper border border-forest/15 text-forest-ink hover:border-forest/40 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => navigatePublic('/explore')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-forest text-paper text-xs font-semibold hover:bg-forest-mid cursor-pointer"
                >
                  Open /explore
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Horizontal Scroll Track */}
            <div
              ref={carouselRef}
              onScroll={handleCarouselScroll}
              className="flex gap-4 overflow-x-auto pb-3 snap-x snap-mandatory scroll-smooth"
            >
              {EXP_EXPLORE_ITEMS.map((item, idx) => (
                <div key={item.id} className="w-[300px] sm:w-[340px] shrink-0 snap-start">
                  <SpotlightTiltCard
                    onClick={() => navigatePublic('/explore')}
                    className={`h-full p-5 flex flex-col justify-between space-y-4 transition-colors ${
                      idx === activeCarouselIdx ? 'border-forest/35' : ''
                    }`}
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <StatusBadge tone="neutral">{item.category}</StatusBadge>
                        <IntegrityBadge classification={item.classification} />
                      </div>
                      <h4 className="font-serif text-lg font-semibold text-forest-ink leading-snug">
                        {item.title}
                      </h4>
                      <p className="text-xs text-forest-ink/75 leading-relaxed">{item.summary}</p>
                    </div>
                    <div className="pt-3 border-t border-forest/10 flex items-center justify-between text-xs">
                      <span className="text-forest-ink/65 truncate">{item.circleHost}</span>
                      <span className="font-mono font-bold text-forest shrink-0">{item.valueHint}</span>
                    </div>
                  </SpotlightTiltCard>
                </div>
              ))}
            </div>

            {/* Live Horizontal Scroll Progress Bar */}
            <AnimatedProgressBar percent={carouselProgress} tone="forest" />
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 8: TRUST & ACCOUNTABILITY (ALL 8 SAFEGUARD CARDS + 4-TIER INTEGRITY)
         ===================================================================== */}
      <section className="py-16 sm:py-20 border-b border-forest/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-ink">
                Trust &amp; Accountability Architecture
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-forest-ink mt-1.5">
                Eight structural safeguards—classified transparently
              </h2>
            </div>
            <button
              onClick={() => navigatePublic('/trust')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest hover:underline underline-offset-4 cursor-pointer"
            >
              Read full Trust &amp; Security posture
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <StaggerCascade inView className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {EXP_TRUST_PILLARS.map((tp) => (
              <CascadeItem key={tp.id} combo="rise">
                <SpotlightTiltCard className="h-full p-5 flex flex-col justify-between space-y-3">
                  <div>
                    <IntegrityBadge classification={tp.classification} className="mb-3" />
                    <h3 className="font-serif text-lg font-semibold text-forest-ink leading-snug">
                      {tp.title}
                    </h3>
                    <p className="mt-2 text-xs font-semibold text-forest leading-relaxed">{tp.summary}</p>
                    <p className="mt-1.5 text-xs text-forest-ink/72 leading-relaxed">{tp.detail}</p>
                  </div>
                </SpotlightTiltCard>
              </CascadeItem>
            ))}
          </StaggerCascade>
        </div>
      </section>

      {/* =====================================================================
          SECTION 9: RADICAL HONESTY OVER HYPE (CREDIBILITY SPLIT PANEL)
         ===================================================================== */}
      <section className="py-16 sm:py-20 border-b border-forest/10 bg-paper/65">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mc-card rounded-3xl p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 space-y-4">
              <IntegrityBadge classification="Confirmed Direction" label="Radical Honesty Over Hype" />
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-forest-ink leading-tight">
                What is live in this prototype—and what awaits server buildout
              </h2>
              <p className="text-sm text-forest-ink/78 leading-relaxed">
                Trustworthy financial and governance software never blurs demonstration state with production guarantees. Every screen in MyCircle explicitly separates confirmed design direction, interactive frontend concepts, planned backend architecture, and pending regulatory approvals.
              </p>
              <div className="pt-2 flex flex-wrap gap-2">
                <IntegrityBadge classification="Confirmed Direction" />
                <IntegrityBadge classification="Demonstrated Concept" />
                <IntegrityBadge classification="Planned Architecture" />
                <IntegrityBadge classification="Policy Approval Pending" />
              </div>
            </div>

            <StaggerCascade inView className="lg:col-span-7 space-y-3.5">
              {EXP_CREDIBILITY_PHASES.map((ph) => (
                <CascadeItem key={ph.phase} combo="rise">
                  <div className="p-5 rounded-2xl bg-ivory/85 border border-forest/12 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-amber-ink uppercase">{ph.phase}</span>
                      <IntegrityBadge classification={ph.status} />
                    </div>
                    <h3 className="font-serif text-lg font-semibold text-forest-ink">{ph.title}</h3>
                    <p className="text-xs sm:text-sm text-forest-ink/78 leading-relaxed">{ph.summary}</p>
                  </div>
                </CascadeItem>
              ))}
            </StaggerCascade>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 10: CLOSING EDITORIAL CTA
         ===================================================================== */}
      <section className="py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-forest-deep text-paper p-8 sm:p-12 relative overflow-hidden border border-amber/30 shadow-xl">
            <div className="relative z-10 max-w-2xl space-y-5">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber">
                <Sparkles className="w-3.5 h-3.5" />
                Ready to inspect the full ecosystem?
              </span>
              <EditorialCurtain>
                <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-paper leading-tight">
                  Walk through a live Kenyan circle—from Paybill declaration to locked official minutes.
                </h2>
              </EditorialCurtain>
              <p className="text-sm sm:text-base text-paper/80 leading-relaxed">
                Switch effortlessly across five member &amp; officer personas, test secret ballots, bridge passed resolutions into projects, or explore our six illustrative circles.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  onClick={() => enterMemberWorkspace('home')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-amber text-forest-deep text-sm font-bold hover:brightness-105 transition-all cursor-pointer"
                >
                  Open Member Workspace Demo
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => navigatePublic('/discover')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-paper/10 border border-paper/25 text-paper text-sm font-semibold hover:bg-paper/18 transition-all cursor-pointer"
                >
                  <Compass className="w-4 h-4 text-amber" />
                  Discover Circles
                </button>
                <button
                  onClick={() => navigatePublic('/register')}
                  className="inline-flex items-center gap-1.5 px-4 py-3 text-sm font-semibold text-paper/90 hover:text-amber transition-colors cursor-pointer"
                >
                  Create Demo Account
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
