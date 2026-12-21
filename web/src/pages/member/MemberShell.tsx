import React, { useState } from 'react';
import { GovernanceShell } from '../governance/GovernanceShell';
import { AnimatePresence, motion } from 'motion/react';
import {
  Award,
  Bell,
  Briefcase,
  CalendarDays,
  ChevronRight,
  CircleDollarSign,
  Coins,
  Compass,
  FolderKanban,
  Globe,
  HeartHandshake,
  Home,
  Inbox,
  Landmark,
  LogOut,
  Menu,
  MessageCircle,
  Scale,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useMobileShell } from '../../components/mobile/MobileShellContext';
import { MyCircleLogo } from '../../components/ui/EditorialArt';
import { StatusBadge, SystemStateBanner } from '../../components/ui/Primitives';
import { CircleWorkspaceTab, MemberPersonalTab } from '../../types/mycircle';
import {
  MemberFinancialPassportView,
  MemberHomeView,
  MemberMyCirclesView,
  MemberMyMoneyView,
} from './MemberPersonalViews';
import {
  MemberInboxView,
  MemberOpportunitiesView,
  MemberProfilePrivacyView,
  MemberSkillsView,
} from './MemberCommunityViews';
import {
  MemberEventsView,
  MemberPeopleConnectionsView,
  MemberSocialFeedView,
} from './MemberCommunityHub';
import { MgrWorkspaceView } from './MgrWorkspaceView';
import {
  CircleDisputesView,
  CircleGoalsProjectsView,
  CircleMembersView,
  CircleMoneyLoansView,
  CircleOverviewView,
  CircleWelfareView,
} from './CircleWorkspaceViews';

