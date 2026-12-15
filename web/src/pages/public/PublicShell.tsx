import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  ChevronDown,
  Compass,
  Menu,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { MyCircleLogo } from '../../components/ui/EditorialArt';
import { ScrollProgressBar, useReducedMotionState } from '../../components/ui/MotionPrimitives';
import { IntegrityBadge } from '../../components/ui/Primitives';
import { PublicRoute } from '../../types/mycircle';
import { EXP_AUDIENCES, EXP_PILLARS } from '../../data/publicExpData';
import { PublicHome } from './PublicHome';
import { PublicCircleProfile, PublicDiscoverCircles, PublicExploreHub } from './PublicExplore';
import { PublicFeatures, PublicHowItWorks, PublicSolutions } from './PublicProductPages';
import {
  PublicAbout,
  PublicAuthPage,
  PublicContact,
  PublicHelp,
  PublicLegalPage,
  PublicPricing,
  PublicTrust,
} from './PublicInfoAndAuth';

type MegaMenuKey = 'product' | 'solutions' | 'explore' | null;

export function PublicShell() {
  const { state, apiUser, navigatePublic, enterMemberWorkspace, openGovernanceSuite, setExperience, signOutUser, setLanguage, toggleReducedMotion } = useApp();
  const reduced = useReducedMotionState();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openMega, setOpenMega] = useState<MegaMenuKey>(null);
  const [mobileAccordion, setMobileAccordion] = useState<MegaMenuKey>('product');
  const [scrolled, setScrolled] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  const route = state.publicRoute;

  const isDarkHeroRoute =
    route === '/' ||
    route === '/how-it-works' ||
    route === '/features' ||
    route === '/solutions' ||
    route.startsWith('/solutions/') ||
    route === '/about' ||
    route === '/trust' ||
    route === '/pricing' ||
    route === '/help' ||
    route === '/contact';

  const isTransparent = isDarkHeroRoute && !scrolled && !mobileMenuOpen && !openMega;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [route]);

  const go = (r: PublicRoute) => {
    setMobileMenuOpen(false);
    setOpenMega(null);
    navigatePublic(r);
  };

  // Close desktop mega-menu on Escape or outside click
  useEffect(() => {
    if (!openMega) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenMega(null);
    };
    const onClickOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenMega(null);
      }
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, [openMega]);

  // Close mobile drawer on Escape
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileMenuOpen]);

  const renderPage = () => {
    if (route === '/') return <PublicHome />;
    if (route === '/how-it-works') return <PublicHowItWorks />;
    if (route === '/explore') return <PublicExploreHub />;
    if (route === '/discover') return <PublicDiscoverCircles />;
    if (route.startsWith('/circles/')) {
      const slug = route.replace('/circles/', '');
      return <PublicCircleProfile slug={slug} />;
    }
    if (route === '/features') return <PublicFeatures />;
    if (route === '/solutions') return <PublicSolutions />;
    if (route.startsWith('/solutions/')) {
      const audience = route.replace('/solutions/', '');
      return <PublicSolutions initialAudience={audience} />;
    }
    if (route === '/about') return <PublicAbout />;
    if (route === '/trust') return <PublicTrust />;
    if (route === '/pricing') return <PublicPricing />;
    if (route === '/help') return <PublicHelp />;
    if (route === '/contact') return <PublicContact />;
    if (route === '/login' || route === '/register' || route === '/forgot-password') {
      return <PublicAuthPage mode={route.slice(1) as 'login' | 'register' | 'forgot-password'} />;
    }
    if (
      route === '/privacy' ||
      route === '/terms' ||
      route === '/community-guidelines' ||
      route === '/cookies' ||
      route === '/accessibility' ||
      route === '/support'
    ) {
      return <PublicLegalPage page={route.slice(1)} />;
    }
    return <PublicHome />;
  };

  const isProductActive = route === '/features' || route === '/how-it-works';
  const isSolutionsActive = route === '/solutions' || route.startsWith('/solutions/');
  const isExploreActive = route === '/explore' || route === '/discover' || route.startsWith('/circles/');

  return (
    <div className="min-h-screen flex flex-col bg-ivory text-forest-ink">
      {/* Hairline Reading Progress Bar (auto-disabled under Reduced Motion) */}
      <ScrollProgressBar />

      {/* Editorial Public Header with Keyboard-Accessible Desktop Mega-Menus */}
      <header
        ref={headerRef}
        className={`sticky top-0 z-30 transition-all duration-300 border-b ${
          isTransparent
            ? 'bg-forest-deep/15 backdrop-blur-[6px] border-paper/10 text-paper'
            : 'bg-ivory/95 backdrop-blur-md border-forest/10 text-forest-ink shadow-xs'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <button
            onClick={() => go('/')}
            className="cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-forest rounded-lg"
            aria-label="MyCircle Home"
          >
            <MyCircleLogo dark={isTransparent} />
          </button>

          {/* Desktop Navigation with Mega-Menus */}
          <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
            {/* Product Mega Trigger */}
            <button
              type="button"
              aria-expanded={openMega === 'product'}
              aria-controls="mega-product"
              onClick={() => setOpenMega((prev) => (prev === 'product' ? null : 'product'))}
              className={`inline-flex items-center gap-1 px-3 py-2 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                isTransparent
                  ? isProductActive || openMega === 'product'
                    ? 'text-paper bg-paper/15'
                    : 'text-paper/85 hover:text-paper hover:bg-paper/10'
                  : isProductActive || openMega === 'product'
                    ? 'text-forest bg-forest/8'
                    : 'text-forest-ink/75 hover:text-forest-ink hover:bg-forest/5'
              }`}
            >
              Product
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ${
                  openMega === 'product' ? 'rotate-180' : ''
                }`}
              />
            </button>

            {/* Solutions Mega Trigger */}
            <button
              type="button"
              aria-expanded={openMega === 'solutions'}
              aria-controls="mega-solutions"
              onClick={() => setOpenMega((prev) => (prev === 'solutions' ? null : 'solutions'))}
              className={`inline-flex items-center gap-1 px-3 py-2 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                isTransparent
                  ? isSolutionsActive || openMega === 'solutions'
                    ? 'text-paper bg-paper/15'
                    : 'text-paper/85 hover:text-paper hover:bg-paper/10'
                  : isSolutionsActive || openMega === 'solutions'
                    ? 'text-forest bg-forest/8'
                    : 'text-forest-ink/75 hover:text-forest-ink hover:bg-forest/5'
              }`}
            >
              Solutions
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ${
                  openMega === 'solutions' ? 'rotate-180' : ''
                }`}
              />
            </button>

            {/* Explore Mega Trigger */}
            <button
              type="button"
              aria-expanded={openMega === 'explore'}
              aria-controls="mega-explore"
              onClick={() => setOpenMega((prev) => (prev === 'explore' ? null : 'explore'))}
              className={`inline-flex items-center gap-1 px-3 py-2 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                isTransparent
                  ? isExploreActive || openMega === 'explore'
                    ? 'text-paper bg-paper/15'
                    : 'text-paper/85 hover:text-paper hover:bg-paper/10'
                  : isExploreActive || openMega === 'explore'
                    ? 'text-forest bg-forest/8'
                    : 'text-forest-ink/75 hover:text-forest-ink hover:bg-forest/5'
              }`}
            >
              Explore
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ${
                  openMega === 'explore' ? 'rotate-180' : ''
                }`}
              />
            </button>

            {/* Direct Links */}
            {[
              { label: 'Trust', route: '/trust' as PublicRoute },
              { label: 'Pricing', route: '/pricing' as PublicRoute },
              { label: 'Help', route: '/help' as PublicRoute },
            ].map((item) => (
              <button
                key={item.route}
                onClick={() => go(item.route)}
                className={`px-3 py-2 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  isTransparent
                    ? route === item.route
                      ? 'text-paper bg-paper/15'
                      : 'text-paper/85 hover:text-paper hover:bg-paper/10'
                    : route === item.route
                      ? 'text-forest bg-forest/8'
                      : 'text-forest-ink/75 hover:text-forest-ink hover:bg-forest/5'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Right Actions */}
          <div className="hidden md:flex items-center gap-2.5 shrink-0">
            {apiUser ? (
              <>
                {apiUser.platformRole && (
                  <button
                    onClick={() => setExperience('admin')}
                    className={`px-3.5 py-2 text-sm font-semibold rounded-xl transition-colors whitespace-nowrap cursor-pointer ${
                      isTransparent
                        ? 'border border-amber/50 text-amber hover:bg-paper/12'
                        : 'border border-forest/20 text-forest hover:bg-forest/8'
                    }`}
                  >
                    Admin Console
                  </button>
                )}
                <button
                  onClick={() => enterMemberWorkspace('home')}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer shadow-xs ${
                    isTransparent
                      ? 'bg-ivory text-forest-ink hover:bg-paper'
                      : 'bg-forest text-paper hover:bg-forest-mid'
                  }`}
                >
                  My Workspace
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => signOutUser()}
                  className={`px-3 py-2 text-xs font-semibold rounded-xl transition-colors whitespace-nowrap cursor-pointer ${
                    isTransparent ? 'text-paper/80 hover:text-paper' : 'text-forest-ink/70 hover:text-forest-ink'
                  }`}
                >
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => go('/login')}
                  className={`px-3.5 py-2 text-sm font-semibold rounded-xl transition-colors whitespace-nowrap cursor-pointer ${
                    isTransparent
                      ? 'border border-paper/30 text-paper hover:bg-paper/12'
                      : 'text-forest-ink hover:text-forest'
                  }`}
                >
                  Sign In
                </button>
                <button
                  onClick={() => go('/register')}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer shadow-xs ${
                    isTransparent
                      ? 'bg-ivory text-forest-ink hover:bg-paper'
                      : 'bg-forest text-paper hover:bg-forest-mid'
                  }`}
                >
                  Get Started
                  <ArrowRight className="w-4 h-4" />
                </button>
              </>
            )}
          </div>

          {/* Mobile Drawer Trigger */}
          <button
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open navigation menu"
            className={`lg:hidden p-2 rounded-lg cursor-pointer ${
              isTransparent ? 'text-paper hover:bg-paper/10' : 'text-forest-ink hover:bg-forest/8'
            }`}
          >
            <Menu className="w-6 h-6" />
          </button>
        </div>

        {/* Desktop Spring-Animated Mega-Menu Dropdown Panel */}
        <AnimatePresence>
          {openMega && (
            <motion.div
              id={`mega-${openMega}`}
              key={openMega}
              initial={reduced ? { opacity: 1 } : { opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="hidden lg:block absolute left-0 right-0 top-full bg-paper border-b border-forest/15 shadow-xl"
            >
              <div className="max-w-7xl mx-auto px-6 lg:px-8 py-6">
                {openMega === 'product' && (
                  <div className="grid grid-cols-12 gap-6">
                    <div className="col-span-8">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-forest-ink/55 mb-3">
                        The Five Pillars of MyCircle
                      </p>
                      <div className="grid grid-cols-2 gap-3">
                        {EXP_PILLARS.map((pillar) => (
                          <button
                            key={pillar.id}
                            onClick={() => go('/features')}
                            className="text-left p-3 rounded-xl border border-forest/10 hover:border-forest/30 hover:bg-ivory/80 transition-all cursor-pointer group"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-semibold text-sm text-forest-ink group-hover:text-forest">
                                <span className="font-mono text-xs text-amber-ink mr-1.5">{pillar.num}</span>
                                {pillar.name}
                              </span>
                              <IntegrityBadge classification={pillar.classification} />
                            </div>
                            <p className="text-xs text-forest-ink/70 mt-1 line-clamp-1">{pillar.tag}</p>
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="col-span-4 rounded-2xl bg-ivory-warm/80 border border-forest/10 p-5 flex flex-col justify-between">
                      <div>
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-ink">
                          <Compass className="w-3.5 h-3.5" />
                          Connected Architecture
                        </span>
                        <h4 className="font-serif text-lg font-semibold text-forest-ink mt-1.5">
                          How MyCircle Works in 5 Stages
                        </h4>
                        <p className="text-xs text-forest-ink/75 mt-1.5 leading-relaxed">
                          From one unified personal identity to structured meetings, secret ballots, and bridged projects.
                        </p>
                      </div>
                      <div className="mt-4 flex flex-col gap-2">
                        <button
                          onClick={() => go('/how-it-works')}
                          className="inline-flex items-center justify-between px-3.5 py-2 rounded-lg bg-forest text-paper text-xs font-semibold hover:bg-forest-mid cursor-pointer"
                        >
                          Explore How It Works
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            setOpenMega(null);
                            openGovernanceSuite('kbc', 'overview');
                          }}
                          className="inline-flex items-center justify-between px-3.5 py-2 rounded-lg border border-forest/20 text-forest-ink text-xs font-semibold hover:bg-paper cursor-pointer"
                        >
                          Inspect Spec 04 Governance Suite
                          <ShieldCheck className="w-3.5 h-3.5 text-forest" />
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {openMega === 'solutions' && (
                  <div className="grid grid-cols-12 gap-6">
                    <div className="col-span-9">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-forest-ink/55 mb-3">
                        Who MyCircle Serves Across Kenya & Diaspora
                      </p>
                      <div className="grid grid-cols-3 gap-3">
                        {EXP_AUDIENCES.map((aud) => (
                          <button
                            key={aud.slug}
                            onClick={() => go(`/solutions/${aud.slug}` as PublicRoute)}
                            className="text-left p-3.5 rounded-xl border border-forest/10 hover:border-forest/30 hover:bg-ivory/80 transition-all cursor-pointer group"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-semibold text-sm text-forest-ink group-hover:text-forest">
                                {aud.shortTitle}
                              </span>
                            </div>
                            <p className="text-xs text-forest-ink/70 mt-1 line-clamp-2">{aud.tagline}</p>
                            <div className="mt-2">
                              <IntegrityBadge classification={aud.classification} />
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="col-span-3 rounded-2xl bg-ivory-warm/80 border border-forest/10 p-5 flex flex-col justify-between">
                      <div>
                        <Users className="w-5 h-5 text-forest" />
                        <h4 className="font-serif text-lg font-semibold text-forest-ink mt-2">
                          Compare All Group Types
                        </h4>
                        <p className="text-xs text-forest-ink/75 mt-1 leading-relaxed">
                          See how rules, welfare privacy, and ledgers adapt to your group’s structure.
                        </p>
                      </div>
                      <button
                        onClick={() => go('/solutions')}
                        className="mt-4 inline-flex items-center justify-between px-3.5 py-2 rounded-lg bg-forest text-paper text-xs font-semibold hover:bg-forest-mid cursor-pointer"
                      >
                        All Solutions
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}

                {openMega === 'explore' && (
                  <div className="grid grid-cols-12 gap-6">
                    <div className="col-span-4">
                      <button
                        onClick={() => go('/explore')}
                        className="w-full h-full text-left p-4 rounded-2xl border border-forest/12 hover:border-forest/35 hover:bg-ivory/85 transition-all cursor-pointer flex flex-col justify-between"
                      >
                        <div>
                          <div className="flex items-center justify-between">
                            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-ink">
                              <Sparkles className="w-3.5 h-3.5" />
                              /explore
                            </span>
                            <IntegrityBadge classification="Demonstrated Concept" />
                          </div>
                          <h4 className="font-serif text-lg font-semibold text-forest-ink mt-2">
                            Ecosystem Explorer Hub
                          </h4>
                          <p className="text-xs text-forest-ink/75 mt-1 leading-relaxed">
                            Browse Shared Projects, Opportunities, Skills Exchange, and Collective Buying briefs.
                          </p>
                        </div>
                        <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-forest">
                          Open Explore Hub <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </button>
                    </div>

                    <div className="col-span-4">
                      <button
                        onClick={() => go('/discover')}
                        className="w-full h-full text-left p-4 rounded-2xl border border-forest/12 hover:border-forest/35 hover:bg-ivory/85 transition-all cursor-pointer flex flex-col justify-between"
                      >
                        <div>
                          <div className="flex items-center justify-between">
                            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-forest">
                              <Compass className="w-3.5 h-3.5" />
                              /discover
                            </span>
                            <IntegrityBadge classification="Demonstrated Concept" />
                          </div>
                          <h4 className="font-serif text-lg font-semibold text-forest-ink mt-2">
                            Discover Circles Directory
                          </h4>
                          <p className="text-xs text-forest-ink/75 mt-1 leading-relaxed">
                            Search all 6 illustrative Kenyan circles—including Public Profiles and Private Privacy-Gated groups.
                          </p>
                        </div>
                        <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-forest">
                          Browse 6 Demo Circles <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </button>
                    </div>

                    <div className="col-span-4 rounded-2xl bg-ivory-warm/80 border border-forest/10 p-4 flex flex-col justify-between">
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-forest-ink/55">
                          Featured Circle Profiles
                        </p>
                        <div className="mt-2.5 space-y-2">
                          <button
                            onClick={() => go('/circles/kilimani-builders-collective')}
                            className="w-full text-left px-3 py-2 rounded-lg bg-paper border border-forest/10 hover:border-forest/30 text-xs font-semibold text-forest-ink cursor-pointer flex items-center justify-between"
                          >
                            <span>Kilimani Builders Collective</span>
                            <ArrowRight className="w-3.5 h-3.5 text-forest" />
                          </button>
                          <button
                            onClick={() => go('/circles/karen-equity-partners')}
                            className="w-full text-left px-3 py-2 rounded-lg bg-paper border border-forest/10 hover:border-forest/30 text-xs font-semibold text-forest-ink cursor-pointer flex items-center justify-between"
                          >
                            <span>Karen Equity Partners (Private Gate)</span>
                            <ArrowRight className="w-3.5 h-3.5 text-amber-ink" />
                          </button>
                          <button
                            onClick={() => go('/circles/umoja-progressive-chama')}
                            className="w-full text-left px-3 py-2 rounded-lg bg-paper border border-forest/10 hover:border-forest/30 text-xs font-semibold text-forest-ink cursor-pointer flex items-center justify-between"
                          >
                            <span>Umoja Progressive Chama</span>
                            <ArrowRight className="w-3.5 h-3.5 text-forest" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Mobile Slide-Out Navigation Drawer with Expandable Sub-Menus */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex justify-end" role="dialog" aria-modal="true" aria-label="Mobile Navigation">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-forest-ink/45 backdrop-blur-[2px]"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 32 }}
              className="relative z-10 w-80 max-w-[88vw] h-full bg-paper border-l border-forest/15 shadow-2xl flex flex-col p-5"
            >
              <div className="flex items-center justify-between pb-4 border-b border-forest/10">
                <MyCircleLogo size="sm" />
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="p-2 rounded-lg hover:bg-forest/8 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto py-4 space-y-2">
                {/* Product Accordion */}
                <div className="rounded-xl border border-forest/10 overflow-hidden">
                  <button
                    onClick={() => setMobileAccordion(mobileAccordion === 'product' ? null : 'product')}
                    className="w-full px-3.5 py-2.5 flex items-center justify-between text-sm font-semibold bg-ivory/60 cursor-pointer"
                  >
                    <span>Product</span>
                    <ChevronDown className={`w-4 h-4 transition-transform ${mobileAccordion === 'product' ? 'rotate-180' : ''}`} />
                  </button>
                  {mobileAccordion === 'product' && (
                    <div className="p-2 space-y-1 bg-paper">
                      <button onClick={() => go('/features')} className="w-full text-left px-3 py-2 rounded-lg text-xs font-semibold hover:bg-forest/5 cursor-pointer">
                        Five Pillars Overview
                      </button>
                      <button onClick={() => go('/how-it-works')} className="w-full text-left px-3 py-2 rounded-lg text-xs font-semibold hover:bg-forest/5 cursor-pointer">
                        How It Works (5 Stages)
                      </button>
                    </div>
                  )}
                </div>

                {/* Solutions Accordion */}
                <div className="rounded-xl border border-forest/10 overflow-hidden">
                  <button
                    onClick={() => setMobileAccordion(mobileAccordion === 'solutions' ? null : 'solutions')}
                    className="w-full px-3.5 py-2.5 flex items-center justify-between text-sm font-semibold bg-ivory/60 cursor-pointer"
                  >
                    <span>Solutions</span>
                    <ChevronDown className={`w-4 h-4 transition-transform ${mobileAccordion === 'solutions' ? 'rotate-180' : ''}`} />
                  </button>
                  {mobileAccordion === 'solutions' && (
                    <div className="p-2 space-y-1 bg-paper">
                      {EXP_AUDIENCES.map((aud) => (
                        <button
                          key={aud.slug}
                          onClick={() => go(`/solutions/${aud.slug}` as PublicRoute)}
                          className="w-full text-left px-3 py-2 rounded-lg text-xs font-semibold hover:bg-forest/5 cursor-pointer"
                        >
                          {aud.shortTitle}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Explore Accordion */}
                <div className="rounded-xl border border-forest/10 overflow-hidden">
                  <button
                    onClick={() => setMobileAccordion(mobileAccordion === 'explore' ? null : 'explore')}
                    className="w-full px-3.5 py-2.5 flex items-center justify-between text-sm font-semibold bg-ivory/60 cursor-pointer"
                  >
                    <span>Explore & Discover</span>
                    <ChevronDown className={`w-4 h-4 transition-transform ${mobileAccordion === 'explore' ? 'rotate-180' : ''}`} />
                  </button>
                  {mobileAccordion === 'explore' && (
                    <div className="p-2 space-y-1 bg-paper">
                      <button onClick={() => go('/explore')} className="w-full text-left px-3 py-2 rounded-lg text-xs font-semibold hover:bg-forest/5 cursor-pointer">
                        Ecosystem Explorer Hub (/explore)
                      </button>
                      <button onClick={() => go('/discover')} className="w-full text-left px-3 py-2 rounded-lg text-xs font-semibold hover:bg-forest/5 cursor-pointer">
                        Discover 6 Circles (/discover)
                      </button>
                    </div>
                  )}
                </div>

                {[
                  { label: 'Trust & Security', route: '/trust' as PublicRoute },
                  { label: 'Pricing', route: '/pricing' as PublicRoute },
                  { label: 'Help Center & Guides', route: '/help' as PublicRoute },
                  { label: 'About MyCircle', route: '/about' as PublicRoute },
                  { label: 'Contact & Partnerships', route: '/contact' as PublicRoute },
                ].map((item) => (
                  <button
                    key={item.route}
                    onClick={() => go(item.route)}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                      route === item.route ? 'bg-forest/10 text-forest' : 'text-forest-ink/80 hover:bg-forest/5'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
              <div className="pt-4 border-t border-forest/10 space-y-2.5">
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    enterMemberWorkspace('home');
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-forest text-paper text-sm font-semibold cursor-pointer"
                >
                  Open Member Demo
                  <ArrowRight className="w-4 h-4" />
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => go('/login')}
                    className="px-3 py-2.5 rounded-xl border border-forest/20 text-sm font-semibold text-forest-ink cursor-pointer"
                  >
                    Sign In
                  </button>
                  <button
                    onClick={() => go('/register')}
                    className="px-3 py-2.5 rounded-xl bg-ivory-warm text-sm font-semibold text-forest-ink cursor-pointer"
                  >
                    Register
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Active Route View */}
      <main className={isDarkHeroRoute ? 'flex-1 -mt-16' : 'flex-1'}>{renderPage()}</main>

      {/* Quiet Editorial Footer — Complete 21-Route Mirror */}
      <footer className="bg-forest-deep text-paper/85 border-t border-amber/25 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-paper/12">
            <div className="lg:col-span-2 space-y-4">
              <MyCircleLogo dark />
              <p className="text-sm text-paper/75 max-w-sm leading-relaxed">
                Non-custodial financial coordination, rule-bound governance, and dignified welfare support crafted for Kenyan chamas, investment clubs, and community associations.
              </p>
              <p className="text-xs text-amber font-medium">
                Nairobi, Kenya · EAT (UTC+3) · KES Native · Non-Custodial by Design
              </p>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-amber mb-3.5">Platform</h4>
              <ul className="space-y-2 text-sm">
                <li><button onClick={() => go('/how-it-works')} className="hover:text-paper cursor-pointer">How It Works</button></li>
                <li><button onClick={() => go('/explore')} className="hover:text-paper cursor-pointer">Explore Ecosystem</button></li>
                <li><button onClick={() => go('/discover')} className="hover:text-paper cursor-pointer">Discover Circles</button></li>
                <li><button onClick={() => go('/features')} className="hover:text-paper cursor-pointer">Five Pillars</button></li>
                <li><button onClick={() => go('/pricing')} className="hover:text-paper cursor-pointer">Pricing</button></li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-amber mb-3.5">Solutions</h4>
              <ul className="space-y-2 text-sm">
                <li><button onClick={() => go('/solutions/chamas')} className="hover:text-paper cursor-pointer">Chamas</button></li>
                <li><button onClick={() => go('/solutions/investment-clubs')} className="hover:text-paper cursor-pointer">Investment Clubs</button></li>
                <li><button onClick={() => go('/solutions/welfare-groups')} className="hover:text-paper cursor-pointer">Welfare Groups</button></li>
                <li><button onClick={() => go('/solutions/associations')} className="hover:text-paper cursor-pointer">Associations</button></li>
                <li><button onClick={() => go('/solutions/cooperatives')} className="hover:text-paper cursor-pointer">Established Orgs & Co-ops</button></li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-amber mb-3.5">Trust & Support</h4>
              <ul className="space-y-2 text-sm">
                <li><button onClick={() => go('/about')} className="hover:text-paper cursor-pointer">About Us</button></li>
                <li><button onClick={() => go('/trust')} className="hover:text-paper cursor-pointer">Trust & Security</button></li>
                <li><button onClick={() => go('/help')} className="hover:text-paper cursor-pointer">Help Center & Guides</button></li>
                <li><button onClick={() => go('/support')} className="hover:text-paper cursor-pointer">Support Desk</button></li>
                <li><button onClick={() => go('/contact')} className="hover:text-paper cursor-pointer">Contact</button></li>
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-paper/65">
            <p>© {new Date().getFullYear()} MyCircle Kenya. Non-custodial collective coordination & governance.</p>
            <div className="flex flex-wrap items-center gap-4">
              <button
                onClick={() => setLanguage(state.language === 'en' ? 'sw' : 'en')}
                className="px-2.5 py-1 rounded-lg bg-paper/10 border border-paper/15 text-paper/90 hover:bg-paper/15 font-semibold cursor-pointer"
              >
                {state.language === 'en' ? 'EN · Switch to Kiswahili' : 'SW · Switch to English'}
              </button>
              <button
                onClick={toggleReducedMotion}
                className="px-2.5 py-1 rounded-lg bg-paper/10 border border-paper/15 text-paper/90 hover:bg-paper/15 font-semibold cursor-pointer"
              >
                {state.reducedMotion ? 'Motion: Reduced' : 'Motion: Standard'}
              </button>
              <button onClick={() => go('/privacy')} className="hover:text-paper cursor-pointer">Privacy</button>
              <button onClick={() => go('/terms')} className="hover:text-paper cursor-pointer">Terms</button>
              <button onClick={() => go('/community-guidelines')} className="hover:text-paper cursor-pointer">Community Guidelines</button>
              <button onClick={() => go('/cookies')} className="hover:text-paper cursor-pointer">Cookies</button>
              <button onClick={() => go('/accessibility')} className="hover:text-paper cursor-pointer">Accessibility</button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
