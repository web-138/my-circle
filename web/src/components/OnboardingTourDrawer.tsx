import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, CheckCircle2, Compass, Sparkles, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  OnboardingTour,
  OnboardingTourStep,
  resolveOnboardingTours,
} from '../data/onboardingTours';
import { StatusBadge } from './ui/Primitives';

interface PersistedOnboardingState {
  checkedSteps: Record<string, boolean>;
  dismissedPrompt: boolean;
}

function getStorageKey(userId: string, circleId: string): string {
  return `mycircle:onboarding:${userId}:${circleId}`;
}

function loadPersistedState(key: string): PersistedOnboardingState {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return { checkedSteps: {}, dismissedPrompt: false };
    const parsed = JSON.parse(raw) as Partial<PersistedOnboardingState>;
    return {
      checkedSteps: parsed.checkedSteps ?? {},
      dismissedPrompt: Boolean(parsed.dismissedPrompt),
    };
  } catch {
    return { checkedSteps: {}, dismissedPrompt: false };
  }
}

function savePersistedState(key: string, data: PersistedOnboardingState): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(data));
  } catch {
    // Ignore storage quota / private mode errors
  }
}

export function OnboardingTourDrawer() {
  const {
    state,
    apiUser,
    startJourney,
    openCircleWorkspace,
    openGovernanceSuite,
  } = useApp();

  // Only render for authenticated users inside Member or Governance workspaces
  const isEligibleWorkspace =
    Boolean(apiUser) &&
    (state.experience === 'member' || state.experience === 'governance');

  const activeCircleId = state.activeCircleId;

  const userRoleNames = useMemo(() => {
    if (!apiUser?.memberships?.length) return [];
    const membership =
      apiUser.memberships.find((m) => m.circleId === activeCircleId) ??
      apiUser.memberships[0];
    return membership?.roles?.map((r) => r.role.name) ?? [];
  }, [apiUser, activeCircleId]);

  const eligibleTours = useMemo(
    () => resolveOnboardingTours(userRoleNames),
    [userRoleNames],
  );

  const storageKey = useMemo(
    () => getStorageKey(apiUser?.id ?? 'anon', activeCircleId || 'default'),
    [apiUser?.id, activeCircleId],
  );

  const [persisted, setPersisted] = useState<PersistedOnboardingState>(() =>
    loadPersistedState(storageKey),
  );

  useEffect(() => {
    setPersisted(loadPersistedState(storageKey));
  }, [storageKey]);

  const activeTour: OnboardingTour | null = useMemo(() => {
    if (!state.activeJourneyId) return null;
    return (
      eligibleTours.find((t) => t.id === state.activeJourneyId) ??
      eligibleTours[0] ??
      null
    );
  }, [state.activeJourneyId, eligibleTours]);

  const navigateToTarget = (
    target?: OnboardingTourStep['target'],
  ) => {
    if (!target || !activeCircleId) return;
    if (target.experience === 'governance') {
      openGovernanceSuite(activeCircleId, target.tab);
    } else {
      openCircleWorkspace(activeCircleId, target.tab);
    }
  };

  const toggleStep = (stepId: string) => {
    setPersisted((prev) => {
      const next: PersistedOnboardingState = {
        ...prev,
        checkedSteps: {
          ...prev.checkedSteps,
          [stepId]: !prev.checkedSteps[stepId],
        },
      };
      savePersistedState(storageKey, next);
      return next;
    });
  };

  const dismissPrompt = () => {
    setPersisted((prev) => {
      const next: PersistedOnboardingState = { ...prev, dismissedPrompt: true };
      savePersistedState(storageKey, next);
      return next;
    });
  };

  if (!isEligibleWorkspace || eligibleTours.length === 0) {
    return null;
  }

  const primaryTour = eligibleTours[0];
  const allPrimaryDone = primaryTour.steps.every((s) =>
    Boolean(persisted.checkedSteps[s.id]),
  );
  const showFirstLoginPrompt =
    !activeTour && !persisted.dismissedPrompt && !allPrimaryDone;

  return (
    <>
      {/* Opt-in First-Login Prompt Pill */}
      <AnimatePresence>
        {showFirstLoginPrompt && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            data-testid="onboarding-prompt-pill"
            className="fixed bottom-4 right-4 z-40 max-w-sm bg-forest-deep text-paper border border-amber/30 rounded-2xl shadow-xl px-4 py-3 flex items-center gap-3"
          >
            <Sparkles className="w-4 h-4 text-amber shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold leading-tight">
                {primaryTour.roleLabel} Guide
              </p>
              <p className="text-[11px] text-paper/75 truncate">
                {primaryTour.steps.length} quick steps · ~{primaryTour.estimatedMinutes} min
              </p>
            </div>
            <button
              onClick={() => startJourney(primaryTour.id)}
              className="px-2.5 py-1.5 rounded-lg bg-amber text-forest-ink text-xs font-bold hover:bg-amber/90 transition-colors cursor-pointer shrink-0"
            >
              Start
            </button>
            <button
              onClick={dismissPrompt}
              aria-label="Dismiss onboarding prompt"
              className="p-1 rounded-lg text-paper/65 hover:text-paper hover:bg-paper/10 cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Active Role-Based Onboarding Drawer */}
      <AnimatePresence>
        {activeTour && (
          <motion.aside
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 360, damping: 30 }}
            data-testid="onboarding-tour-drawer"
            className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-4 sm:w-[400px] z-40 bg-paper border border-forest/25 rounded-3xl shadow-2xl overflow-hidden"
            aria-label="Role-Based Onboarding Checklist"
          >
            <div className="bg-forest-deep text-paper px-4 py-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Compass className="w-4 h-4 text-amber" />
                <span className="text-xs font-bold uppercase tracking-wider">
                  Role Onboarding Guide
                </span>
              </div>
              <button
                onClick={() => {
                  dismissPrompt();
                  startJourney(null);
                }}
                aria-label="Close onboarding guide"
                className="p-1 rounded-lg text-paper/70 hover:text-paper hover:bg-paper/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Role Tour Switcher (strictly scoped to user's own PostgreSQL roles) */}
            {eligibleTours.length > 1 && (
              <div className="px-4 py-2.5 bg-ivory border-b border-forest/10 flex items-center gap-1.5 overflow-x-auto">
                {eligibleTours.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => startJourney(t.id)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer shrink-0 ${
                      t.id === activeTour.id
                        ? 'bg-forest text-amber'
                        : 'bg-paper border border-forest/15 text-forest-ink hover:border-forest'
                    }`}
                  >
                    {t.roleLabel}
                  </button>
                ))}
              </div>
            )}

            <div className="p-4 space-y-3 max-h-[55vh] overflow-y-auto">
              <div className="flex items-center justify-between gap-2">
                <StatusBadge tone="amber">Role: {activeTour.roleLabel}</StatusBadge>
                <span className="text-[11px] font-semibold text-forest-ink/60">
                  ~{activeTour.estimatedMinutes} min
                </span>
              </div>

              <div>
                <h3 className="font-serif text-lg font-semibold text-forest-ink leading-snug">
                  {activeTour.title}
                </h3>
                <p className="text-xs text-forest-ink/75 leading-relaxed mt-1">
                  {activeTour.summary}
                </p>
              </div>

              <div className="space-y-2 pt-1">
                {activeTour.steps.map((step) => {
                  const done = Boolean(persisted.checkedSteps[step.id]);
                  return (
                    <div
                      key={step.id}
                      className={`p-2.5 rounded-xl border text-xs transition-colors ${
                        done
                          ? 'bg-status-approved-bg/60 border-emerald-700/20'
                          : 'bg-ivory border-forest/10'
                      }`}
                    >
                      <label className="flex items-start gap-2.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={done}
                          onChange={() => toggleStep(step.id)}
                          className="mt-0.5 accent-forest cursor-pointer"
                        />
                        <div className="flex-1 min-w-0">
                          <span
                            className={`font-semibold block ${
                              done
                                ? 'line-through text-forest-ink/55'
                                : 'text-forest-ink/95'
                            }`}
                          >
                            {step.label}
                          </span>
                          <span className="text-[11px] text-forest-ink/65 block mt-0.5 leading-relaxed">
                            {step.detail}
                          </span>
                        </div>
                      </label>
                      {step.target && (
                        <div className="mt-2 pl-6">
                          <button
                            onClick={() => navigateToTarget(step.target)}
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-forest hover:underline cursor-pointer"
                          >
                            Go to section
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="pt-2 flex items-center justify-between border-t border-forest/10">
                <span className="text-[11px] text-forest-ink/60 inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-forest" />
                  {activeTour.steps.filter((s) => persisted.checkedSteps[s.id]).length} /{' '}
                  {activeTour.steps.length} completed
                </span>
                <button
                  onClick={() => navigateToTarget(activeTour.defaultTarget)}
                  className="text-xs font-bold text-forest hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  Open workspace tab
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
