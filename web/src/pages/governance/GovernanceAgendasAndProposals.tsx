import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  GitCompare,
  MessageSquare,
  Pin,
  Plus,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PageMotionShell } from '../../components/ui/MotionPrimitives';
import { formatKES, ModalDialog, StatusBadge } from '../../components/ui/Primitives';
import { AgendaItem, GovProposal } from '../../types/mycircle';

export function GovernanceAgendasView() {
  const {
    state,
    activePersona,
    reorderAgendaItem,
    addAgendaItem,
    openGovernanceSuite,
    isWriteBlocked,
  } = useApp();

  const circle = state.circles.find((c) => c.id === state.activeCircleId) ?? state.circles[0];
  const meetings = state.meetings.filter((m) => m.circleId === circle.id);
  const activeMeeting = meetings[0];
  const items = state.agendas
    .filter((a) => a.circleId === circle.id && (!activeMeeting || a.meetingId === activeMeeting.id))
    .sort((a, b) => a.order - b.order);

  const [diffOpen, setDiffOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [presenter, setPresenter] = useState(activePersona.name);
  const [duration, setDuration] = useState('15');
  const [category, setCategory] = useState<AgendaItem['category']>('Decision Motion');
  const [linkedProp, setLinkedProp] = useState('');
  const [notes, setNotes] = useState('');

  const circleProposals = state.proposals.filter((p) => p.circleId === circle.id);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !activeMeeting) return;
    addAgendaItem({
      circleId: circle.id,
      meetingId: activeMeeting.id,
      title: title.trim(),
      presenter,
      durationMin: Number(duration) || 15,
      category,
      linkedProposalId: linkedProp || undefined,
      notes: notes || 'Added to formal sitting agenda.',
    });
    setTitle('');
    setNotes('');
    setAddOpen(false);
  };

  return (
    <PageMotionShell motionKey={`gov-ag-${circle.id}`} combo="rise" className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <StatusBadge tone="approved">Agenda Revision v1.2</StatusBadge>
            <span className="text-xs text-forest-ink/60">{activeMeeting?.title}</span>
          </div>
          <h1 className="font-serif text-3xl font-semibold text-forest-ink">Structured Sitting Agenda</h1>
          <p className="text-sm text-forest-ink/70 mt-1">
            Use ↑ / ↓ controls to reorder agenda items with live spring reflow, link proposals, or compare revisions.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setDiffOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-paper border border-forest/20 text-xs sm:text-sm font-semibold hover:border-forest cursor-pointer"
          >
            <GitCompare className="w-4 h-4 text-forest" />
            Compare v1.0 vs v1.2
          </button>
          <button
            disabled={isWriteBlocked}
            onClick={() => setAddOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-forest text-paper text-xs sm:text-sm font-semibold hover:bg-forest-mid disabled:opacity-50 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Agenda Item
          </button>
        </div>
      </div>

      {/* Animated Spring Reorderable Agenda List */}
      <div className="space-y-3">
        {items.map((item, idx) => (
          <motion.div
            key={item.id}
            layout
            transition={{ type: 'spring', stiffness: 360, damping: 30 }}
            className="mc-card rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="flex items-start gap-3.5">
              <div className="w-9 h-9 rounded-xl bg-forest text-amber font-mono font-bold text-sm flex items-center justify-center shrink-0">
                0{idx + 1}
              </div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge tone="neutral">{item.category}</StatusBadge>
                  <span className="text-xs font-mono text-forest-ink/60 tabular-nums">{item.durationMin} min</span>
                  {item.linkedProposalId && (
                    <button
                      onClick={() => openGovernanceSuite(circle.id, 'proposals')}
                      className="text-xs font-bold text-forest underline cursor-pointer"
                    >
                      Linked Proposal →
                    </button>
                  )}
                </div>
                <h2 className="font-serif text-lg sm:text-xl font-semibold text-forest-ink">{item.title}</h2>
                <p className="text-xs text-forest-ink/70">
                  Presenter: <strong>{item.presenter}</strong> · {item.notes}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 self-end sm:self-center shrink-0">
              <button
                aria-label="Move agenda item up"
                disabled={idx === 0 || isWriteBlocked}
                onClick={() => reorderAgendaItem(item.id, 'up')}
                className="p-2 rounded-lg bg-ivory border border-forest/15 hover:border-forest disabled:opacity-35 cursor-pointer"
              >
                <ArrowUp className="w-4 h-4" />
              </button>
              <button
                aria-label="Move agenda item down"
                disabled={idx === items.length - 1 || isWriteBlocked}
                onClick={() => reorderAgendaItem(item.id, 'down')}
                className="p-2 rounded-lg bg-ivory border border-forest/15 hover:border-forest disabled:opacity-35 cursor-pointer"
              >
                <ArrowDown className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Revision Diff Modal (v1.0 vs v1.2) */}
      <ModalDialog
        open={diffOpen}
        onClose={() => setDiffOpen(false)}
        title="Agenda Revision Diff — v1.0 vs v1.2"
        subtitle="Preserves exact notice changes circulated prior to the sitting."
        maxWidth="max-w-3xl"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="rounded-xl bg-ivory p-4 border border-forest/15 space-y-2.5">
            <StatusBadge tone="neutral">v1.0 — Initial Notice (02 Jun)</StatusBadge>
            <ol className="space-y-2 list-decimal pl-4 text-forest-ink/80">
              <li>Quorum Verification & Opening Prayer (10 min)</li>
              <li>Confirmation of May Sitting Minutes (15 min)</li>
              <li>Q2 Treasury Report (20 min)</li>
              <li className="bg-status-danger-bg/60 p-1.5 rounded text-status-danger-ink">
                Preliminary Contractor Discussion (Informal)
              </li>
            </ol>
          </div>
          <div className="rounded-xl bg-paper p-4 border border-forest/25 space-y-2.5">
            <StatusBadge tone="approved">v1.2 — Current Published (12 Jun)</StatusBadge>
            <ol className="space-y-2 list-decimal pl-4 text-forest-ink">
              <li>Quorum Verification, Opening Prayer & Conflict Declarations (10 min)</li>
              <li>Confirmation of May Sitting Minutes & Matters Arising (15 min)</li>
              <li>Q2 Non-Custodial Treasury & Pending Declarations Report (20 min)</li>
              <li className="bg-status-approved-bg p-1.5 rounded text-status-approved-ink font-semibold">
                + Linked Formal Motion PROP-KBC-09: Contractor Escrow Tranches (25 min)
              </li>
              <li className="bg-status-approved-bg p-1.5 rounded text-status-approved-ink font-semibold">
                + Added 2026–2028 Circle Treasurer Election Vetting Report (20 min)
              </li>
            </ol>
          </div>
        </div>
      </ModalDialog>

      {/* Add Agenda Item Modal */}
      <ModalDialog open={addOpen} onClose={() => setAddOpen(false)} title="Add Structured Agenda Item">
        <form onSubmit={handleAdd} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase text-forest-ink/70 mb-1">Agenda Item Title *</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Ardhisasa Annual Title Audit Policy"
              className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-forest/20 text-sm"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase text-forest-ink/70 mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as AgendaItem['category'])}
                className="w-full px-3 py-2.5 rounded-xl bg-ivory border border-forest/20 text-sm"
              >
                <option>Opening</option>
                <option>Financial Review</option>
                <option>Decision Motion</option>
                <option>Welfare Update</option>
                <option>Election</option>
                <option>AOB</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-forest-ink/70 mb-1">Presenter</label>
              <input
                value={presenter}
                onChange={(e) => setPresenter(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-ivory border border-forest/20 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-forest-ink/70 mb-1">Minutes</label>
              <input
                type="number"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-ivory border border-forest/20 text-sm tabular-nums"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-forest-ink/70 mb-1">Link Governance Proposal (Optional)</label>
            <select
              value={linkedProp}
              onChange={(e) => setLinkedProp(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-ivory border border-forest/20 text-sm"
            >
              <option value="">None</option>
              {circleProposals.map((p) => (
                <option key={p.id} value={p.id}>{p.code} — {p.title}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-forest-ink/70 mb-1">Briefing Note</label>
            <input
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Key context for members prior to the sitting..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-forest/20 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setAddOpen(false)} className="px-4 py-2 rounded-xl border border-forest/20 text-sm font-semibold cursor-pointer">
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-forest text-paper text-sm font-semibold cursor-pointer">
              Append to Agenda
            </button>
          </div>
        </form>
      </ModalDialog>
    </PageMotionShell>
  );
}

const STAGES: GovProposal['stage'][] = ['Draft', 'Officer Review', 'Open Discussion', 'Voting', 'Decided'];

export function GovernanceProposalsView() {
  const {
    state,
    activePersona,
    addProposalAmendment,
    addProposalComment,
    togglePinComment,
    moderateComment,
    advanceProposalStage,
    isWriteBlocked,
  } = useApp();

  const circle = state.circles.find((c) => c.id === state.activeCircleId) ?? state.circles[0];
  const proposals = state.proposals.filter((p) => p.circleId === circle.id);
  const [selectedId, setSelectedId] = useState<string>(proposals[0]?.id ?? '');
  const activeProp = proposals.find((p) => p.id === selectedId) ?? proposals[0];

  const [amendText, setAmendText] = useState('');
  const [amendOpen, setAmendOpen] = useState(false);
  const [diffOpen, setDiffOpen] = useState(false);
  const [leftRevIdx, setLeftRevIdx] = useState(0);
  const [rightRevIdx, setRightRevIdx] = useState(0);
  const [commentText, setCommentText] = useState('');
  const [officerNote, setOfficerNote] = useState('');

  if (!activeProp) {
    return (
      <div className="mc-card rounded-2xl p-8 text-center">
        <p className="font-serif text-xl font-semibold">No active proposals for this circle.</p>
      </div>
    );
  }

  const stageIdx = STAGES.indexOf(activeProp.stage);

  return (
    <PageMotionShell motionKey={`gov-prop-${circle.id}`} combo="deckLift" className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-forest-ink">Proposals & Structured Deliberation</h1>
        <p className="text-sm text-forest-ink/70 mt-1">
          Track constitutional lifecycle stages, revision-aware amendments, pinned clarifications, and non-destructive moderation.
        </p>
      </div>

      {/* Proposal Selector Pills */}
      <div className="flex flex-wrap gap-2">
        {proposals.map((p) => (
          <button
            key={p.id}
            onClick={() => setSelectedId(p.id)}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold border transition-colors cursor-pointer ${
              p.id === activeProp.id
                ? 'bg-forest text-paper border-forest'
                : 'bg-paper border-forest/15 text-forest-ink hover:border-forest/40'
            }`}
          >
            {p.code} · {p.stage}
          </button>
        ))}
      </div>

      {/* Active Proposal Workspace */}
      <div className="mc-card rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge tone="forest">{activeProp.code}</StatusBadge>
              <StatusBadge tone="amber">Revision {activeProp.revision}</StatusBadge>
              {activeProp.budgetImpactKES && (
                <StatusBadge tone="info">Budget Impact: {formatKES(activeProp.budgetImpactKES)}</StatusBadge>
              )}
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-forest-ink">{activeProp.title}</h2>
            <p className="text-xs text-forest-ink/65">
              Proposed by <strong>{activeProp.proposer}</strong> on {activeProp.submittedAt}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start">
            <button
              onClick={() => {
                setLeftRevIdx(0);
                setRightRevIdx(Math.max(0, activeProp.amendmentHistory.length - 1));
                setDiffOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-paper border border-forest/20 text-xs font-bold text-forest-ink hover:border-forest cursor-pointer"
            >
              <GitCompare className="w-3.5 h-3.5 text-forest" />
              Compare Revisions ({activeProp.amendmentHistory.length})
            </button>
            <button
              disabled={isWriteBlocked}
              onClick={() => setAmendOpen(true)}
              className="px-4 py-2 rounded-xl bg-ivory-warm border border-forest/20 text-xs font-bold text-forest hover:border-forest disabled:opacity-50 cursor-pointer"
            >
              + Submit Revision Amendment
            </button>
          </div>
        </div>

        {/* Animated Lifecycle Stepper */}
        <div className="rounded-2xl bg-ivory p-4 border border-forest/10 overflow-x-auto">
          <div className="flex items-center justify-between min-w-[520px] gap-2">
            {STAGES.map((st, idx) => {
              const done = idx < stageIdx;
              const current = idx === stageIdx;
              return (
                <div key={st} className="flex-1 flex items-center gap-2">
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                      done
                        ? 'bg-emerald-700 text-paper'
                        : current
                          ? 'bg-forest text-amber ring-4 ring-forest/15'
                          : 'bg-forest/10 text-forest-ink/50'
                    }`}
                  >
                    {done ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
                  </div>
                  <span className={`text-xs font-bold whitespace-nowrap ${current ? 'text-forest' : done ? 'text-forest-ink' : 'text-forest-ink/45'}`}>
                    {st}
                  </span>
                  {idx < STAGES.length - 1 && (
                    <div className={`flex-1 h-0.5 rounded ${idx < stageIdx ? 'bg-emerald-700' : 'bg-forest/12'}`} />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <p className="text-sm sm:text-base text-forest-ink/85 leading-relaxed">{activeProp.summary}</p>

        {/* Revision Amendment Log */}
        <div className="space-y-2.5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-amber-ink">Revision History</h3>
          <div className="divide-y divide-forest/10 rounded-xl border border-forest/10 bg-ivory/40">
            {activeProp.amendmentHistory.map((rev) => (
              <div key={rev.version} className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <div>
                  <span className="font-mono font-bold text-forest mr-2">{rev.version}</span>
                  <span className="text-forest-ink/85">{rev.changeSummary}</span>
                </div>
                <span className="text-forest-ink/55 shrink-0">{rev.author} · {rev.date}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Officer Review Workspace (Role-Gated) */}
        <div className="rounded-2xl bg-forest-tint/60 border border-forest/20 p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-serif text-lg font-semibold text-forest-ink inline-flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-forest" />
              Officer Constitutional Review
            </h3>
            <StatusBadge tone={activePersona.permissions.canReviewProposals ? 'approved' : 'neutral'}>
              {activePersona.permissions.canReviewProposals ? 'Officer Actions Unlocked' : 'Read-Only (Member)'}
            </StatusBadge>
          </div>
          {activeProp.officerReviewNote && (
            <p className="text-xs sm:text-sm text-forest-ink/85">{activeProp.officerReviewNote}</p>
          )}
          {activePersona.permissions.canReviewProposals && activeProp.stage !== 'Decided' && (
            <div className="flex flex-col sm:flex-row gap-2 pt-1">
              <input
                value={officerNote}
                onChange={(e) => setOfficerNote(e.target.value)}
                placeholder="Add constitutional review note before advancing stage..."
                className="flex-1 px-3 py-2 rounded-xl bg-paper border border-forest/20 text-xs sm:text-sm"
              />
              <button
                disabled={isWriteBlocked}
                onClick={() => {
                  const next =
                    activeProp.stage === 'Officer Review'
                      ? 'Open Discussion'
                      : activeProp.stage === 'Open Discussion'
                        ? 'Voting'
                        : 'Decided';
                  advanceProposalStage(activeProp.id, next, officerNote);
                  setOfficerNote('');
                }}
                className="px-4 py-2 rounded-xl bg-forest text-paper text-xs font-bold hover:bg-forest-mid disabled:opacity-50 whitespace-nowrap cursor-pointer"
              >
                Advance to Next Stage →
              </button>
            </div>
          )}
        </div>

        {/* Structured Discussion with Pin & Non-Destructive Moderation */}
        <div className="space-y-4 pt-2 border-t border-forest/10">
          <h3 className="font-serif text-xl font-semibold text-forest-ink inline-flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-forest" />
            Structured Discussion ({activeProp.comments.length})
          </h3>

          <div className="space-y-3">
            {[...activeProp.comments]
              .sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)))
              .map((c) => (
                <div
                  key={c.id}
                  className={`rounded-2xl p-4 border ${
                    c.pinned
                      ? 'bg-amber-tint/55 border-amber/40'
                      : c.moderated
                        ? 'bg-ivory-warm/70 border-forest/12'
                        : 'bg-paper border-forest/12'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <strong className="text-forest-ink">{c.author}</strong>
                      <span className="text-forest-ink/60">{c.role} · {c.timestamp}</span>
                      {c.pinned && <StatusBadge tone="amber"><Pin className="w-3 h-3" /> Pinned Clarification</StatusBadge>}
                      {c.moderated && <StatusBadge tone="neutral">Moderated (History Preserved)</StatusBadge>}
                    </div>

                    {activePersona.permissions.canModerateDiscussion && (
                      <div className="flex items-center gap-2 text-xs">
                        <button
                          onClick={() => togglePinComment(activeProp.id, c.id)}
                          className="font-semibold text-forest hover:underline cursor-pointer"
                        >
                          {c.pinned ? 'Unpin' : 'Pin'}
                        </button>
                        {!c.moderated && (
                          <button
                            onClick={() =>
                              moderateComment(activeProp.id, c.id, 'Off-topic for motion scope (preserved in audit log).')
                            }
                            className="font-semibold text-amber-ink hover:underline cursor-pointer"
                          >
                            Moderate
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  {c.moderated ? (
                    <div className="text-xs text-forest-ink/65 flex items-start gap-2 italic">
                      <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-amber-ink" />
                      <span>
                        Comment collapsed by Officer moderation: <strong>{c.moderationReason}</strong> (Original timestamp & author preserved).
                      </span>
                    </div>
                  ) : (
                    <p className="text-sm text-forest-ink/85 leading-relaxed">{c.body}</p>
                  )}
                </div>
              ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!commentText.trim()) return;
              addProposalComment(activeProp.id, commentText.trim());
              setCommentText('');
            }}
            className="flex gap-2"
          >
            <input
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              disabled={isWriteBlocked}
              placeholder="Contribute a structured question or point of clarification..."
              className="flex-1 px-3.5 py-2.5 rounded-xl bg-ivory border border-forest/20 text-sm"
            />
            <button
              type="submit"
              disabled={isWriteBlocked || !commentText.trim()}
              className="px-4 py-2.5 rounded-xl bg-forest text-paper text-sm font-semibold disabled:opacity-50 cursor-pointer"
            >
              Post
            </button>
          </form>
        </div>
      </div>

      {/* Revision Amendment Modal */}
      <ModalDialog
        open={amendOpen}
        onClose={() => setAmendOpen(false)}
        title={`Submit Revision Amendment — ${activeProp.code}`}
        subtitle="Appends a new numbered revision while preserving all prior versions."
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!amendText.trim()) return;
            addProposalAmendment(activeProp.id, amendText.trim());
            setAmendText('');
            setAmendOpen(false);
          }}
          className="space-y-4"
        >
          <textarea
            required
            rows={4}
            value={amendText}
            onChange={(e) => setAmendText(e.target.value)}
            placeholder="Describe the exact clause refinement or safeguard being proposed..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-forest/20 text-sm"
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setAmendOpen(false)} className="px-4 py-2 rounded-xl border border-forest/20 text-sm font-semibold cursor-pointer">
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-forest text-paper text-sm font-semibold cursor-pointer">
              Log Amendment
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* Side-by-Side Proposal Revision Diff Modal */}
      <ModalDialog
        open={diffOpen}
        onClose={() => setDiffOpen(false)}
        title={`Proposal Revision Diff — ${activeProp.code}`}
        subtitle="Compare original submission against any amended revision without overwriting historical versions."
      >
        {(() => {
          const history = activeProp.amendmentHistory;
          const safeLeft = Math.min(leftRevIdx, Math.max(0, history.length - 1));
          const safeRight = Math.min(rightRevIdx, Math.max(0, history.length - 1));
          const leftRev = history[safeLeft];
          const rightRev = history[safeRight];
          const deltaEntries =
            safeRight > safeLeft ? history.slice(safeLeft + 1, safeRight + 1) : [];

          return (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-forest-ink/65 mb-1">
                    Baseline Revision (Left)
                  </label>
                  <select
                    value={safeLeft}
                    onChange={(e) => setLeftRevIdx(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-ivory border border-forest/20 font-semibold"
                  >
                    {history.map((h, i) => (
                      <option key={h.version} value={i}>
                        {h.version} — {h.date} ({h.author})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-forest-ink/65 mb-1">
                    Compared Revision (Right)
                  </label>
                  <select
                    value={safeRight}
                    onChange={(e) => setRightRevIdx(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-ivory border border-forest/20 font-semibold"
                  >
                    {history.map((h, i) => (
                      <option key={h.version} value={i}>
                        {h.version} — {h.date} ({h.author})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                {/* Left Baseline Column */}
                <div className="rounded-xl bg-ivory border border-forest/15 p-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <StatusBadge tone="neutral">
                      Baseline {leftRev?.version ?? 'v1.0'}
                    </StatusBadge>
                    <span className="tabular-nums text-forest-ink/60">{leftRev?.date}</span>
                  </div>
                  <div className="font-bold text-forest-ink">{activeProp.title}</div>
                  <p className="text-forest-ink/75 leading-relaxed">{activeProp.summary}</p>
                  <div className="pt-2 border-t border-forest/10 space-y-1.5">
                    <div className="text-[11px] font-bold uppercase text-forest-ink/60">
                      Clauses Included up to {leftRev?.version}
                    </div>
                    {history.slice(0, safeLeft + 1).map((item) => (
                      <div key={item.version} className="p-2 rounded-lg bg-paper border border-forest/10">
                        <span className="font-mono font-bold text-forest mr-1.5">{item.version}</span>
                        <span>{item.changeSummary}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Right Compared Column */}
                <div className="rounded-xl bg-paper border border-forest/30 p-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <StatusBadge tone="approved">
                      Compared {rightRev?.version ?? activeProp.revision}
                    </StatusBadge>
                    <span className="tabular-nums text-forest-ink/60">{rightRev?.date}</span>
                  </div>
                  <div className="font-bold text-forest-ink">{activeProp.title}</div>
                  <p className="text-forest-ink/80 leading-relaxed">{activeProp.summary}</p>
                  <div className="pt-2 border-t border-forest/10 space-y-1.5">
                    <div className="text-[11px] font-bold uppercase text-emerald-800">
                      Added / Amended Clauses ({deltaEntries.length} delta{deltaEntries.length === 1 ? '' : 's'})
                    </div>
                    {deltaEntries.length === 0 ? (
                      <div className="p-2.5 rounded-lg bg-ivory text-forest-ink/65 italic">
                        Select a newer revision on the right (or submit a new amendment) to highlight added clauses.
                      </div>
                    ) : (
                      deltaEntries.map((delta) => (
                        <div
                          key={delta.version}
                          className="p-2.5 rounded-lg bg-status-approved-bg border border-emerald-700/25 text-status-approved-ink space-y-0.5"
                        >
                          <div className="font-bold">
                            + [{delta.version}] {delta.changeSummary}
                          </div>
                          <div className="text-[11px] opacity-80">
                            Amended by {delta.author} on {delta.date}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setDiffOpen(false)}
                  className="px-4 py-2 rounded-xl bg-forest text-paper text-xs font-semibold cursor-pointer"
                >
                  Done Comparing
                </button>
              </div>
            </div>
          );
        })()}
      </ModalDialog>
    </PageMotionShell>
  );
}
