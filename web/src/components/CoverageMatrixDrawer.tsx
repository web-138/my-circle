import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Copy,
  Database,
  Layers,
  Search,
  Server,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Wrench,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  BACKEND_HANDOFF_SPEC,
  COVERAGE_CATALOG,
  CoverageEcosystem,
  CoverageEntry,
  CoverageStatus,
} from '../data/coverageCatalog';
import { TRANSACTION_BOUNDARY_SPECS } from '../services/repositories/contracts';
import { PERSONAS } from '../data/seedData';

const ECOSYSTEM_TABS: ('All' | CoverageEcosystem)[] = [
  'All',
  'Public',
  'Member',
  'Governance',
  'Backend',
];

const STATUS_FILTERS: ('All' | CoverageStatus)[] = [
  'All',
  'Mock UI Ready · Wiring Pending',
  'Newly Built & Verified (Mock)',
  'Live & Interactive (Mock)',
  'Backend-Only Milestone',
];

export function CoverageMatrixDrawer() {
  const {
    state,
    repositoryAdapterId,
    setCoverageDrawerOpen,
    navigatePublic,
    enterMemberWorkspace,
    openCircleWorkspace,
    openGovernanceSuite,
    setPersona,
    setSystemState,
  } = useApp();

  const [drawerTab, setDrawerTab] = useState<'matrix' | 'handoff'>('matrix');
  const [ecosystemFilter, setEcosystemFilter] = useState<'All' | CoverageEcosystem>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | CoverageStatus>('All');
  const [query, setQuery] = useState('');
  const [copiedHandoff, setCopiedHandoff] = useState(false);

  const counts = useMemo(() => {
    const live = COVERAGE_CATALOG.filter((e) => e.status === 'Live & Interactive (Mock)').length;
    const newlyBuilt = COVERAGE_CATALOG.filter((e) => e.status === 'Newly Built & Verified (Mock)').length;
    const mockWiring = COVERAGE_CATALOG.filter((e) => e.status === 'Mock UI Ready · Wiring Pending').length;
    const backendOnly = COVERAGE_CATALOG.filter((e) => e.status === 'Backend-Only Milestone').length;
    return {
      live,
      newlyBuilt,
      mockWiring,
      backendOnly,
      total: COVERAGE_CATALOG.length,
    };
  }, []);

  const filteredEntries = useMemo(() => {
    const q = query.trim().toLowerCase();
    return COVERAGE_CATALOG.filter((entry) => {
      if (ecosystemFilter !== 'All' && entry.ecosystem !== ecosystemFilter) return false;
      if (statusFilter !== 'All' && entry.status !== statusFilter) return false;
      if (!q) return true;
      return (
        entry.title.toLowerCase().includes(q) ||
        entry.category.toLowerCase().includes(q) ||
        entry.summary.toLowerCase().includes(q) ||
        entry.requiredRole.toLowerCase().includes(q) ||
        (entry.verificationEvidence?.guardedAction.toLowerCase().includes(q) ?? false) ||
        (entry.backendContract?.repositoryInterface.toLowerCase().includes(q) ?? false)
      );
    });
  }, [ecosystemFilter, statusFilter, query]);

  const handleOpenFlow = (entry: CoverageEntry, switchPersona: boolean) => {
    const target = entry.deepLink;
    if (!target) return;

    if (switchPersona && target.recommendedPersona) {
      setPersona(target.recommendedPersona);
    }
    if (state.systemState !== 'active') {
      setSystemState('active');
    }

    if (target.experience === 'public') {
      navigatePublic(target.publicRoute ?? '/');
    } else if (target.experience === 'member') {
      if (target.circleId && target.circleTab) {
        openCircleWorkspace(target.circleId, target.circleTab);
      } else {
        enterMemberWorkspace(target.memberTab ?? 'home');
      }
    } else if (target.experience === 'governance') {
      openGovernanceSuite(target.circleId ?? state.activeCircleId, target.governanceTab ?? 'overview');
    }

    setCoverageDrawerOpen(false);
  };

  const handleCopyHandoffChecklist = async () => {
    const lines = [
      'MYCIRCLE — FRONTEND MOCK COMPLETION & BACKEND WIRING HANDOFF CHECKLIST',
      `Active Repository Adapter: ${repositoryAdapterId} (Schema v${state.schemaVersion ?? 4})`,
      '',
      '1. REPOSITORY SWAP SEAM',
      '- Implement MyCircleRepositorySuite (src/services/repositories/contracts.ts) and pass via <AppProvider repository={firebaseRepository} />',
      ...TRANSACTION_BOUNDARY_SPECS.map(
        (t) => `- ${t.adapterName}.${t.operation} -> ${t.firestoreCollections.join(', ')} [${t.serverEndpoint}]`
      ),
      '',
      '2. COMMERCIAL HOSTING PREREQUISITE',
      '- Do NOT deploy commercially on Vercel Hobby (non-commercial personal tier only).',
      '- Choose Vercel Pro + Blaze, Cloudflare Pages/Workers + Blaze, or Firebase Hosting + Cloud Run (Blaze).',
      '',
      '3. INDEPENDENT SECURITY VERIFICATION BEFORE PRODUCTION',
      ...BACKEND_HANDOFF_SPEC.securityVerificationPrerequisites.map((s) => `- ${s}`),
    ].join('\n');

    try {
      await navigator.clipboard.writeText(lines);
      setCopiedHandoff(true);
      setTimeout(() => setCopiedHandoff(false), 2400);
    } catch {
      setCopiedHandoff(false);
    }
  };

  return (
    <AnimatePresence>
      {state.coverageDrawerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Platform Coverage Matrix and Backend Handoff Console"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: state.reducedMotion ? 0 : 0.2 }}
            onClick={() => setCoverageDrawerOpen(false)}
            className="fixed inset-0 bg-forest-ink/45 backdrop-blur-[2px]"
          />

          {/* Slide-over Accountability & Engineering Handoff Console */}
          <motion.aside
            initial={{ x: state.reducedMotion ? 0 : '100%' }}
            animate={{ x: 0 }}
            exit={{ x: state.reducedMotion ? 0 : '100%' }}
            transition={{ duration: state.reducedMotion ? 0 : 0.26, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full max-w-4xl bg-ivory text-forest-ink h-full flex flex-col border-l border-sand-line shadow-2xl"
          >
            {/* Header */}
            <div className="px-5 sm:px-7 py-5 bg-paper border-b border-sand-line flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-forest">
                  <Layers className="w-3.5 h-3.5 text-amber-ink" />
                  Product Accountability &amp; Engineering Handoff Console
                </div>
                <h2 className="mt-1 font-display text-2xl sm:text-[1.7rem] font-semibold tracking-tight text-forest-ink">
                  4-Tier Coverage Matrix &amp; Backend Wiring Spec
                </h2>
                <p className="mt-1 text-xs sm:text-sm text-earth-muted max-w-2xl">
                  Distinguishes browser-local mock demonstrations from pending backend wiring and backend-only security milestones. Active adapter:{' '}
                  <code className="font-mono text-[11px] bg-ivory px-1.5 py-0.5 rounded border border-sand-line text-forest">
                    {repositoryAdapterId}
                  </code>
                </p>
              </div>
              <button
                onClick={() => setCoverageDrawerOpen(false)}
                aria-label="Close Coverage Matrix"
                className="p-2 rounded-lg border border-sand-line bg-ivory hover:bg-sand/60 text-forest-ink transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Primary Console Mode Switcher */}
            <div className="px-5 sm:px-7 py-2.5 bg-paper border-b border-sand-line flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex rounded-xl bg-ivory border border-sand-line p-1 gap-1">
                <button
                  type="button"
                  onClick={() => setDrawerTab('matrix')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                    drawerTab === 'matrix'
                      ? 'bg-forest text-paper'
                      : 'text-forest-ink hover:bg-paper'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  4-Tier Coverage Matrix ({counts.total})
                </button>
                <button
                  type="button"
                  onClick={() => setDrawerTab('handoff')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                    drawerTab === 'handoff'
                      ? 'bg-forest text-paper'
                      : 'text-forest-ink hover:bg-paper'
                  }`}
                >
                  <Server className="w-3.5 h-3.5" />
                  Backend Wiring &amp; Hosting Handoff
                </button>
              </div>

              <span className="text-[11px] font-mono text-earth-muted">
                Schema v{state.schemaVersion ?? 4} · Local Mock Mode
              </span>
            </div>

            {drawerTab === 'matrix' ? (
              <>
                {/* Honest Scope & Accountability Boundary Strip */}
                <div className="px-5 sm:px-7 py-2.5 bg-amber-tint/70 border-b border-amber/25 flex items-start gap-2.5 text-xs text-forest-ink">
                  <ShieldAlert className="w-4 h-4 text-amber-ink shrink-0 mt-0.5" />
                  <p className="leading-relaxed">
                    <strong>Frontend Mock Phase Boundary:</strong> No workflow is presented as production-secured merely because its UI is interactive. Every{' '}
                    <strong>Mock UI Ready · Wiring Pending</strong> and <strong>Newly Built &amp; Verified (Mock)</strong> entry includes guarded actions, persistence keys, and automated test evidence.
                  </p>
                </div>

                {/* 4-Tier KPI Strip */}
                <div className="px-5 sm:px-7 py-3.5 bg-ivory border-b border-sand-line grid grid-cols-2 lg:grid-cols-4 gap-2.5">
                  <button
                    onClick={() => setStatusFilter('Mock UI Ready · Wiring Pending')}
                    className={`text-left rounded-xl p-3 border transition-colors cursor-pointer ${
                      statusFilter === 'Mock UI Ready · Wiring Pending'
                        ? 'bg-forest text-paper border-forest'
                        : 'bg-paper border-sand-line hover:border-forest/40'
                    }`}
                  >
                    <div
                      className={`text-[10.5px] font-bold uppercase tracking-wider ${
                        statusFilter === 'Mock UI Ready · Wiring Pending' ? 'text-amber' : 'text-forest'
                      }`}
                    >
                      Mock UI · Wiring Pending
                    </div>
                    <div className="mt-1 font-display text-2xl font-semibold tabular-nums">
                      {counts.mockWiring}
                    </div>
                    <div
                      className={`text-[10.5px] mt-0.5 ${
                        statusFilter === 'Mock UI Ready · Wiring Pending' ? 'text-paper/80' : 'text-earth-muted'
                      }`}
                    >
                      Async repo contracts ready
                    </div>
                  </button>

                  <button
                    onClick={() => setStatusFilter('Newly Built & Verified (Mock)')}
                    className={`text-left rounded-xl p-3 border transition-colors cursor-pointer ${
                      statusFilter === 'Newly Built & Verified (Mock)'
                        ? 'bg-forest text-paper border-forest'
                        : 'bg-paper border-sand-line hover:border-forest/40'
                    }`}
                  >
                    <div
                      className={`text-[10.5px] font-bold uppercase tracking-wider ${
                        statusFilter === 'Newly Built & Verified (Mock)' ? 'text-amber' : 'text-emerald-800'
                      }`}
                    >
                      Newly Built &amp; Verified
                    </div>
                    <div className="mt-1 font-display text-2xl font-semibold tabular-nums">
                      {counts.newlyBuilt}
                    </div>
                    <div
                      className={`text-[10.5px] mt-0.5 ${
                        statusFilter === 'Newly Built & Verified (Mock)' ? 'text-paper/80' : 'text-earth-muted'
                      }`}
                    >
                      9 priority builders + tests
                    </div>
                  </button>

                  <button
                    onClick={() => setStatusFilter('Live & Interactive (Mock)')}
                    className={`text-left rounded-xl p-3 border transition-colors cursor-pointer ${
                      statusFilter === 'Live & Interactive (Mock)'
                        ? 'bg-forest text-paper border-forest'
                        : 'bg-paper border-sand-line hover:border-forest/40'
                    }`}
                  >
                    <div
                      className={`text-[10.5px] font-bold uppercase tracking-wider ${
                        statusFilter === 'Live & Interactive (Mock)' ? 'text-amber' : 'text-forest-ink'
                      }`}
                    >
                      Live &amp; Interactive
                    </div>
                    <div className="mt-1 font-display text-2xl font-semibold tabular-nums">
                      {counts.live}
                    </div>
                    <div
                      className={`text-[10.5px] mt-0.5 ${
                        statusFilter === 'Live & Interactive (Mock)' ? 'text-paper/80' : 'text-earth-muted'
                      }`}
                    >
                      Core operational mock flows
                    </div>
                  </button>

                  <button
                    onClick={() => setStatusFilter('Backend-Only Milestone')}
                    className={`text-left rounded-xl p-3 border transition-colors cursor-pointer ${
                      statusFilter === 'Backend-Only Milestone'
                        ? 'bg-forest text-paper border-forest'
                        : 'bg-paper border-sand-line hover:border-forest/40'
                    }`}
                  >
                    <div
                      className={`text-[10.5px] font-bold uppercase tracking-wider ${
                        statusFilter === 'Backend-Only Milestone' ? 'text-amber' : 'text-amber-ink'
                      }`}
                    >
                      Backend-Only Milestone
                    </div>
                    <div className="mt-1 font-display text-2xl font-semibold tabular-nums">
                      {counts.backendOnly}
                    </div>
                    <div
                      className={`text-[10.5px] mt-0.5 ${
                        statusFilter === 'Backend-Only Milestone' ? 'text-paper/80' : 'text-earth-muted'
                      }`}
                    >
                      Server auth, crypto, gateways
                    </div>
                  </button>
                </div>

                {/* Filter Bar */}
                <div className="px-5 sm:px-7 py-3 bg-paper border-b border-sand-line space-y-2.5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                    <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
                      {ECOSYSTEM_TABS.map((eco) => {
                        const active = ecosystemFilter === eco;
                        return (
                          <button
                            key={eco}
                            onClick={() => setEcosystemFilter(eco)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer shrink-0 ${
                              active
                                ? 'bg-forest text-paper'
                                : 'bg-ivory text-forest-ink hover:bg-sand/70 border border-sand-line'
                            }`}
                          >
                            {eco}
                          </button>
                        );
                      })}
                    </div>

                    <div className="relative w-full sm:w-64">
                      <Search className="w-3.5 h-3.5 text-earth-muted absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Filter workflow, contract, role..."
                        className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-ivory border border-sand-line text-xs text-forest-ink placeholder:text-earth-muted focus:outline-none focus:border-forest"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 flex-wrap text-[11px]">
                    <span className="font-semibold text-earth-muted mr-1">Readiness:</span>
                    {STATUS_FILTERS.map((st) => {
                      const active = statusFilter === st;
                      return (
                        <button
                          key={st}
                          onClick={() => setStatusFilter(st)}
                          className={`px-2.5 py-1 rounded-md font-semibold transition-colors cursor-pointer ${
                            active
                              ? 'bg-forest-ink text-paper'
                              : 'bg-ivory text-earth-muted hover:text-forest-ink border border-sand-line'
                          }`}
                        >
                          {st}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Scrollable 4-Tier Matrix Body */}
                <div className="flex-1 overflow-y-auto px-5 sm:px-7 py-4 space-y-3">
                  {filteredEntries.length === 0 ? (
                    <div className="rounded-2xl border border-sand-line bg-paper p-8 text-center">
                      <p className="font-semibold text-forest-ink">No workflows match your active filters.</p>
                      <button
                        onClick={() => {
                          setEcosystemFilter('All');
                          setStatusFilter('All');
                          setQuery('');
                        }}
                        className="mt-3 px-3.5 py-1.5 rounded-lg bg-forest text-paper text-xs font-semibold cursor-pointer"
                      >
                        Clear All Filters
                      </button>
                    </div>
                  ) : (
                    filteredEntries.map((entry) => {
                      const isMockWiring = entry.status === 'Mock UI Ready · Wiring Pending';
                      const isNewlyBuilt = entry.status === 'Newly Built & Verified (Mock)';
                      const isLive = entry.status === 'Live & Interactive (Mock)';
                      const isBackendOnly = entry.status === 'Backend-Only Milestone';
                      const recPersona = entry.deepLink?.recommendedPersona
                        ? PERSONAS[entry.deepLink.recommendedPersona]
                        : null;

                      return (
                        <div
                          key={entry.id}
                          className={`rounded-2xl border p-4 transition-colors ${
                            isBackendOnly
                              ? 'border-sand-line/90 bg-ivory/60'
                              : 'border-sand-line bg-paper'
                          }`}
                        >
                          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                            <div className="min-w-0 space-y-1.5">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-[11px] font-bold uppercase tracking-wider text-earth-muted">
                                  {entry.ecosystem} · {entry.category}
                                </span>

                                {isMockWiring && (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-forest text-paper text-[11px] font-semibold">
                                    <Wrench className="w-3 h-3 text-amber" />
                                    Mock UI Ready · Wiring Pending
                                  </span>
                                )}
                                {isNewlyBuilt && (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-800 text-paper text-[11px] font-semibold">
                                    <Sparkles className="w-3 h-3 text-amber" />
                                    Newly Built &amp; Verified (Mock)
                                  </span>
                                )}
                                {isLive && (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-900 border border-emerald-200 text-[11px] font-semibold">
                                    <CheckCircle2 className="w-3 h-3 text-emerald-700" />
                                    Live &amp; Interactive (Mock)
                                  </span>
                                )}
                                {isBackendOnly && (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-tint text-amber-ink border border-amber/35 text-[11px] font-semibold">
                                    <Clock className="w-3 h-3" />
                                    Backend-Only Milestone
                                  </span>
                                )}

                                <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-sand/70 text-forest-ink">
                                  {entry.integrity}
                                </span>
                              </div>

                              <h3 className="font-semibold text-sm sm:text-[15px] text-forest-ink">
                                {entry.title}
                              </h3>
                              <p className="text-xs text-earth-muted leading-relaxed">{entry.summary}</p>

                              <div className="text-[11px] text-forest-ink/80 flex items-center gap-1.5 pt-0.5">
                                <UserCheck className="w-3.5 h-3.5 text-forest shrink-0" />
                                <span>
                                  <strong>Role Scope:</strong> {entry.requiredRole}
                                </span>
                              </div>
                            </div>

                            {entry.deepLink && (
                              <div className="flex sm:flex-col items-stretch gap-1.5 shrink-0">
                                <button
                                  onClick={() => handleOpenFlow(entry, false)}
                                  className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-forest hover:bg-forest-deep text-paper text-xs font-semibold transition-colors cursor-pointer"
                                >
                                  Open Flow
                                  <ArrowUpRight className="w-3.5 h-3.5" />
                                </button>
                                {recPersona && state.activePersonaId !== recPersona.id && (
                                  <button
                                    onClick={() => handleOpenFlow(entry, true)}
                                    className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg bg-ivory hover:bg-sand/70 border border-sand-line text-forest-ink text-[11px] font-semibold transition-colors cursor-pointer"
                                    title={`Switch demo persona to ${recPersona.name} and open this workflow`}
                                  >
                                    Open as {recPersona.shortName}
                                  </button>
                                )}
                              </div>
                            )}
                          </div>

                          {/* Verification Evidence */}
                          {entry.verificationEvidence && (
                            <div className="mt-3 pt-3 border-t border-sand-line/80 grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                              <div className="rounded-lg bg-ivory px-3 py-2 border border-sand-line/70">
                                <div className="font-bold text-forest flex items-center gap-1">
                                  <ShieldCheck className="w-3.5 h-3.5" />
                                  Guarded Action &amp; Persistence
                                </div>
                                <div className="mt-1 font-mono text-[10.5px] text-forest-ink break-words">
                                  {entry.verificationEvidence.guardedAction}
                                </div>
                                <div className="mt-0.5 text-earth-muted">
                                  Store:{' '}
                                  <code className="font-mono text-[10.5px]">
                                    {entry.verificationEvidence.persistenceKey}
                                  </code>
                                </div>
                              </div>
                              <div className="rounded-lg bg-ivory px-3 py-2 border border-sand-line/70">
                                <div className="font-bold text-forest">
                                  Verification Evidence ({entry.verificationEvidence.regressionTestId})
                                </div>
                                <p className="mt-1 text-earth-muted leading-snug">
                                  {entry.verificationEvidence.safeguardSummary}
                                </p>
                              </div>
                            </div>
                          )}

                          {/* Backend Contract Wiring Spec (for Mock UI Ready items) */}
                          {entry.backendContract && (
                            <div className="mt-2 rounded-lg bg-forest-tint/40 border border-forest/15 px-3 py-2 text-[11px] space-y-1">
                              <div className="font-bold text-forest flex items-center gap-1.5">
                                <Database className="w-3.5 h-3.5" />
                                Backend Handoff Contract: <span className="font-mono">{entry.backendContract.repositoryInterface}</span>
                              </div>
                              <div className="text-forest-ink/80">
                                <strong>Target Collections:</strong>{' '}
                                <code className="font-mono text-[10.5px]">{entry.backendContract.firestoreCollections}</code>
                              </div>
                              <div className="text-earth-muted">
                                <strong>Wiring Requirement:</strong> {entry.backendContract.wiringNotes}
                              </div>
                            </div>
                          )}

                          {/* Honest Rationale for Backend-Only Milestones */}
                          {entry.gapRationale && (
                            <div className="mt-3 pt-2.5 border-t border-sand-line/80 text-[11px] text-earth-muted flex items-start gap-2">
                              <Clock className="w-3.5 h-3.5 text-amber-ink shrink-0 mt-0.5" />
                              <span>
                                <strong className="text-forest-ink">Why Backend-Only:</strong> {entry.gapRationale}
                              </span>
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </>
            ) : (
              /* BACKEND WIRING, COMMERCIAL HOSTING & SPARK QUOTA HANDOFF CONSOLE */
              <div className="flex-1 overflow-y-auto px-5 sm:px-7 py-5 space-y-6 text-xs">
                <div className="rounded-2xl bg-amber-tint/75 border border-amber/40 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <AlertTriangle className="w-4 h-4 text-amber-ink shrink-0 mt-0.5" />
                    <div className="space-y-0.5">
                      <div className="font-bold text-forest-ink">{BACKEND_HANDOFF_SPEC.phaseClassification}</div>
                      <p className="text-forest-ink/80 leading-relaxed">
                        All workflows run locally in browser state via{' '}
                        <code className="font-mono bg-paper px-1 py-0.5 rounded border border-sand-line">
                          mockLocalRepository
                        </code>
                        . Swap the adapter once at <code className="font-mono">AppProvider</code> without rewriting UI views.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyHandoffChecklist}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-forest text-paper font-bold shrink-0 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5 text-amber" />
                    {copiedHandoff ? 'Copied Checklist ✓' : 'Copy Handoff Checklist'}
                  </button>
                </div>

                {/* Section A & B: Demonstrated vs Tested */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="rounded-2xl bg-paper border border-sand-line p-4 space-y-2.5">
                    <h3 className="font-serif text-lg font-semibold text-forest-ink">
                      A. What Has Been Demonstrated (Mock)
                    </h3>
                    <ul className="space-y-1.5 text-forest-ink/80 list-disc pl-4 leading-relaxed">
                      {BACKEND_HANDOFF_SPEC.whatHasBeenDemonstrated.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-2xl bg-paper border border-sand-line p-4 space-y-2.5">
                    <h3 className="font-serif text-lg font-semibold text-forest-ink">
                      B. What Has Been Verified (Automated Tests)
                    </h3>
                    <ul className="space-y-1.5 text-forest-ink/80 list-disc pl-4 leading-relaxed">
                      {BACKEND_HANDOFF_SPEC.whatHasBeenTested.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Section C: Repository Contracts & Transaction Boundaries */}
                <div className="rounded-2xl bg-paper border border-sand-line p-4 sm:p-5 space-y-3">
                  <div>
                    <h3 className="font-serif text-lg font-semibold text-forest-ink">
                      C. What Remains to Be Wired — Repository Contracts &amp; Transaction Boundaries
                    </h3>
                    <p className="text-earth-muted mt-0.5">
                      Defined in <code className="font-mono">src/services/repositories/contracts.ts</code> (`MyCircleRepositorySuite`). Every mutation is async (`Promise&lt;RepoResult&lt;T&gt;&gt;`) with standardized error codes and idempotency support.
                    </p>
                  </div>
                  <div className="overflow-x-auto rounded-xl border border-sand-line">
                    <table className="w-full text-left border-collapse text-[11px] min-w-[640px]">
                      <thead>
                        <tr className="bg-ivory border-b border-sand-line text-forest-ink/70 uppercase tracking-wider">
                          <th className="py-2 px-3 font-bold">Adapter &amp; Operation</th>
                          <th className="py-2 px-3 font-bold">Firestore Collections &amp; Route</th>
                          <th className="py-2 px-3 font-bold">Atomicity &amp; Spark Impact</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-sand-line bg-paper">
                        {TRANSACTION_BOUNDARY_SPECS.map((spec) => (
                          <tr key={`${spec.adapterName}-${spec.operation}`} className="align-top">
                            <td className="py-2.5 px-3">
                              <div className="font-mono font-bold text-forest">{spec.adapterName}</div>
                              <div className="font-mono text-forest-ink">{spec.operation}</div>
                            </td>
                            <td className="py-2.5 px-3 space-y-0.5">
                              <div className="font-mono text-[10.5px] text-forest-ink">
                                {spec.firestoreCollections.join(', ')}
                              </div>
                              <div className="text-earth-muted">{spec.serverEndpoint}</div>
                            </td>
                            <td className="py-2.5 px-3 space-y-0.5">
                              <div className="text-forest-ink">{spec.atomicityRequirement}</div>
                              <div className="text-earth-muted">Spark: {spec.sparkQuotaImpact}</div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Section D: Commercial Hosting Governance (Vercel Hobby Clarification) */}
                <div className="rounded-2xl bg-paper border border-sand-line p-4 sm:p-5 space-y-3">
                  <div>
                    <h3 className="font-serif text-lg font-semibold text-forest-ink">
                      D. Commercial Hosting Governance (Vercel Hobby Non-Commercial Clarification)
                    </h3>
                    <p className="text-earth-muted mt-0.5">
                      Firebase Spark + Vercel Hobby is suitable strictly for personal/non-commercial prototyping. Commercial launch requires migrating to a commercially licensed host below:
                    </p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {BACKEND_HANDOFF_SPEC.hostingAlternatives.map((opt) => (
                      <div
                        key={opt.name}
                        className={`rounded-xl p-3.5 border space-y-1.5 ${
                          opt.commercialAllowed
                            ? 'bg-ivory border-forest/20'
                            : 'bg-amber-tint/55 border-amber/40'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-forest-ink">{opt.name}</span>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                              opt.commercialAllowed
                                ? 'bg-emerald-100 text-emerald-900'
                                : 'bg-red-100 text-red-900'
                            }`}
                          >
                            {opt.commercialAllowed ? 'Commercial OK' : 'Non-Commercial Only'}
                          </span>
                        </div>
                        <div className="font-mono text-[10.5px] text-forest font-semibold">{opt.monthlyBaseline}</div>
                        <p className="text-forest-ink/80">{opt.bestFor}</p>
                        <p className="text-[11px] text-earth-muted leading-snug">{opt.caveats}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Section E: Firebase Spark Quota Exhaustion, Monitoring, Recovery & Blaze Upgrade Gates */}
                <div className="rounded-2xl bg-paper border border-sand-line p-4 sm:p-5 space-y-3">
                  <h3 className="font-serif text-lg font-semibold text-forest-ink">
                    E. Firebase Spark Quota Exhaustion, Monitoring, Recovery &amp; Blaze Upgrade Approval
                  </h3>
                  <div className="rounded-xl bg-ivory border border-sand-line p-3 text-forest-ink/85 leading-relaxed">
                    <strong>Quota Exhaustion Behavior:</strong> {BACKEND_HANDOFF_SPEC.sparkQuotaPlaybook.exhaustionBehavior}
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className="rounded-xl bg-ivory border border-sand-line p-3 space-y-1.5">
                      <div className="font-bold text-forest">Monitoring Controls</div>
                      <ul className="list-disc pl-4 space-y-1 text-forest-ink/80">
                        {BACKEND_HANDOFF_SPEC.sparkQuotaPlaybook.monitoringControls.map((m) => (
                          <li key={m}>{m}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="rounded-xl bg-ivory border border-sand-line p-3 space-y-1.5">
                      <div className="font-bold text-forest">Graceful Recovery</div>
                      <ul className="list-disc pl-4 space-y-1 text-forest-ink/80">
                        {BACKEND_HANDOFF_SPEC.sparkQuotaPlaybook.recoverySteps.map((r) => (
                          <li key={r}>{r}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="rounded-xl bg-ivory border border-sand-line p-3 space-y-1.5">
                      <div className="font-bold text-amber-ink">Blaze Upgrade Gates</div>
                      <ul className="list-disc pl-4 space-y-1 text-forest-ink/80">
                        {BACKEND_HANDOFF_SPEC.sparkQuotaPlaybook.blazeUpgradeApprovalGates.map((g) => (
                          <li key={g}>{g}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Section F: Independent Security Verification Prerequisites */}
                <div className="rounded-2xl bg-paper border border-sand-line p-4 sm:p-5 space-y-2.5">
                  <h3 className="font-serif text-lg font-semibold text-forest-ink flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-forest" />
                    F. Independent Security &amp; Legal Verification Prerequisites Before Public Launch
                  </h3>
                  <ul className="list-disc pl-4 space-y-1.5 text-forest-ink/80 leading-relaxed">
                    {BACKEND_HANDOFF_SPEC.securityVerificationPrerequisites.map((req) => (
                      <li key={req}>{req}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {/* Footer */}
            <div className="px-5 sm:px-7 py-3 bg-paper border-t border-sand-line flex items-center justify-between gap-3 text-xs text-earth-muted">
              <span>
                {drawerTab === 'matrix' ? (
                  <>
                    Showing <strong className="text-forest-ink tabular-nums">{filteredEntries.length}</strong> of{' '}
                    <strong className="text-forest-ink tabular-nums">{counts.total}</strong> audited platform capabilities
                  </>
                ) : (
                  <>
                    <strong>{TRANSACTION_BOUNDARY_SPECS.length}</strong> documented transaction boundaries ·{' '}
                    <strong>{BACKEND_HANDOFF_SPEC.hostingAlternatives.length}</strong> hosting tiers compared
                  </>
                )}
              </span>
              <span className="hidden sm:inline">Press Esc to close</span>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
