import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronDown,
  ChevronUp,
  Compass,
  Globe,
  Landmark,
  Layers,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  UserCheck,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { GUIDED_JOURNEYS, PERSONAS } from '../data/seedData';
import { ExperienceMode, PersonaId, SystemStateMode } from '../types/mycircle';

export function DemoControlBar() {
  const {
    state,
    activePersona,
    toggleDemoBar,
    setCoverageDrawerOpen,
    setExperience,
    setPersona,
    setActiveCircle,
    setSystemState,
    startJourney,
    openGovernanceSuite,
    enterMemberWorkspace,
    toggleReducedMotion,
    resetDemoData,
  } = useApp();

  const activeCircle = state.circles.find((c) => c.id === state.activeCircleId);

  const launchJourney = (jId: string) => {
    const j = GUIDED_JOURNEYS.find((item) => item.id === jId);
    if (!j) return;
    setPersona(j.personaId);
    setActiveCircle(j.circleId);
    setSystemState('active');
    if (j.experience === 'governance') {
      openGovernanceSuite(j.circleId, j.tab as Parameters<typeof openGovernanceSuite>[1]);
    } else {
      enterMemberWorkspace(j.tab as Parameters<typeof enterMemberWorkspace>[0]);
    }
    startJourney(j.id);
  };

  return (
    <div className="sticky top-0 z-40 bg-forest-ink text-paper border-b border-amber/30 shadow-sm">
      {/* Compact Always-Clean Collapsed Strip */}
      <div className="max-w-[1440px] mx-auto px-3 sm:px-5 py-2 flex items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 overflow-x-auto no-scrollbar">
          <span className="inline-flex items-center gap-1.5 font-bold tracking-wide text-amber shrink-0">
            <Sparkles className="w-3.5 h-3.5" />
            <span className="hidden xs:inline">DEMO CONTROLS</span>
          </span>
          <span className="text-paper/30">|</span>

          {/* Quick Experience Switch Pills */}
          <div className="inline-flex items-center gap-1 shrink-0">
            {(
              [
                { id: 'public', label: 'Public', icon: Globe },
                { id: 'member', label: 'Member', icon: Users },
                { id: 'governance', label: 'Governance', icon: Landmark },
                { id: 'admin', label: 'Admin', icon: ShieldAlert },
              ] as { id: ExperienceMode; label: string; icon: React.ComponentType<{ className?: string }> }[]
            ).map((exp) => {
              const Icon = exp.icon;
              const isAct = state.experience === exp.id;
              return (
                <button
                  key={exp.id}
                  onClick={() => setExperience(exp.id)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md font-semibold transition-colors cursor-pointer ${
                    isAct
                      ? 'bg-amber text-forest-ink'
                      : 'bg-paper/8 text-paper/80 hover:bg-paper/16 hover:text-paper'
                  }`}
                >
                  <Icon className="w-3 h-3" />
                  {exp.label}
                </button>
              );
            })}
          </div>

          <span className="hidden md:inline text-paper/30">|</span>
          <span className="hidden md:inline-flex items-center gap-1.5 text-paper/85 truncate">
            <UserCheck className="w-3.5 h-3.5 text-amber shrink-0" />
            <strong className="font-semibold text-paper">{activePersona.shortName}</strong>
            <span className="text-paper/60">·</span>
            <span className="truncate">{activeCircle?.name}</span>
          </span>

          {state.systemState !== 'active' && (
            <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber/20 text-amber font-semibold uppercase tracking-wider shrink-0">
              <ShieldAlert className="w-3 h-3" />
              {state.systemState}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={() => setCoverageDrawerOpen(!state.coverageDrawerOpen)}
            aria-expanded={state.coverageDrawerOpen}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md font-semibold transition-colors cursor-pointer ${
              state.coverageDrawerOpen
                ? 'bg-amber text-forest-ink'
                : 'bg-paper/12 text-paper hover:bg-paper/20 border border-amber/35'
            }`}
          >
            <Layers className="w-3.5 h-3.5 text-amber shrink-0" />
            <span>Coverage &amp; Gaps</span>
          </button>
          <button
            onClick={() => startJourney(state.activeJourneyId ? null : 'journey-a')}
            className={`hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-md font-semibold transition-colors cursor-pointer ${
              state.activeJourneyId
                ? 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/40'
                : 'bg-paper/10 text-paper/90 hover:bg-paper/18'
            }`}
          >
            <Compass className="w-3.5 h-3.5 text-amber" />
            Journeys A–F
          </button>
          <button
            onClick={toggleDemoBar}
            aria-expanded={state.demoBarExpanded}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-paper/12 hover:bg-paper/20 text-paper font-semibold transition-colors cursor-pointer"
          >
            <span>{state.demoBarExpanded ? 'Hide' : 'Controls'}</span>
            {state.demoBarExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Expandable Evaluator Control Deck */}
      <AnimatePresence initial={false}>
        {state.demoBarExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-paper/12 bg-forest-deep"
          >
            <div className="max-w-[1440px] mx-auto px-3 sm:px-5 py-3.5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              {/* Persona Switcher */}
              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-amber">
                  Active Persona & Role
                </label>
                <select
                  value={state.activePersonaId}
                  onChange={(e) => setPersona(e.target.value as PersonaId)}
                  className="w-full rounded-lg bg-forest-ink border border-paper/20 px-2.5 py-1.5 text-paper focus:outline-none focus:border-amber"
                >
                  {Object.values(PERSONAS).map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.shortName} — {p.rolesByCircle[state.activeCircleId]?.join(', ') ?? p.rolesByCircle.kbc[0]}
                    </option>
                  ))}
                </select>
              </div>

              {/* Circle Switcher */}
              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-amber">
                  Active Circle Context
                </label>
                <select
                  value={state.activeCircleId}
                  onChange={(e) => setActiveCircle(e.target.value)}
                  className="w-full rounded-lg bg-forest-ink border border-paper/20 px-2.5 py-1.5 text-paper focus:outline-none focus:border-amber"
                >
                  {state.circles.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.status})
                    </option>
                  ))}
                </select>
              </div>

              {/* System State Simulator */}
              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-amber">
                  System State Simulator
                </label>
                <select
                  value={state.systemState}
                  onChange={(e) => setSystemState(e.target.value as SystemStateMode)}
                  className="w-full rounded-lg bg-forest-ink border border-paper/20 px-2.5 py-1.5 text-paper focus:outline-none focus:border-amber"
                >
                  <option value="active">Active (Normal Operation)</option>
                  <option value="suspended">Suspended Membership</option>
                  <option value="archived">Archived Circle (Read-Only)</option>
                  <option value="offline">Offline Demo Mode</option>
                  <option value="restricted">Restricted Route Test</option>
                </select>
              </div>

              {/* Guided Journeys & Utilities */}
              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-amber">
                  Guided Journeys & Reset
                </label>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {GUIDED_JOURNEYS.map((j) => (
                    <button
                      key={j.id}
                      onClick={() => launchJourney(j.id)}
                      title={`${j.code}: ${j.title}`}
                      className={`w-7 h-7 rounded-md font-bold transition-colors cursor-pointer ${
                        state.activeJourneyId === j.id
                          ? 'bg-amber text-forest-ink'
                          : 'bg-forest-ink border border-paper/20 text-paper hover:border-amber'
                      }`}
                    >
                      {j.code}
                    </button>
                  ))}
                  <button
                    onClick={toggleReducedMotion}
                    className={`px-2 py-1.5 rounded-md border text-[11px] font-semibold cursor-pointer ${
                      state.reducedMotion
                        ? 'bg-amber text-forest-ink border-amber'
                        : 'bg-forest-ink border-paper/20 text-paper/85 hover:border-paper/40'
                    }`}
                  >
                    {state.reducedMotion ? 'Motion: Off' : 'Motion: On'}
                  </button>
                  <button
                    onClick={resetDemoData}
                    title="Reset all localStorage sample data"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-paper/10 hover:bg-paper/20 text-paper font-semibold cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Reset
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
