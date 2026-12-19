import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  CheckSquare,
  Compass,
  FileText,
  Gavel,
  Landmark,
  LayoutDashboard,
  ListOrdered,
  Lock,
  Menu,
  ScrollText,
  Search,
  Settings2,
  Vote,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useMobileShell } from '../../components/mobile/MobileShellContext';
import { MyCircleLogo } from '../../components/ui/EditorialArt';
import { StatusBadge, SystemStateBanner } from '../../components/ui/Primitives';
import { GovernanceTab } from '../../types/mycircle';
import { GovernanceMeetingsView, GovernanceOverviewView } from './GovernanceOverviewAndMeetings';
import { GovernanceAgendasView, GovernanceProposalsView } from './GovernanceAgendasAndProposals';
import { GovernanceVotesAndElectionsView } from './GovernanceVotesAndElections';
import {
  GovernanceAdminView,
  GovernanceDecisionsView,
  GovernanceMinutesView,
  GovernanceResolutionsView,
} from './GovernanceDecisionsAndAdmin';

const GOV_NAV: { id: GovernanceTab; label: string; icon: React.ComponentType<{ className?: string }>; adminOnly?: boolean }[] = [
  { id: 'overview', label: 'Governance Overview', icon: LayoutDashboard },
  { id: 'meetings', label: 'Meetings', icon: Calendar },
  { id: 'agendas', label: 'Agendas', icon: ListOrdered },
  { id: 'proposals', label: 'Proposals', icon: FileText },
  { id: 'votes', label: 'Votes & Elections', icon: Vote },
  { id: 'decisions', label: 'Decisions Ledger', icon: Gavel },
  { id: 'resolutions', label: 'Resolutions', icon: CheckSquare },
  { id: 'minutes', label: 'Minutes & Records', icon: ScrollText },
  { id: 'admin', label: 'Administration', icon: Settings2, adminOnly: true },
];

