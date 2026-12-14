import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, CheckCircle2, Compass, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { GUIDED_JOURNEYS, PERSONAS } from '../data/seedData';
import { StatusBadge } from './ui/Primitives';

export function GuidedJourneyDrawer() {
  const {
    state,
    startJourney,
    setPersona,
    setActiveCircle,
    setSystemState,
    openGovernanceSuite,
    enterMemberWorkspace,
  } = useApp();

  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});

  const activeJourney = GUIDED_JOURNEYS.find((j) => j.id === state.activeJourneyId);

  const activateJourney = (jId: string) => {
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
    <AnimatePresence>
      {activeJourney && (
        <motion.aside
          initial={{ opacity: 0, y: 24, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.96 }}
          transition={{ type: 'spring', stiffness: 360, damping: 30 }}
          className="fixed bottom-4 left-4 right-4 sm:right-auto sm:w-[400px] z-40 bg-paper border border-forest/25 rounded-3xl shadow-2xl overflow-hidden"
          aria-label="Guided Demo Journey"
        >
          <div className="bg-forest-deep text-paper px-4 py-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Compass className="w-4 h-4 text-amber" />
              <span className="text-xs font-bold uppercase tracking-wider">Guided Demo Journeys (A–F)</span>
            </div>
            <button
              onClick={() => startJourney(null)}
              aria-label="Close guided journey"
              className="p-1 rounded-lg text-paper/70 hover:text-paper hover:bg-paper/10 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Journey Picker Strip */}
          <div className="px-4 py-2.5 bg-ivory border-b border-forest/10 flex items-center gap-1.5 overflow-x-auto">
            {GUIDED_JOURNEYS.map((j) => (
              <button
                key={j.id}
                onClick={() => activateJourney(j.id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer shrink-0 ${
                  j.id === activeJourney.id
                    ? 'bg-forest text-amber'
                    : 'bg-paper border border-forest/15 text-forest-ink hover:border-forest'
                }`}
              >
                Journey {j.code}
              </button>
            ))}
          </div>

          {/* Active Journey Details */}
          <div className="p-4 space-y-3 max-h-[52vh] overflow-y-auto">
            <div className="flex items-center justify-between gap-2">
              <StatusBadge tone="amber">Persona: {PERSONAS[activeJourney.personaId].shortName}</StatusBadge>
              <span className="text-[11px] font-semibold text-forest-ink/60">{activeJourney.duration}</span>
            </div>
            <h3 className="font-serif text-lg font-semibold text-forest-ink leading-snug">
              {activeJourney.code}. {activeJourney.title}
            </h3>
            <p className="text-xs text-forest-ink/75 leading-relaxed">{activeJourney.summary}</p>

            <div className="space-y-2 pt-1">
              {activeJourney.steps.map((step, idx) => {
                const key = `${activeJourney.id}-${idx}`;
                const done = Boolean(checkedSteps[key]);
                return (
                  <label
                    key={key}
                    className={`flex items-start gap-2.5 p-2.5 rounded-xl border text-xs cursor-pointer transition-colors ${
                      done ? 'bg-status-approved-bg/60 border-emerald-700/20' : 'bg-ivory border-forest/10'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={done}
                      onChange={() => setCheckedSteps((prev) => ({ ...prev, [key]: !prev[key] }))}
                      className="mt-0.5 accent-forest cursor-pointer"
                    />
                    <span className={done ? 'line-through text-forest-ink/55' : 'text-forest-ink/90'}>
                      {step}
                    </span>
                  </label>
                );
              })}
            </div>

            <div className="pt-2 flex items-center justify-between border-t border-forest/10">
              <button
                onClick={() => activateJourney(activeJourney.id)}
                className="text-xs font-bold text-forest hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" /> Re-align View & Persona
              </button>
              {(() => {
                const idx = GUIDED_JOURNEYS.findIndex((x) => x.id === activeJourney.id);
                const next = GUIDED_JOURNEYS[(idx + 1) % GUIDED_JOURNEYS.length];
                return (
                  <button
                    onClick={() => activateJourney(next.id)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-forest text-paper text-xs font-bold cursor-pointer"
                  >
                    Next: {next.code} <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                );
              })()}
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
