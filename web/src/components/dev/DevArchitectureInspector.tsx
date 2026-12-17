import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Database,
  Layers,
  Search,
  Server,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  BACKEND_HANDOFF_SPEC,
  COVERAGE_CATALOG,
  CoverageEcosystem,
} from '../../data/coverageCatalog';
import { TRANSACTION_BOUNDARY_SPECS } from '../../services/repositories/contracts';
import { StatusBadge } from '../ui/Primitives';

const ECOSYSTEM_TABS: ('All' | CoverageEcosystem)[] = [
  'All',
  'Public',
  'Member',
  'Governance',
  'Backend',
];

interface DevArchitectureInspectorProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Strictly read-only Architecture & Coverage Inspector.
 * Only loaded in local/staging dev mode when VITE_ENABLE_DEV_TOOLS=true.
 * Contains zero persona-switching or state-mutating controls.
 */
export default function DevArchitectureInspector({
  open,
  onClose,
}: DevArchitectureInspectorProps) {
  const { state, apiUser } = useApp();
  const [drawerTab, setDrawerTab] = useState<'matrix' | 'handoff'>('matrix');
  const [ecosystem, setEcosystem] = useState<'All' | CoverageEcosystem>('All');
  const [query, setQuery] = useState('');

  const filteredCatalog = useMemo(() => {
    const q = query.trim().toLowerCase();
    return COVERAGE_CATALOG.filter((entry) => {
      if (ecosystem !== 'All' && entry.ecosystem !== ecosystem) return false;
      if (!q) return true;
      return (
        entry.title.toLowerCase().includes(q) ||
        entry.id.toLowerCase().includes(q) ||
        entry.category.toLowerCase().includes(q) ||
        entry.status.toLowerCase().includes(q)
      );
    });
  }, [ecosystem, query]);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-forest-deep/45 backdrop-blur-xs"
          data-testid="dev-architecture-inspector"
          role="dialog"
          aria-modal="true"
          aria-label="Read-Only Architecture and Coverage Inspector"
        >
          <motion.aside
            initial={{ x: 420, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 420, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 360, damping: 32 }}
            className="w-full max-w-2xl bg-paper h-full shadow-2xl border-l border-forest/20 flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="bg-forest-deep text-paper px-5 py-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Layers className="w-4 h-4 text-amber" />
                <div>
                  <h2 className="text-sm font-bold tracking-tight">
                    Architecture &amp; Coverage Inspector (Read-Only · DEV)
                  </h2>
                  <p className="text-[11px] text-paper/70">
                    Shortcut: Ctrl+Shift+D · Zero QA chrome in production builds
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                aria-label="Close Architecture Inspector"
                className="p-1.5 rounded-lg text-paper/70 hover:text-paper hover:bg-paper/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Live Session Snapshot (Read-Only) */}
            <div className="px-5 py-2.5 bg-ivory border-b border-forest/10 flex flex-wrap items-center gap-2 text-[11px]">
              <StatusBadge tone="forest">
                <ShieldCheck className="w-3 h-3 text-amber" />
                Experience: {state.experience}
              </StatusBadge>
              <StatusBadge tone="neutral">
                Circle: {state.activeCircleId || 'none'}
              </StatusBadge>
              <StatusBadge tone="neutral">
                System: {state.systemState}
              </StatusBadge>
              <StatusBadge tone="amber">
                Auth: {apiUser ? apiUser.email ?? apiUser.displayName : 'Unauthenticated'}
              </StatusBadge>
            </div>

            {/* Sub-Tabs */}
            <div className="px-5 pt-3 bg-paper border-b border-forest/10 flex items-center gap-2">
              <button
                onClick={() => setDrawerTab('matrix')}
                className={`px-3 py-2 text-xs font-bold border-b-2 transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                  drawerTab === 'matrix'
                    ? 'border-forest text-forest'
                    : 'border-transparent text-forest-ink/60 hover:text-forest-ink'
                }`}
              >
                <Database className="w-3.5 h-3.5" />
                Coverage Matrix ({COVERAGE_CATALOG.length})
              </button>
              <button
                onClick={() => setDrawerTab('handoff')}
                className={`px-3 py-2 text-xs font-bold border-b-2 transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                  drawerTab === 'handoff'
                    ? 'border-forest text-forest'
                    : 'border-transparent text-forest-ink/60 hover:text-forest-ink'
                }`}
              >
                <Server className="w-3.5 h-3.5" />
                Backend Handoff &amp; Transactions
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {drawerTab === 'matrix' ? (
                <>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <div className="relative flex-1">
                      <Search className="w-3.5 h-3.5 text-forest-ink/50 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Filter by feature, screen ID, or domain..."
                        className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-ivory border border-forest/15 text-xs focus:outline-none focus:border-forest"
                      />
                    </div>
                    <div className="flex items-center gap-1 overflow-x-auto">
                      {ECOSYSTEM_TABS.map((tab) => (
                        <button
                          key={tab}
                          onClick={() => setEcosystem(tab)}
                          className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer shrink-0 ${
                            ecosystem === tab
                              ? 'bg-forest text-amber'
                              : 'bg-ivory border border-forest/15 text-forest-ink/75'
                          }`}
                        >
                          {tab}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    {filteredCatalog.map((entry) => (
                      <div
                        key={entry.id}
                        className="p-3 rounded-2xl bg-ivory border border-forest/10 space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-forest-ink">
                            {entry.title}
                          </span>
                          <StatusBadge tone="neutral">{entry.ecosystem}</StatusBadge>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 text-[11px] text-forest-ink/65">
                          <code className="px-1.5 py-0.5 rounded bg-paper border border-forest/10 font-mono">
                            {entry.id}
                          </code>
                          <span>{entry.category}</span>
                          <span>·</span>
                          <span className="font-semibold text-forest">{entry.status}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="space-y-4">
                  <div className="p-3.5 rounded-2xl bg-ivory border border-forest/10 space-y-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-forest">
                      Transaction Boundary Specs ({TRANSACTION_BOUNDARY_SPECS.length})
                    </h3>
                    <div className="space-y-2">
                      {TRANSACTION_BOUNDARY_SPECS.map((tx) => (
                        <div
                          key={tx.operation}
                          className="p-2.5 rounded-xl bg-paper border border-forest/10 text-xs space-y-1"
                        >
                          <div className="font-mono font-bold text-forest-ink">
                            {tx.operation}
                          </div>
                          <p className="text-[11px] text-forest-ink/70">
                            {tx.atomicityRequirement}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-ivory border border-forest/10 space-y-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-forest">
                      Backend Handoff Spec
                    </h3>
                    <pre className="text-[11px] font-mono bg-paper p-3 rounded-xl border border-forest/10 overflow-x-auto max-h-80 text-forest-ink/85">
                      {JSON.stringify(BACKEND_HANDOFF_SPEC, null, 2)}
                    </pre>
                  </div>
                </div>
              )}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