export function GovernanceShell({ embedded = false }: { embedded?: boolean }) {
  const {
    state,
    activePersona,
    openGovernanceSuite,
    openCircleWorkspace,
    setActiveCircle,
    setSearchOpen,
    startJourney,
  } = useApp();

  const { menuOpen: mobileNavOpen, setMenuOpen: setMobileNavOpen } = useMobileShell();

  const circle = state.circles.find((c) => c.id === state.activeCircleId) ?? state.circles[0];
  const roles = activePersona.rolesByCircle[circle.id] ?? ['Voting Member'];

  const renderSidebar = () => (
    <div className="flex flex-col h-full">
      <div className="px-4 py-4 border-b border-forest/10 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <MyCircleLogo size="sm" />
          <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-forest text-amber">
            Spec 04
          </span>
        </div>
        <button
          onClick={() => setMobileNavOpen(false)}
          className="lg:hidden p-1.5 rounded-lg hover:bg-forest/8 cursor-pointer"
          aria-label="Close governance menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Back to Circle Workspace + Circle Selector */}
      <div className="p-3 border-b border-forest/10 space-y-2.5 bg-ivory/60">
        <button
          onClick={() => openCircleWorkspace(circle.id, 'overview')}
          className="w-full inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-paper border border-forest/15 text-xs font-bold text-forest hover:border-forest/35 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Circle Workspace
        </button>
        <select
          value={circle.id}
          onChange={(e) => setActiveCircle(e.target.value)}
          aria-label="Switch circle for governance"
          className="w-full px-3 py-2 rounded-xl bg-paper border border-forest/15 text-xs font-bold text-forest-ink"
        >
          {state.circles.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name} ({c.status})
            </option>
          ))}
        </select>
        <div className="flex items-center justify-between px-1 text-[11px] text-forest-ink/65">
          <span className="font-mono font-semibold text-forest">{circle.ruleVersion}</span>
          <span className="tabular-nums">Quorum {circle.quorumPercent}%</span>
        </div>
      </div>

      {/* Governance Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-0.5">
        {GOV_NAV.map((item) => {
          const Icon = item.icon;
          const active = state.governanceTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                openGovernanceSuite(circle.id, item.id);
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
              {item.adminOnly && (
                <Lock className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-amber' : 'text-forest-ink/45'}`} />
              )}
            </button>
          );
        })}
      </nav>

      {/* Active Role Summary */}
      <div className="p-3 border-t border-forest/10 bg-ivory/80">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-forest text-amber font-bold text-xs flex items-center justify-center shrink-0">
            {activePersona.initials}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-forest-ink truncate">{activePersona.name}</p>
            <p className="text-[11px] text-amber-ink font-semibold truncate">{roles.join(' · ')}</p>
          </div>
        </div>
      </div>
    </div>
  );

  const renderTab = () => {
    switch (state.governanceTab) {
      case 'overview':
        return <GovernanceOverviewView />;
      case 'meetings':
        return <GovernanceMeetingsView />;
      case 'agendas':
        return <GovernanceAgendasView />;
      case 'proposals':
        return <GovernanceProposalsView />;
      case 'votes':
        return <GovernanceVotesAndElectionsView />;
      case 'decisions':
        return <GovernanceDecisionsView />;
      case 'resolutions':
        return <GovernanceResolutionsView />;
      case 'minutes':
        return <GovernanceMinutesView />;
      case 'admin':
        return <GovernanceAdminView />;
    }
  };

  const activeNavLabel = GOV_NAV.find((n) => n.id === state.governanceTab)?.label ?? 'Overview';

  if (embedded) {
    return (
      <div className="space-y-5">
        <div
          role="tablist"
          aria-label="Governance sections"
          className="flex flex-nowrap items-center gap-1.5 p-1.5 rounded-xl bg-paper border border-forest/12 max-w-full overflow-x-auto overscroll-x-contain"
        >
          {GOV_NAV.map((item) => {
            const Icon = item.icon;
            const active = state.governanceTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => openGovernanceSuite(state.activeCircleId, item.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-forest text-paper shadow-xs'
                    : 'text-forest-ink/75 hover:bg-forest/8 hover:text-forest-ink'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
        {renderTab()}
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-ivory text-forest-ink">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-[272px] shrink-0 bg-paper border-r border-forest/12 sticky top-0 h-screen">
        {renderSidebar()}
      </aside>

      {/* Mobile Drawer */}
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
              {renderSidebar()}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Governance Viewport */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-ivory/92 backdrop-blur-md border-b border-forest/10 px-4 sm:px-6 h-15 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open governance menu"
              className="lg:hidden p-2 rounded-lg hover:bg-forest/8 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <Landmark className="w-4 h-4 text-forest shrink-0 hidden sm:block" />
            <span className="text-xs sm:text-sm font-bold text-forest-ink truncate">
              {circle.name} <span className="text-forest-ink/40 font-normal mx-1">/</span> {activeNavLabel}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <StatusBadge tone="forest" className="hidden md:inline-flex">
              <BookOpen className="w-3 h-3 text-amber" />
              {circle.ruleVersion}
            </StatusBadge>
            <button
              onClick={() => startJourney(state.activeJourneyId ? null : 'auto')}
              title="Open Role Onboarding Guide"
              data-testid="role-guide-trigger"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-paper border border-forest/15 text-xs font-semibold text-forest-ink hover:border-forest/35 cursor-pointer"
            >
              <Compass className="w-3.5 h-3.5 text-forest" />
              <span className="hidden md:inline">Guide</span>
            </button>
            <button
              onClick={() => setSearchOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-paper border border-forest/15 text-xs font-medium text-forest-ink/70 hover:border-forest/35 cursor-pointer"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Search</span>
            </button>
          </div>
        </header>

        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          <SystemStateBanner />
          {renderTab()}
        </main>
      </div>
    </div>
  );
}