export function MemberShell() {
  const {
    state,
    apiUser,
    activePersona,
    progressiveOnboarding,
    saveProgressiveOnboarding,
    enterMemberWorkspace,
    openCircleWorkspace,
    openGovernanceSuite,
    setExperience,
    signOutUser,
    toggleReducedMotion,
    setLanguage,
    setSearchOpen,
    startJourney,
    updateState,
    navigatePublic,
  } = useApp();

  const { menuOpen: mobileNavOpen, setMenuOpen: setMobileNavOpen } = useMobileShell();
  const [notifOpen, setNotifOpen] = useState(false);

  const sw = state.language === 'sw';
  const activeCircle =
    state.circles.find((c) => c.id === state.activeCircleId) ??
    state.circles[0] ?? {
      id: 'none',
      slug: 'no-circle',
      name: 'No Circle Joined',
      type: 'Circle',
      status: 'Active' as const,
      location: 'Kenya',
      ruleVersion: 'GOV-RULE-v1.0',
      quorumPercent: 60,
      memberCount: 0,
      eligibleVoters: 0,
      treasurySampleKES: 0,
      pendingContributionsKES: 0,
      monthlyDueKES: 0,
      nextMeetingDate: '—',
      myStanding: 'In Good Standing' as const,
      description: 'Create or join a circle to begin.',
    };
  const unreadNotifs = state.notifications.filter((n) => !n.read).length;
  const unreadInbox = state.inbox.filter((t) => t.unread).length;

  const personalNav: { id: MemberPersonalTab; label: string; icon: React.ComponentType<{ className?: string }>; badge?: number }[] = [
    { id: 'home', label: sw ? 'Nyumbani' : 'Home', icon: Home },
    { id: 'feed', label: sw ? 'Mtiririko wa Jamii' : 'Social Feed', icon: MessageCircle },
    { id: 'my-circles', label: sw ? 'Vikundi Vyangu' : 'My Circles', icon: Users, badge: state.invitations.filter((i) => i.status === 'Pending').length },
    { id: 'people', label: sw ? 'Watu na Mahusiano' : 'People & Connections', icon: Users },
    { id: 'events', label: sw ? 'Matukio' : 'Events', icon: CalendarDays },
    { id: 'my-money', label: sw ? 'Fedha Zangu' : 'My Money', icon: Wallet },
    { id: 'merry-go-round', label: 'Merry-Go-Round', icon: Coins },
    { id: 'passport', label: sw ? 'Pasipoti ya Fedha' : 'Financial Passport', icon: Award },
    { id: 'opportunities', label: sw ? 'Fursa' : 'Opportunities', icon: Briefcase },
    { id: 'skills', label: sw ? 'Ujuzi na Ushauri' : 'Skills & Mentorship', icon: Sparkles },
    { id: 'inbox', label: sw ? 'Ujumbe' : 'Inbox', icon: Inbox, badge: unreadInbox },
    { id: 'profile', label: sw ? 'Wasifu na Faragha' : 'Profile & Privacy', icon: Settings },
  ];

  const circleNav: { id: CircleWorkspaceTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'overview', label: sw ? 'Muhtasari wa Kikundi' : 'Overview', icon: Home },
    { id: 'money', label: sw ? 'Fedha na Mikopo' : 'Money & Loans', icon: CircleDollarSign },
    { id: 'meetings', label: sw ? 'Utawala na Kura' : 'Governance', icon: Landmark },
    { id: 'welfare', label: sw ? 'Ustawi na Dharura' : 'Welfare', icon: HeartHandshake },
    { id: 'goals', label: sw ? 'Malengo na Miradi' : 'Projects & Goals', icon: FolderKanban },
    { id: 'disputes', label: sw ? 'Usuluhishi' : 'Disputes', icon: Scale },
    { id: 'members', label: sw ? 'Wanachama' : 'Members', icon: Users },
  ];

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="px-4 py-4 border-b border-forest/10 flex items-center justify-between">
        <button onClick={() => navigatePublic('/')} className="cursor-pointer">
          <MyCircleLogo size="sm" />
        </button>
        <button
          onClick={() => setMobileNavOpen(false)}
          className="lg:hidden p-1.5 rounded-lg hover:bg-forest/8 cursor-pointer"
          aria-label="Close sidebar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {state.workspaceScope === 'personal' ? (
        <div>
          <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-forest-ink/50 mb-1.5">
            {sw ? 'Nafasi Yangu' : 'My Hub'}
          </p>
          <nav className="space-y-0.5">
            {personalNav.map((item) => {
              const Icon = item.icon;
              const active = state.workspaceScope === 'personal' && state.memberTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    enterMemberWorkspace(item.id);
                    setMobileNavOpen(false);
                  }}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-forest text-paper shadow-xs'
                      : 'text-forest-ink/78 hover:bg-forest/8 hover:text-forest-ink'
                  }`}
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.badge ? (
                    <span
                      className={`text-[11px] font-bold px-1.5 py-0.5 rounded-md tabular-nums ${
                        active ? 'bg-amber text-forest-ink' : 'bg-amber-tint text-amber-ink'
                      }`}
                    >
                      {item.badge}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>
        </div>
        ) : (
        <div>
          <button
            type="button"
            onClick={() => {
              enterMemberWorkspace('home');
              setMobileNavOpen(false);
            }}
            className="w-full flex items-center gap-2 px-3 py-2 mb-3 rounded-xl bg-ivory-warm border border-forest/15 text-xs font-bold text-forest hover:bg-forest/8 transition-colors cursor-pointer"
          >
            <span>←</span>
            <span>{sw ? 'Rudi Nafasi Yangu' : 'Back to My Hub'}</span>
          </button>
          <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-forest-ink/50 mb-2">
            {sw ? 'Kikundi Chako' : 'Circle Context'}
          </p>
          <div className="px-1 mb-2.5">
            <select
              value={state.activeCircleId}
              onChange={(e) => openCircleWorkspace(e.target.value, 'overview')}
              aria-label="Switch active circle"
              className="w-full px-3 py-2 rounded-xl bg-ivory-warm border border-forest/15 text-xs font-bold text-forest-ink focus:outline-none focus:border-forest"
            >
              {state.circles.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}{c.status === 'Archived' && !c.name.includes('(Archived)') ? ' (Archived)' : ''}
                </option>
              ))}
            </select>
          </div>
          <nav className="space-y-0.5">
            {circleNav.map((item) => {
              const Icon = item.icon;
              const active = state.workspaceScope === 'circle' && state.circleTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    openCircleWorkspace(activeCircle.id, item.id);
                    setMobileNavOpen(false);
                  }}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-forest text-paper shadow-xs'
                      : 'text-forest-ink/78 hover:bg-forest/8 hover:text-forest-ink'
                  }`}
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </span>
                </button>
              );
            })}
          </nav>
        </div>
        )}
      </div>

      {/* Persona Footer Card + Role-Gated Admin & Sign Out */}
      <div className="p-3 border-t border-forest/10 bg-ivory/70 space-y-2">
        <div className="flex items-center gap-2.5 px-2 py-1">
          <div className="w-9 h-9 rounded-xl bg-forest text-amber font-bold text-xs flex items-center justify-center shrink-0">
            {activePersona.initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-forest-ink truncate">{activePersona.name}</p>
            <p className="text-[11px] text-forest-ink/65 truncate">
              {activePersona.rolesByCircle[activeCircle.id]?.join(' · ') ?? (apiUser?.platformRole ? `Staff: ${apiUser.platformRole}` : 'Member')}
            </p>
          </div>
        </div>

        {apiUser?.platformRole && (
          <button
            onClick={() => setExperience('admin')}
            className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-forest-deep text-amber text-xs font-bold hover:bg-forest cursor-pointer"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            Platform Admin Console
          </button>
        )}

        <div className="grid grid-cols-2 gap-1.5 px-1">
          <button
            onClick={toggleReducedMotion}
            className="px-2.5 py-1.5 rounded-lg bg-paper border border-forest/15 text-[11px] font-semibold text-forest-ink/75 hover:text-forest-ink cursor-pointer"
          >
            {state.reducedMotion ? 'Motion: Off' : 'Motion: On'}
          </button>
          <button
            onClick={() => signOutUser()}
            className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg bg-paper border border-forest/15 text-[11px] font-semibold text-forest-ink hover:bg-forest/8 cursor-pointer"
          >
            <LogOut className="w-3 h-3" />
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );

  const renderContent = () => {
    if (state.workspaceScope === 'personal') {
      switch (state.memberTab) {
        case 'home':
          return <MemberHomeView />;
        case 'feed':
          return <MemberSocialFeedView />;
        case 'my-circles':
          return <MemberMyCirclesView />;
        case 'people':
          return <MemberPeopleConnectionsView />;
        case 'events':
          return <MemberEventsView />;
        case 'merry-go-round':
          return <MgrWorkspaceView />;
        case 'my-money':
          return <MemberMyMoneyView />;
        case 'opportunities':
          return <MemberOpportunitiesView />;
        case 'skills':
          return <MemberSkillsView />;
        case 'passport':
          return <MemberFinancialPassportView />;
        case 'inbox':
          return <MemberInboxView />;
        case 'profile':
          return <MemberProfilePrivacyView />;
      }
    } else {
      switch (state.circleTab) {
        case 'overview':
          return <CircleOverviewView />;
        case 'money':
          return <CircleMoneyLoansView />;
        case 'meetings':
          return <GovernanceShell embedded />;
        case 'welfare':
          return <CircleWelfareView />;
        case 'goals':
          return <CircleGoalsProjectsView />;
        case 'disputes':
          return <CircleDisputesView />;
        case 'members':
          return <CircleMembersView />;
        default:
          return <CircleOverviewView />;
      }
    }
  };

  const breadcrumbLabel =
    state.workspaceScope === 'personal'
      ? personalNav.find((n) => n.id === state.memberTab)?.label ?? 'Home'
      : circleNav.find((n) => n.id === state.circleTab)?.label ?? 'Overview';

  return (
    <div className="min-h-screen flex bg-ivory text-forest-ink">
      {/* Persistent Desktop Sidebar */}
      <aside className="hidden lg:block w-[264px] shrink-0 bg-paper border-r border-forest/12 sticky top-0 h-screen">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Slide-Over Sidebar */}
      <AnimatePresence>
        {mobileNavOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileNavOpen(false)}
              className="fixed inset-0 bg-forest-ink/45 backdrop-blur-[2px]"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 34 }}
              className="relative z-10 w-72 max-w-[85vw] h-full bg-paper border-r border-forest/15 shadow-2xl"
            >
              {renderSidebarContent()}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Contextual Workspace Top Bar */}
        <header className="sticky top-0 z-30 bg-ivory/92 backdrop-blur-md border-b border-forest/10 px-3 sm:px-6 h-15 flex items-center justify-between gap-2 sm:gap-3">
          <div className="flex flex-1 items-center gap-2.5 min-w-0">
            <button
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open workspace menu"
              className="lg:hidden flex h-9 w-9 shrink-0 items-center justify-center rounded-xl hover:bg-forest/8 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-1.5 text-xs sm:text-sm min-w-0">
              <span className="hidden sm:inline font-semibold text-forest-ink/60 truncate">
                {state.workspaceScope === 'personal' ? (sw ? 'Nafasi Yangu' : 'Personal') : activeCircle.name}
              </span>
              <ChevronRight className="hidden sm:block w-4 h-4 text-forest-ink/40 shrink-0" />
              <span className="font-bold text-forest-ink truncate">{breadcrumbLabel}</span>
            </div>
          </div>

          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            {/* Search Button with / Shortcut Hint */}
            <button
              onClick={() => setSearchOpen(true)}
              aria-label={sw ? 'Tafuta' : 'Search workspace'}
              className="inline-flex h-9 w-9 sm:h-auto sm:w-auto items-center justify-center gap-2 rounded-xl bg-paper border border-forest/15 px-0 sm:px-3 py-0 sm:py-1.5 text-xs font-medium text-forest-ink/70 hover:border-forest/35 cursor-pointer"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{sw ? 'Tafuta...' : 'Search'}</span>
              <kbd className="hidden md:inline px-1.5 py-0.5 text-[10px] font-mono bg-ivory-warm rounded border border-forest/15">
                /
              </kbd>
            </button>

            {/* Role Onboarding Guide Button */}
            <button
              onClick={() => startJourney(state.activeJourneyId ? null : 'auto')}
              title={sw ? 'Mwongozo wa Jukumu' : 'Open Role Onboarding Guide'}
              aria-label={sw ? 'Mwongozo wa Jukumu' : 'Open Role Onboarding Guide'}
              data-testid="role-guide-trigger"
              className="inline-flex h-9 w-9 sm:h-auto sm:w-auto items-center justify-center gap-1.5 rounded-xl bg-paper border border-forest/15 px-0 sm:px-2.5 py-0 sm:py-1.5 text-xs font-semibold text-forest-ink hover:border-forest/35 cursor-pointer"
            >
              <Compass className="w-3.5 h-3.5 text-forest" />
              <span className="hidden md:inline">{sw ? 'Mwongozo' : 'Guide'}</span>
            </button>

            {/* EN / SW Language Toggle */}
            <button
              onClick={() => setLanguage(state.language === 'en' ? 'sw' : 'en')}
              title="Toggle English / Kiswahili labels"
              aria-label="Toggle English / Kiswahili labels"
              className="inline-flex h-9 min-w-9 items-center justify-center gap-1 rounded-xl bg-paper border border-forest/15 px-1.5 sm:px-2.5 py-0 sm:py-1.5 text-xs font-bold text-forest-ink hover:border-forest/35 cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5 text-forest" />
              {state.language.toUpperCase()}
            </button>

            {/* Notifications Popover */}
            <div className="relative">
              <button
                onClick={() => setNotifOpen((prev) => !prev)}
                aria-label="Notifications"
                className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-paper border border-forest/15 hover:border-forest/35 cursor-pointer"
              >
                <Bell className="w-4 h-4 text-forest-ink" />
                {unreadNotifs > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-amber text-forest-ink text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {unreadNotifs}
                  </span>
                )}
              </button>

              <AnimatePresence>
                {notifOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.97 }}
                    className="absolute right-0 mt-2 w-80 sm:w-96 bg-paper border border-forest/18 rounded-xl shadow-xl overflow-hidden z-50"
                  >
                    <div className="px-4 py-3 bg-ivory border-b border-forest/10 flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-forest-ink">Notifications</span>
                      <button
                        onClick={() =>
                          updateState((prev) => ({
                            ...prev,
                            notifications: prev.notifications.map((n) => ({ ...n, read: true })),
                          }))
                        }
                        className="text-xs font-semibold text-forest hover:underline cursor-pointer"
                      >
                        Mark all read
                      </button>
                    </div>
                    <div className="divide-y divide-forest/10 max-h-80 overflow-y-auto">
                      {state.notifications.map((n) => (
                        <button
                          key={n.id}
                          onClick={() => {
                            updateState((prev) => ({
                              ...prev,
                              notifications: prev.notifications.map((x) => (x.id === n.id ? { ...x, read: true } : x)),
                            }));
                            setNotifOpen(false);
                            if (n.targetExperience === 'governance') {
                              openGovernanceSuite(activeCircle.id, (n.targetTab as Parameters<typeof openGovernanceSuite>[1]) ?? 'overview');
                            } else {
                              enterMemberWorkspace((n.targetTab as MemberPersonalTab) ?? 'home');
                            }
                          }}
                          className={`w-full text-left px-4 py-3 hover:bg-ivory/80 transition-colors cursor-pointer ${
                            !n.read ? 'bg-amber-tint/40' : ''
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-forest-ink">{n.title}</span>
                            <span className="text-[11px] text-forest-ink/55">{n.time}</span>
                          </div>
                          <p className="text-xs text-forest-ink/75 mt-1 leading-relaxed">{n.body}</p>
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Direct Governance Shortcut */}
            <button
              onClick={() => openGovernanceSuite(activeCircle.id, 'overview')}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-forest text-paper text-xs font-semibold hover:bg-forest-mid whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Landmark className="w-3.5 h-3.5 text-amber" />
              Governance
            </button>
          </div>
        </header>

        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          <SystemStateBanner />
          {apiUser && !progressiveOnboarding.completed && !progressiveOnboarding.bannerDismissed && (
            <div
              data-testid="complete-profile-banner"
              className="mb-5 px-4 py-3 rounded-xl bg-amber/15 border border-amber/35 flex flex-wrap items-center justify-between gap-3 text-xs text-forest-ink"
            >
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-forest shrink-0" />
                <span className="font-semibold">
                  Finish setting up your interests &amp; profile to personalize circles and opportunities.
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => enterMemberWorkspace('profile')}
                  className="px-3 py-1.5 rounded-lg bg-forest text-paper font-bold hover:bg-forest-deep cursor-pointer"
                >
                  Complete Now
                </button>
                <button
                  type="button"
                  onClick={() => saveProgressiveOnboarding({ bannerDismissed: true })}
                  aria-label="Dismiss profile completion banner"
                  className="p-1 rounded-lg text-forest-ink/60 hover:text-forest-ink cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
          {renderContent()}
        </main>
      </div>
    </div>
  );
}
