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


export function GovernanceMinutesView() {
  const {
    state,
    activePersona,
    createMinutesDraft,
    markMinutesReviewed,
    updateMinutesSection,
    finaliseMinutes,
    addMinutesAmendment,
    assembleAgmArchivePack,
    isWriteBlocked,
  } = useApp();

  const circle = state.circles.find((c) => c.id === state.activeCircleId) ?? state.circles[0];
  const minutesList = state.minutes.filter((m) => m.circleId === circle.id);
  const circleMeetings = state.meetings.filter((m) => m.circleId === circle.id);
  const [selectedId, setSelectedId] = useState<string>(minutesList[0]?.id ?? '');
  const activeMin = minutesList.find((m) => m.id === selectedId) ?? minutesList[0];

  const [editingSec, setEditingSec] = useState<number | null>(null);
  const [draftText, setDraftText] = useState('');

  const [composeOpen, setComposeOpen] = useState(false);
  const [composeMeetingId, setComposeMeetingId] = useState<string>(circleMeetings[0]?.id ?? '');
  const [composeOpening, setComposeOpening] = useState('');

  const [amendOpen, setAmendOpen] = useState(false);
  const [amendSection, setAmendSection] = useState('4');
  const [amendNote, setAmendNote] = useState('');

  // Stage 5A: AGM Archive Pack Studio state
  const [archiveOpen, setArchiveOpen] = useState(false);
  const [archiveMeetingId, setArchiveMeetingId] = useState<string>(circleMeetings[0]?.id ?? '');
  const [exhibits, setExhibits] = useState<AgmArchiveExhibitSelection>({
    includeLockedMinutes: true,
    includeAttendanceRoll: true,
    includeReconciledLedger: true,
    includeResolutionsEvidence: true,
    includeAdoptedConstitution: true,
  });
  const [generatedPack, setGeneratedPack] = useState<AgmArchivePackDocument | null>(null);
  const [assemblingPack, setAssemblingPack] = useState(false);

  const handleAssemblePack = async () => {
    setAssemblingPack(true);
    const pack = await assembleAgmArchivePack({
      circleId: circle.id,
      meetingId: archiveMeetingId || circleMeetings[0]?.id,
      exhibits,
    });
    if (pack) setGeneratedPack(pack);
    setAssemblingPack(false);
  };

  const handleDownloadPackJson = () => {
    if (!generatedPack) return;
    const blob = new Blob([JSON.stringify(generatedPack, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${generatedPack.packId}-demo-agm-archive.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCreateDraft = (e: React.FormEvent) => {
    e.preventDefault();
    const targetMtg = composeMeetingId || circleMeetings[0]?.id || '';
    const newId = createMinutesDraft(circle.id, targetMtg, composeOpening);
    if (newId) {
      setSelectedId(newId);
      setComposeOpening('');
      setComposeOpen(false);
    }
  };

  const isLocked = activeMin?.status === 'Finalised & Locked';
  const isReviewed = activeMin?.status === 'Reviewed';
  const canDraftOrLock = activePersona.permissions.canFinaliseMinutes;
  const canReview = activePersona.permissions.canFinaliseMinutes || activePersona.permissions.canReviewProposals;

  return (
    <PageMotionShell motionKey={`gov-min-${activeMin?.id ?? circle.id}`} combo="scaleSoft" className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-forest-ink">Official 13-Section Minutes &amp; Records</h1>
          <p className="text-sm text-forest-ink/70 mt-1">
            Preserves immutable sitting &amp; quorum references across 3 stages: Draft → Reviewed → Finalised &amp; Locked (+ append-only Formal Amendments).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setArchiveMeetingId(circleMeetings[0]?.id ?? '');
              setArchiveOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-ivory-warm border border-forest/25 text-forest text-xs font-bold hover:border-forest cursor-pointer"
          >
            <Archive className="w-3.5 h-3.5 text-amber-ink" />
            AGM Archive Pack Studio
          </button>
          <button
            disabled={isWriteBlocked || circleMeetings.length === 0}
            onClick={() => {
              setComposeMeetingId(circleMeetings[0]?.id ?? '');
              setComposeOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-forest text-paper text-xs font-bold hover:bg-forest-mid disabled:opacity-50 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Draft New 13-Section Minutes
          </button>
        </div>
      </div>

      {minutesList.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {minutesList.map((m) => (
            <button
              key={m.id}
              onClick={() => {
                setSelectedId(m.id);
                setEditingSec(null);
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                m.id === activeMin?.id
                  ? 'bg-forest text-paper border-forest'
                  : 'bg-paper border-forest/15 text-forest-ink'
              }`}
            >
              {m.code} ({m.status === 'Finalised & Locked' ? 'Locked' : m.status})
            </button>
          ))}
        </div>
      )}

      {!activeMin ? (
        <div className="mc-card rounded-2xl p-8 text-center space-y-3">
          <p className="font-serif text-xl font-semibold text-forest-ink">
            No minutes records archived for {circle.name} yet.
          </p>
          <p className="text-xs text-forest-ink/70">
            Schedule a sitting under Meetings, then click <strong>Draft New 13-Section Minutes</strong> as Secretary or Chairperson.
          </p>
        </div>
      ) : (
        <div className="mc-card rounded-3xl p-6 space-y-4">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 pb-4 border-b border-forest/10">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-bold text-forest">{activeMin.code}</span>
                <StatusBadge tone={isLocked ? 'approved' : isReviewed ? 'info' : 'warn'}>
                  {isLocked ? (
                    <Lock className="w-3 h-3" />
                  ) : isReviewed ? (
                    <ClipboardCheck className="w-3 h-3" />
                  ) : (
                    <Edit3 className="w-3 h-3" />
                  )}
                  {activeMin.status}
                </StatusBadge>
                {activeMin.meetingId && (
                  <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-ivory border border-forest/12 text-forest-ink/70">
                    Sitting Ref: {activeMin.meetingId}
                  </span>
                )}
              </div>
              <h2 className="font-serif text-2xl font-semibold text-forest-ink">{activeMin.meetingTitle}</h2>
              <p className="text-xs text-forest-ink/70">
                Sitting Date: <strong className="tabular-nums">{activeMin.meetingDate}</strong> · Preserved Quorum Snapshot:{' '}
                <strong>{activeMin.quorumRecorded}</strong>
              </p>
              {activeMin.reviewedBy && (
                <p className="text-[11px] text-forest font-medium">
                  Reviewed by {activeMin.reviewedBy} on {activeMin.reviewedAt}
                </p>
              )}
            </div>

            <div className="flex flex-wrap gap-2 shrink-0">
              {activeMin.status === 'Draft' && canReview && (
                <button
                  disabled={isWriteBlocked}
                  onClick={() => markMinutesReviewed(activeMin.id)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-ivory-warm border border-forest/25 text-forest-ink text-xs font-bold hover:border-forest disabled:opacity-50 cursor-pointer"
                >
                  <ClipboardCheck className="w-4 h-4 text-forest" />
                  Mark as Reviewed
                </button>
              )}
              {!isLocked && canDraftOrLock && (
                <button
                  disabled={isWriteBlocked}
                  onClick={() => finaliseMinutes(activeMin.id)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-forest text-paper text-xs font-bold hover:bg-forest-mid disabled:opacity-50 cursor-pointer"
                >
                  <FileCheck2 className="w-4 h-4 text-amber" />
                  Finalise &amp; Lock Minutes
                </button>
              )}
              {isLocked && (
                <button
                  disabled={isWriteBlocked}
                  onClick={() => setAmendOpen(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-tint border border-amber/40 text-amber-ink text-xs font-bold cursor-pointer"
                >
                  + Log Formal Amendment
                </button>
              )}
            </div>
          </div>

          {/* 3-Stage Minutes Integrity Stepper */}
          <div className="grid grid-cols-3 gap-2 text-xs">
            {[
              { id: 'Draft', label: '1. Draft', desc: 'Editable by Secretary/Chair' },
              { id: 'Reviewed', label: '2. Reviewed', desc: 'Checked prior to final seal' },
              { id: 'Finalised & Locked', label: '3. Finalised & Locked', desc: 'Immutable; Formal Amendments only' },
            ].map((stage, idx) => {
              const currentIdx = isLocked ? 2 : isReviewed ? 1 : 0;
              const isDone = idx < currentIdx;
              const isCurrent = idx === currentIdx;
              return (
                <div
                  key={stage.id}
                  className={`rounded-xl p-3 border ${
                    isCurrent
                      ? 'bg-forest text-paper border-forest'
                      : isDone
                      ? 'bg-emerald-50 text-emerald-950 border-emerald-200'
                      : 'bg-ivory text-forest-ink/60 border-forest/12'
                  }`}
                >
                  <div className="font-bold flex items-center gap-1.5">
                    {isDone && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />}
                    {stage.label}
                  </div>
                  <div className={`text-[11px] mt-0.5 ${isCurrent ? 'text-paper/80' : 'opacity-75'}`}>
                    {stage.desc}
                  </div>
                </div>
              );
            })}
          </div>

          {isLocked && (
            <SealStampReveal className="rounded-xl bg-status-approved-bg border border-emerald-700/25 px-4 py-3 text-xs text-status-approved-ink flex items-center gap-2">
              <Lock className="w-4 h-4 shrink-0" />
              <span>
                <strong>Immutable Record Sealed:</strong> Original 13 sections, sitting reference, and quorum snapshot are permanently locked by {activeMin.secretary} &amp; {activeMin.chairperson}. Clarifications append below via Formal Amendments only.
              </span>
            </SealStampReveal>
          )}

        {/* All 13 Structured Sections */}
        <div className="divide-y divide-forest/10">
          {activeMin.sections.map((sec) => {
            const isEditing = editingSec === sec.num;
            return (
              <div key={sec.num} className="py-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-forest-ink">
                    <span className="font-mono text-amber-ink mr-2">
                      {sec.num < 10 ? `0${sec.num}` : sec.num}.
                    </span>
                    {sec.title}
                  </h3>
                  {!isLocked && activePersona.permissions.canFinaliseMinutes && !isEditing && (
                    <button
                      disabled={isWriteBlocked}
                      onClick={() => {
                        setEditingSec(sec.num);
                        setDraftText(sec.content);
                      }}
                      className="text-xs font-semibold text-forest hover:underline cursor-pointer"
                    >
                      Edit Draft
                    </button>
                  )}
                </div>

                {isEditing ? (
                  <div className="space-y-2">
                    <textarea
                      rows={3}
                      value={draftText}
                      onChange={(e) => setDraftText(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-ivory border border-forest/25 text-sm"
                    />
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          updateMinutesSection(activeMin.id, sec.num, draftText);
                          setEditingSec(null);
                        }}
                        className="px-3.5 py-1.5 rounded-lg bg-forest text-paper text-xs font-bold cursor-pointer"
                      >
                        Save Section
                      </button>
                      <button
                        onClick={() => setEditingSec(null)}
                        className="px-3 py-1.5 rounded-lg border border-forest/20 text-xs font-semibold cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-forest-ink/80 leading-relaxed pl-7">{sec.content}</p>
                )}
              </div>
            );
          })}
        </div>

        {/* Non-Destructive Formal Amendment Log */}
        <div className="pt-4 border-t border-forest/15 space-y-3">
          <h3 className="font-serif text-xl font-semibold text-forest-ink">
            Non-Destructive Formal Amendment Log ({activeMin.amendments.length})
          </h3>
          {activeMin.amendments.length === 0 ? (
            <p className="text-xs text-forest-ink/60 italic">
              No post-finalisation amendments recorded for this sitting.
            </p>
          ) : (
            <div className="space-y-2">
              {activeMin.amendments.map((am) => (
                <div key={am.id} className="rounded-xl bg-amber-tint/60 border border-amber/35 p-3.5 text-xs space-y-1">
                  <div className="flex items-center justify-between font-bold text-amber-ink">
                    <span>Reference: Section {am.sectionNum}</span>
                    <span className="tabular-nums">{am.date} · {am.author}</span>
                  </div>
                  <p className="text-forest-ink/85">{am.note}</p>
                </div>
              ))}
            </div>
          )}
        </div>
        </div>
      )}

      {/* Draft New 13-Section Minutes Composer Modal */}
      <ModalDialog
        open={composeOpen}
        onClose={() => setComposeOpen(false)}
        title="Draft New 13-Section Official Minutes"
        subtitle="Automatically binds the sitting reference and live quorum attendance snapshot into all 13 statutory sections."
      >
        <form onSubmit={handleCreateDraft} className="space-y-4">
          {!canDraftOrLock && (
            <div className="rounded-xl bg-amber-tint border border-amber/40 p-3 text-xs text-forest-ink flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 text-amber-ink shrink-0 mt-0.5" />
              <span>
                <strong>Minutes Authority Guard:</strong> Only Secretary (Grace M.) or Chairperson (David N.) may initiate official minutes. Submitting as {activePersona.shortName} will be blocked.
              </span>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold uppercase text-forest-ink/70 mb-1">
              Linked Circle Sitting (Preserves Date &amp; Quorum Snapshot) *
            </label>
            <select
              required
              value={composeMeetingId}
              onChange={(e) => setComposeMeetingId(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-ivory border border-forest/20 text-sm"
            >
              {circleMeetings.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.date} — {m.title} ({m.attendeesCheckedIn.length}/{m.totalEligible} checked in)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-forest-ink/70 mb-1">
              Opening Remarks &amp; Conflict Disclosures (Section 03 Seed)
            </label>
            <textarea
              rows={3}
              value={composeOpening}
              onChange={(e) => setComposeOpening(e.target.value)}
              placeholder="e.g. Sitting convened on time at 10:00 EAT. Zero pecuniary conflicts declared."
              className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-forest/20 text-sm"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setComposeOpen(false)}
              className="px-4 py-2 rounded-xl border border-forest/20 text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-forest text-paper text-xs font-semibold cursor-pointer"
            >
              Generate 13-Section Draft
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* Add Formal Amendment Modal */}
      {activeMin && (
        <ModalDialog
          open={amendOpen}
          onClose={() => setAmendOpen(false)}
          title="Log Formal Minutes Amendment"
          subtitle="Appends transparently without modifying the locked 13-section original."
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!amendNote.trim()) return;
              addMinutesAmendment(activeMin.id, Number(amendSection), amendNote.trim());
              setAmendNote('');
              setAmendOpen(false);
            }}
            className="space-y-4"
          >
            <div>
              <label className="block text-xs font-bold uppercase text-forest-ink/70 mb-1">Referenced Section (1–13)</label>
              <select
                value={amendSection}
                onChange={(e) => setAmendSection(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-ivory border border-forest/20 text-sm"
              >
                {activeMin.sections.map((s) => (
                  <option key={s.num} value={s.num}>Section {s.num}: {s.title}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-forest-ink/70 mb-1">Clarification / Correction Note *</label>
              <textarea
                required
                rows={3}
                value={amendNote}
                onChange={(e) => setAmendNote(e.target.value)}
                placeholder="e.g. Corrected bank reference suffix from 4411 to 4412 per audited statement."
                className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-forest/20 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setAmendOpen(false)} className="px-4 py-2 rounded-xl border border-forest/20 text-sm font-semibold cursor-pointer">
                Cancel
              </button>
              <button type="submit" className="px-5 py-2 rounded-xl bg-forest text-paper text-sm font-semibold cursor-pointer">
                Append Formal Amendment
              </button>
            </div>
          </form>
        </ModalDialog>
      )}

      {/* Stage 5A: AGM Archive Pack Print / JSON Studio Modal */}
      <ModalDialog
        open={archiveOpen}
        onClose={() => setArchiveOpen(false)}
        title="AGM Archive Pack Studio (Demonstration Export)"
        subtitle="Assemble locked minutes, quorum roll, reconciled ledger summary, resolutions & adopted constitution into a watermarked browser-local dossier."
      >
        <div className="space-y-4">
          <div className="rounded-xl bg-amber-tint/75 border border-amber/40 px-3.5 py-2.5 text-xs text-forest-ink flex items-start gap-2">
            <ShieldAlert className="w-4 h-4 text-amber-ink shrink-0 mt-0.5" />
            <span>
              <strong>Demonstration Watermark Enforced:</strong> Every exported PDF print view and JSON archive pack is permanently stamped{' '}
              <strong className="font-mono">NON-AUTHORITATIVE DEMONSTRATION DOCUMENT — NOT AN OFFICIAL FILING</strong>.
            </span>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-forest-ink/70 mb-1">
              Target Sitting for Pack Header
            </label>
            <select
              value={archiveMeetingId}
              onChange={(e) => setArchiveMeetingId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-ivory border border-forest/20 text-xs"
            >
              {circleMeetings.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.date} — {m.title}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-bold uppercase text-forest-ink/70">Select Exhibits to Include</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              {(
                [
                  { key: 'includeLockedMinutes', label: '13-Section Locked Minutes' },
                  { key: 'includeAttendanceRoll', label: 'Attendance & Quorum Roll' },
                  { key: 'includeReconciledLedger', label: 'Non-Custodial Reconciled Ledger' },
                  { key: 'includeResolutionsEvidence', label: 'Passed Resolutions & Evidence' },
                  { key: 'includeAdoptedConstitution', label: 'Formally Adopted Constitution' },
                ] as const
              ).map((item) => (
                <label
                  key={item.key}
                  className="flex items-center gap-2 p-2.5 rounded-xl bg-ivory border border-forest/15 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={exhibits[item.key]}
                    onChange={(e) =>
                      setExhibits((prev) => ({ ...prev, [item.key]: e.target.checked }))
                    }
                    className="w-4 h-4 accent-forest cursor-pointer"
                  />
                  <span className="font-medium text-forest-ink">{item.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <span className="text-[11px] text-forest-ink/60">
              Client-side browser assembly · Zero server PDF costs (Spark free-tier friendly)
            </span>
            <button
              type="button"
              disabled={assemblingPack}
              onClick={handleAssemblePack}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-forest text-paper text-xs font-bold hover:bg-forest-mid disabled:opacity-50 cursor-pointer"
            >
              <Archive className="w-3.5 h-3.5 text-amber" />
              {assemblingPack ? 'Assembling...' : 'Assemble Demonstration Pack'}
            </button>
          </div>

          {generatedPack && (
            <div className="rounded-2xl border-2 border-dashed border-amber/60 bg-paper p-4 space-y-3">
              <div className="rounded-lg bg-amber-tint px-3 py-1.5 text-[10.5px] font-mono font-bold text-amber-ink text-center tracking-wide">
                {generatedPack.watermark}
              </div>
              <div className="flex flex-wrap items-start justify-between gap-2 text-xs">
                <div>
                  <div className="font-serif text-lg font-semibold text-forest-ink">
                    {generatedPack.circleName} — AGM Archive Dossier
                  </div>
                  <div className="text-forest-ink/70">
                    Sitting: <strong>{generatedPack.sittingLabel}</strong> · Charter{' '}
                    <span className="font-mono font-semibold">{generatedPack.ruleVersion}</span>
                  </div>
                </div>
                <div className="text-right font-mono text-[10.5px] text-forest">
                  <div>Pack ID: {generatedPack.packId}</div>
                  <div>Checksum: {generatedPack.integrityChecksumPreview}</div>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
                <div className="rounded-lg bg-ivory p-2 border border-forest/10">
                  <div className="text-[10px] text-forest-ink/60">Locked Minutes</div>
                  <div className="font-bold tabular-nums text-forest">{generatedPack.summary.lockedMinutesCount}</div>
                </div>
                <div className="rounded-lg bg-ivory p-2 border border-forest/10">
                  <div className="text-[10px] text-forest-ink/60">Reconciled Rows</div>
                  <div className="font-bold tabular-nums text-forest">{generatedPack.summary.reconciledEntriesCount}</div>
                </div>
                <div className="rounded-lg bg-ivory p-2 border border-forest/10">
                  <div className="text-[10px] text-forest-ink/60">Reconciled KES</div>
                  <div className="font-bold tabular-nums text-forest">{formatKES(generatedPack.summary.reconciledTotalKES)}</div>
                </div>
                <div className="rounded-lg bg-ivory p-2 border border-forest/10">
                  <div className="text-[10px] text-forest-ink/60">Resolutions</div>
                  <div className="font-bold tabular-nums text-forest">{generatedPack.summary.resolutionsCount}</div>
                </div>
                <div className="rounded-lg bg-ivory p-2 border border-forest/10">
                  <div className="text-[10px] text-forest-ink/60">Adopted Clauses</div>
                  <div className="font-bold tabular-nums text-forest">{generatedPack.summary.adoptedClauseCount}</div>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5 text-[11px]">
                {generatedPack.exhibitsIncluded.map((ex) => (
                  <span
                    key={ex}
                    className="px-2 py-0.5 rounded bg-forest-tint text-forest font-semibold"
                  >
                    ✓ {ex}
                  </span>
                ))}
              </div>

              <div className="flex flex-wrap justify-end gap-2 pt-2 border-t border-forest/10">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-forest/25 bg-ivory text-forest-ink text-xs font-bold hover:border-forest cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print / Save PDF
                </button>
                <button
                  type="button"
                  onClick={handleDownloadPackJson}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-forest text-paper text-xs font-bold hover:bg-forest-mid cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-amber" />
                  Download JSON Archive
                </button>
              </div>
            </div>
          )}
        </div>
      </ModalDialog>
    </PageMotionShell>
  );
}

const CONSTITUTIONAL_PERMISSION_ROWS: { key: PersonaPermissionKey; label: string; scope: string }[] = [
  { key: 'canScheduleMeetings', label: 'Schedule / Postpone Sittings', scope: 'Meetings & Agendas' },
  { key: 'canManageAttendance', label: 'Verify Attendance & Quorum Roll', scope: 'Meetings' },
  { key: 'canReviewProposals', label: 'Advance Proposal Lifecycle', scope: 'Proposals' },
  { key: 'canModerateDiscussion', label: 'Pin & Moderate Deliberations', scope: 'Proposals' },
  { key: 'canCloseVotes', label: 'Close & Validate Formal Votes', scope: 'Votes & Decisions' },
  { key: 'canManageElections', label: 'Create Elections, Vet & Publish Tallies', scope: 'Independent Election Admin' },
  { key: 'canFinaliseMinutes', label: 'Draft, Finalise & Amend Minutes', scope: '13-Section Minutes' },
  { key: 'canEditGovRules', label: 'Publish Versioned Rule Sets', scope: 'Governance Admin' },
  { key: 'canReconcileMoney', label: 'Reconcile External Declarations', scope: 'Non-Custodial Treasury' },
  { key: 'canReviewWelfare', label: 'Review Confidential Welfare Cases', scope: 'Welfare Desk' },
];

const CLAUSE_CATEGORIES: ConstitutionClauseCategory[] = [
  'Membership & Quorum',
  'Non-Custodial Treasury',
  'Loans & Guarantors',
  'Welfare Solidarity',
  'Elections & Officers',
  'Disputes & Dissolution',
];

