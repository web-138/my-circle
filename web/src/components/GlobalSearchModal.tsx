import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Briefcase, FileText, Landmark, Search, Users, Vote, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function GlobalSearchModal() {
  const {
    state,
    setSearchOpen,
    openCircleWorkspace,
    openGovernanceSuite,
    enterMemberWorkspace,
  } = useApp();

  const [q, setQ] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (state.searchOpen) {
      setQ('');
      window.setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [state.searchOpen]);

  const results = useMemo(() => {
    const term = q.trim().toLowerCase();
    const list: {
      id: string;
      group: string;
      title: string;
      subtitle: string;
      icon: React.ComponentType<{ className?: string }>;
      action: () => void;
    }[] = [];

    state.circles.forEach((c) => {
      if (!term || c.name.toLowerCase().includes(term) || c.location.toLowerCase().includes(term)) {
        list.push({
          id: `c-${c.id}`,
          group: 'Circles',
          title: c.name,
          subtitle: `${c.type} · ${c.ruleVersion}`,
          icon: Users,
          action: () => openCircleWorkspace(c.id, 'overview'),
        });
      }
    });

    state.votes.forEach((v) => {
      if (!term || v.title.toLowerCase().includes(term) || v.code.toLowerCase().includes(term)) {
        list.push({
          id: `v-${v.id}`,
          group: 'Votes & Polls',
          title: `${v.code}: ${v.title}`,
          subtitle: `${v.kind} · ${v.status}`,
          icon: Vote,
          action: () => openGovernanceSuite(v.circleId, 'votes'),
        });
      }
    });

    state.proposals.forEach((p) => {
      if (!term || p.title.toLowerCase().includes(term) || p.code.toLowerCase().includes(term)) {
        list.push({
          id: `p-${p.id}`,
          group: 'Proposals',
          title: `${p.code}: ${p.title}`,
          subtitle: `Stage: ${p.stage} · ${p.revision}`,
          icon: FileText,
          action: () => openGovernanceSuite(p.circleId, 'proposals'),
        });
      }
    });

    state.resolutions.forEach((r) => {
      if (!term || r.title.toLowerCase().includes(term) || r.code.toLowerCase().includes(term)) {
        list.push({
          id: `r-${r.id}`,
          group: 'Resolutions',
          title: `${r.code}: ${r.title}`,
          subtitle: `Assignee: ${r.assignee} · ${r.status}`,
          icon: Landmark,
          action: () => openGovernanceSuite(r.circleId, 'resolutions'),
        });
      }
    });

    state.opportunities.forEach((o) => {
      if (!term || o.title.toLowerCase().includes(term) || o.category.toLowerCase().includes(term)) {
        list.push({
          id: `o-${o.id}`,
          group: 'Opportunities',
          title: o.title,
          subtitle: `${o.category} · ${o.valueLabel}`,
          icon: Briefcase,
          action: () => enterMemberWorkspace('opportunities'),
        });
      }
    });

    return list.slice(0, 9);
  }, [q, state.circles, state.votes, state.proposals, state.resolutions, state.opportunities, openCircleWorkspace, openGovernanceSuite, enterMemberWorkspace]);

  return (
    <AnimatePresence>
      {state.searchOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4"
          role="dialog"
          aria-modal="true"
          aria-label="Global workspace search"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSearchOpen(false)}
            className="fixed inset-0 bg-forest-ink/45 backdrop-blur-[2px]"
          />
          <motion.div
            initial={{ opacity: 0, y: -16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 400, damping: 32 }}
            className="relative z-10 w-full max-w-xl bg-paper border border-forest/20 rounded-2xl shadow-2xl overflow-hidden"
          >
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-forest/10 bg-ivory/70">
              <Search className="w-5 h-5 text-forest shrink-0" />
              <input
                ref={inputRef}
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search circles, votes, proposals, resolutions, opportunities..."
                className="flex-1 bg-transparent text-sm text-forest-ink focus:outline-none"
              />
              <button
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
                className="p-1 rounded-lg text-forest-ink/60 hover:bg-forest/8 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="max-h-96 overflow-y-auto divide-y divide-forest/8">
              {results.length === 0 ? (
                <div className="p-8 text-center text-sm text-forest-ink/65">
                  No matching records found for “{q}”.
                </div>
              ) : (
                results.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        item.action();
                        setSearchOpen(false);
                      }}
                      className="w-full text-left px-4 py-3 hover:bg-forest-tint/60 transition-colors flex items-center justify-between gap-3 cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-ivory-warm text-forest flex items-center justify-center shrink-0">
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-forest-ink truncate">{item.title}</p>
                          <p className="text-xs text-forest-ink/60 truncate">
                            {item.group} · {item.subtitle}
                          </p>
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-forest-ink/40 shrink-0" />
                    </button>
                  );
                })
              )}
            </div>

            <div className="px-4 py-2.5 bg-ivory/80 border-t border-forest/10 flex items-center justify-between text-[11px] text-forest-ink/60">
              <span>Press <kbd className="px-1 py-0.5 rounded bg-paper border border-forest/15 font-mono">/</kbd> anywhere in workspace to search</span>
              <span>Confidential welfare records excluded from global search</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
