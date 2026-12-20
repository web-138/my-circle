import React, { useState } from 'react';
import {
  Archive,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Download,
  Edit3,
  FileCheck2,
  FileDiff,
  FolderKanban,
  Gavel,
  History,
  Lock,
  Paperclip,
  Plus,
  Printer,
  ShieldAlert,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PERSONAS } from '../../data/seedData';
import { getEffectiveCircleRoles } from '../../services/governanceGuards';
import { hasCircleCapability } from '../../utils/permissions';
import { ensureCircleConstitution } from '../../services/repositories/mockLocalRepository';
import {
  AgmArchiveExhibitSelection,
  AgmArchivePackDocument,
} from '../../services/repositories/contracts';
import {
  ConstitutionClause,
  ConstitutionClauseCategory,
  PersonaPermissionKey,
} from '../../types/mycircle';
import {
  AnimatedProgressBar,
  PageMotionShell,
  SealStampReveal,
  SpotlightTiltCard,
} from '../../components/ui/MotionPrimitives';
import { DemoBoundaryNotice, formatKES, IntegrityBadge, ModalDialog, StatusBadge } from '../../components/ui/Primitives';


export function GovernanceResolutionsView() {
  const {
    state,
    toggleResolutionCriterion,
    addResolutionEvidence,
    bridgeResolutionToProject,
    openCircleWorkspace,
    isWriteBlocked,
  } = useApp();

  const circle = state.circles.find((c) => c.id === state.activeCircleId) ?? state.circles[0];
  const resolutions = state.resolutions.filter((r) => r.circleId === circle.id);
  const [evidenceResId, setEvidenceResId] = useState<string | null>(null);
  const [fileName, setFileName] = useState('');

  return (
    <PageMotionShell motionKey={`gov-res-${circle.id}`} combo="slideLeft" className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-forest-ink">Resolutions & Execution Bridge</h1>
        <p className="text-sm text-forest-ink/70 mt-1">
          Verify completion criteria, upload audit evidence, and bridge passed resolutions straight into Circle Goals & Projects.
        </p>
      </div>

      <div className="space-y-5">
        {resolutions.map((res) => {
          const done = res.criteria.filter((c) => c.completed).length;
          const pct = Math.round((done / Math.max(1, res.criteria.length)) * 100);
          return (
            <div key={res.id} className="mc-card rounded-3xl p-6 space-y-5">
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge tone="forest">{res.code}</StatusBadge>
                    <StatusBadge tone="neutral">From {res.decisionCode}</StatusBadge>
                    <StatusBadge tone={res.status === 'Completed' ? 'approved' : 'info'}>{res.status}</StatusBadge>
                  </div>
                  <h2 className="font-serif text-xl sm:text-2xl font-semibold text-forest-ink">{res.title}</h2>
                  <p className="text-xs text-forest-ink/65">
                    Assignee: <strong>{res.assignee}</strong> · Target Completion: <strong className="tabular-nums">{res.dueDate}</strong>
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 shrink-0">
                  {res.linkedProjectId ? (
                    <button
                      onClick={() => openCircleWorkspace(circle.id, 'goals')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-status-approved-bg text-status-approved-ink text-xs font-bold border border-emerald-700/20 cursor-pointer"
                    >
                      <FolderKanban className="w-3.5 h-3.5" />
                      View Linked Project →
                    </button>
                  ) : (
                    <button
                      disabled={isWriteBlocked}
                      onClick={() => bridgeResolutionToProject(res.id)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-forest text-paper text-xs font-bold hover:bg-forest-mid disabled:opacity-50 cursor-pointer"
                    >
                      <FolderKanban className="w-3.5 h-3.5 text-amber" />
                      Create Linked Project
                    </button>
                  )}
                </div>
              </div>

              {/* Completion Progress */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold">
                  <span>Completion Criteria ({done} of {res.criteria.length})</span>
                  <span className="tabular-nums text-forest">{pct}%</span>
                </div>
                <AnimatedProgressBar percent={pct} tone={pct === 100 ? 'approved' : 'forest'} />
              </div>

              <div className="space-y-2">
                {res.criteria.map((cr) => (
                  <label
                    key={cr.id}
                    className="flex items-start gap-3 p-3 rounded-xl bg-ivory border border-forest/10 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      disabled={isWriteBlocked}
                      checked={cr.completed}
                      onChange={() => toggleResolutionCriterion(res.id, cr.id)}
                      className="mt-0.5 w-4 h-4 accent-forest cursor-pointer"
                    />
                    <span className={`text-sm ${cr.completed ? 'line-through text-forest-ink/50' : 'text-forest-ink font-medium'}`}>
                      {cr.label}
                    </span>
                  </label>
                ))}
              </div>

              {/* Evidence Pack */}
              <div className="pt-3 border-t border-forest/10 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-ink">
                    Resolution Evidence Pack ({res.evidenceFiles.length})
                  </span>
                  <button
                    disabled={isWriteBlocked}
                    onClick={() => {
                      setEvidenceResId(res.id);
                      setFileName('Signed_Independent_Valuation_Ruiru_2026.pdf');
                    }}
                    className="inline-flex items-center gap-1 text-xs font-bold text-forest hover:underline disabled:opacity-45 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Attach Evidence
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {res.evidenceFiles.map((ev) => (
                    <span
                      key={ev.id}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-ivory border border-forest/12 text-xs font-medium"
                    >
                      <Paperclip className="w-3.5 h-3.5 text-forest" />
                      {ev.name}
                      <span className="text-[10px] text-forest-ink/55">({ev.date})</span>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <ModalDialog
        open={Boolean(evidenceResId)}
        onClose={() => setEvidenceResId(null)}
        title="Attach Resolution Evidence Document"
        subtitle="Simulated immutable document reference logged with uploader timestamp."
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!evidenceResId || !fileName.trim()) return;
            addResolutionEvidence(evidenceResId, fileName.trim());
            setEvidenceResId(null);
          }}
          className="space-y-4"
        >
          <div>
            <label className="block text-xs font-bold uppercase text-forest-ink/70 mb-1">Document Filename *</label>
            <input
              required
              value={fileName}
              onChange={(e) => setFileName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-forest/20 text-sm font-mono"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setEvidenceResId(null)} className="px-4 py-2 rounded-xl border border-forest/20 text-sm font-semibold cursor-pointer">
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-forest text-paper text-sm font-semibold cursor-pointer">
              Attach to Audit Pack
            </button>
          </div>
        </form>
      </ModalDialog>
    </PageMotionShell>
  );
}

