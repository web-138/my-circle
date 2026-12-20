import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Ban,
  CheckCircle2,
  ClipboardCheck,
  Clock3,
  EyeOff,
  FileSpreadsheet,
  FolderKanban,
  HeartHandshake,
  KeyRound,
  Landmark,
  Lock,
  PhoneCall,
  Plus,
  RotateCcw,
  Scale,
  ShieldAlert,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PERSONAS } from '../../data/seedData';
import {
  AnimatedProgressBar,
  PageMotionShell,
  SlidingTabBar,
  SpotlightTiltCard,
  TactileCard,
} from '../../components/ui/MotionPrimitives';
import {
  DemoBoundaryNotice,
  formatKES,
  IntegrityBadge,
  MetricStrip,
  ModalDialog,
  SlideDrawer,
  StatusBadge,
} from '../../components/ui/Primitives';
import { CeremonialBackdropSVG } from '../../components/ui/EditorialArt';
import { CircleInviteRole, GoalProjectItem, StatementMatchStage } from '../../types/mycircle';
import { hasCircleCapability } from '../../utils/permissions';
import {
  canIssuerAssignRole,
  canPersonaIssueAnyInvite,
  getEffectiveCircleRoles,
} from '../../services/governanceGuards';
import {
  SAMPLE_BANK_EFT_CSV,
  SAMPLE_MPESA_PAYBILL_CSV,
  SAMPLE_MPESA_SMS_PASTE,
} from '../../services/repositories/statementParser';

function CircleSectionHeader({
  sectionTitle,
  compact = false,
}: {
  sectionTitle: string;
  compact?: boolean;
}) {
  const { state, activePersona, enterMemberWorkspace, openCircleWorkspace } = useApp();
  const circle = state.circles.find((c) => c.id === state.activeCircleId) ?? state.circles[0];
  const dynamicRoles = getEffectiveCircleRoles(state, activePersona.id, circle.id);
  const myRoles = dynamicRoles;

  return (
    <div className="space-y-3">
      <nav aria-label="Breadcrumb" className="text-xs font-medium text-forest-ink/60 flex items-center gap-2 flex-wrap">
        <button
          type="button"
          onClick={() => enterMemberWorkspace('home')}
          className="text-forest hover:underline cursor-pointer"
        >
          Personal Home
        </button>
        <span aria-hidden="true">/</span>
        <button
          type="button"
          onClick={() => openCircleWorkspace(circle.id, 'overview')}
          className="text-forest hover:underline cursor-pointer"
        >
          {circle.name}
        </button>
        <span aria-hidden="true">/</span>
        <span className="font-semibold text-forest-ink">{sectionTitle}</span>
      </nav>
      {!compact && (
        <div className="mc-card-forest rounded-2xl px-5 py-4 text-paper flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-amber/20 border border-amber/50 text-amber font-serif font-bold text-sm flex items-center justify-center shrink-0">
              {circle.name.split(' ').map((w) => w[0]).join('').slice(0, 3).toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-paper/80">{circle.name}</span>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-amber/25 text-[#E2BA78]">
                  Role: {myRoles.length ? myRoles.join(' · ') : 'No assigned role'}
                </span>
                {circle.status === 'Archived' && <StatusBadge tone="neutral">Archived</StatusBadge>}
              </div>
              <h2 className="font-serif text-lg sm:text-xl font-medium text-paper">
                {circle.name} — {sectionTitle}
              </h2>
            </div>
          </div>
          <StatusBadge tone={circle.status === 'Archived' ? 'neutral' : 'approved'}>{circle.ruleVersion}</StatusBadge>
        </div>
      )}
    </div>
  );
}


export function CircleDisputesView() {
  const {
    state,
    activePersona,
    submitDispute,
    updateMediationStage,
    toggleMediationChecklistItem,
    addNeutralMediationNote,
    isWriteBlocked,
  } = useApp();
  const circle = state.circles.find((c) => c.id === state.activeCircleId) ?? state.circles[0];
  const circleRoles = getEffectiveCircleRoles(state, activePersona.id, circle.id);
  const disputes = state.disputes.filter((d) => d.circleId === circle.id);
  const dossiers = state.mediationDossiers.filter((d) => d.circleId === circle.id);

  const [portalTab, setPortalTab] = useState<'desk' | 'mediation'>('desk');
  const [openModal, setOpenModal] = useState(false);
  const [topic, setTopic] = useState('');
  const [summary, setSummary] = useState('');
  const [noteByDossier, setNoteByDossier] = useState<Record<string, string>>({});
  const [busyDossierId, setBusyDossierId] = useState<string | null>(null);

  const MEDIATION_STAGES = [
    'Intake',
    'Voluntary Mediation',
    'Neutral Panel Review',
    'Settled / Closed',
  ] as const;

  const canFacilitate = hasCircleCapability(circleRoles, 'circle:disputes:review', circle);

  return (
    <PageMotionShell motionKey={`circle-disp-${circle.id}`} combo="rise" className="space-y-6">
      <CircleSectionHeader sectionTitle="Dispute Resolution & Mediation" />
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-forest-ink">Neutral Dispute &amp; Voluntary Mediation</h1>
          <p className="text-sm text-forest-ink/70 mt-1">
            Structured, confidential mediation desk with anonymized case dossiers before formal constitutional escalation.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <SlidingTabBar
            layoutGroup="disputes-portal"
            active={portalTab}
            onChange={setPortalTab}
            tabs={[
              { id: 'desk', label: `Dispute Desk (${disputes.length})` },
              { id: 'mediation', label: `Neutral Mediation Portal (${dossiers.length})` },
            ]}
          />
          <button
            disabled={isWriteBlocked}
            onClick={() => setOpenModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-forest text-paper text-xs font-bold disabled:opacity-50 cursor-pointer"
          >
            <Scale className="w-3.5 h-3.5" /> File Neutral Inquiry
          </button>
        </div>
      </div>

      {portalTab === 'desk' ? (
        <div className="space-y-4">
          {disputes.map((d) => (
            <div key={d.id} className="mc-card rounded-2xl p-5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-forest">{d.reference}</span>
                  <StatusBadge tone={d.stage === 'Resolved' ? 'approved' : 'amber'}>{d.stage}</StatusBadge>
                </div>
                <span className="text-xs text-forest-ink/60">Filed {d.filedAt}</span>
              </div>
              <h3 className="font-serif text-xl font-semibold text-forest-ink">{d.topic}</h3>
              <p className="text-sm text-forest-ink/80">{d.summary}</p>
              <p className="text-xs text-forest-ink/65 pt-2 border-t border-forest/10">
                Neutral Mediator: <strong>{d.mediator}</strong>
              </p>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-5">
          {/* Mandatory Legal & Accreditation Boundary Disclaimer (Safeguard 4) */}
          <div className="rounded-2xl bg-amber-tint/75 border border-amber/40 px-4 py-3 text-xs text-forest-ink flex items-start gap-2.5">
            <ShieldAlert className="w-4 h-4 text-amber-ink shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong>Simulated Neutral Mediation Demonstration:</strong> This portal demonstrates anonymized case-file organization and voluntary facilitator tracking only.{' '}
              <strong>It does not establish independent mediator accreditation, statutory arbitration standing, or legally binding authority under Kenyan law.</strong>
            </p>
          </div>

          {dossiers.length === 0 ? (
            <div className="mc-card rounded-2xl p-6 text-xs text-forest-ink/70">
              No anonymized mediation dossiers exist for {circle.name} yet.
            </div>
          ) : (
            <div className="space-y-5">
              {dossiers.map((dos) => {
                const currentIdx = MEDIATION_STAGES.indexOf(dos.stage);
                const nextStage =
                  currentIdx >= 0 && currentIdx < MEDIATION_STAGES.length - 1
                    ? MEDIATION_STAGES[currentIdx + 1]
                    : null;
                const noteDraft = noteByDossier[dos.id] ?? '';

                return (
                  <div key={dos.id} className="mc-card rounded-2xl p-5 sm:p-6 space-y-4">
                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-3 pb-3 border-b border-forest/10">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-bold text-forest bg-forest-tint px-2 py-0.5 rounded">
                            {dos.caseCode}
                          </span>
                          <StatusBadge tone={dos.stage === 'Settled / Closed' ? 'approved' : 'amber'}>
                            {dos.stage}
                          </StatusBadge>
                          <StatusBadge tone="neutral">{dos.linkedClauseRef}</StatusBadge>
                        </div>
                        <h3 className="font-serif text-xl font-semibold text-forest-ink">
                          {dos.partyAAlias} <span className="text-forest-ink/45 font-sans text-sm">vs.</span> {dos.partyBAlias}
                        </h3>
                        <p className="text-xs text-forest-ink/65">
                          Parties masked by alias inside neutral review workspace. Sequential stage progression enforced.
                        </p>
                      </div>

                      {nextStage && (
                        <button
                          type="button"
                          disabled={isWriteBlocked || busyDossierId === dos.id}
                          onClick={async () => {
                            setBusyDossierId(dos.id);
                            await updateMediationStage(
                              dos.id,
                              nextStage,
                              `Advanced sequentially to ${nextStage} by ${activePersona.name}.`
                            );
                            setBusyDossierId(null);
                          }}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-forest text-paper text-xs font-bold hover:bg-forest-mid disabled:opacity-50 self-start cursor-pointer"
                        >
                          Advance to {nextStage} <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    {/* Sequential Stage Progress Track */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                      {MEDIATION_STAGES.map((st, idx) => {
                        const isCurrent = idx === currentIdx;
                        const isDone = idx < currentIdx;
                        return (
                          <div
                            key={st}
                            className={`rounded-xl px-3 py-2 border font-semibold ${
                              isCurrent
                                ? 'bg-forest text-paper border-forest'
                                : isDone
                                ? 'bg-status-approved-bg text-status-approved-ink border-status-approved-ink/20'
                                : 'bg-ivory text-forest-ink/55 border-forest/10'
                            }`}
                          >
                            {idx + 1}. {st}
                          </div>
                        );
                      })}
                    </div>

                    {/* Evidence Checklist */}
                    <div className="space-y-2">
                      <div className="text-xs font-bold uppercase tracking-wider text-forest-ink/70">
                        Anonymized Evidence Checklist
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {dos.evidenceChecklist.map((item) => (
                          <label
                            key={item.id}
                            className="flex items-start gap-2.5 p-3 rounded-xl bg-ivory border border-forest/12 text-xs cursor-pointer"
                          >
                            <input
                              type="checkbox"
                              disabled={isWriteBlocked || busyDossierId === dos.id}
                              checked={item.verified}
                              onChange={async () => {
                                setBusyDossierId(dos.id);
                                await toggleMediationChecklistItem(dos.id, item.id);
                                setBusyDossierId(null);
                              }}
                              className="mt-0.5 w-4 h-4 accent-forest cursor-pointer"
                            />
                            <span className={item.verified ? 'text-forest font-semibold' : 'text-forest-ink/80'}>
                              {item.label}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>

                    {/* Neutral Facilitator Notes */}
                    <div className="space-y-2.5 pt-2 border-t border-forest/10">
                      <div className="text-xs font-bold uppercase tracking-wider text-forest-ink/70">
                        Neutral Facilitator Log ({dos.neutralNotes.length})
                      </div>
                      <div className="space-y-2">
                        {dos.neutralNotes.map((n) => (
                          <div key={n.id} className="rounded-xl bg-ivory p-3 border border-forest/10 text-xs space-y-1">
                            <div className="flex justify-between text-[11px] font-bold text-forest">
                              <span>{n.author}</span>
                              <span className="font-mono text-forest-ink/55">{n.timestamp}</span>
                            </div>
                            <p className="text-forest-ink/85">{n.body}</p>
                          </div>
                        ))}
                      </div>

                      <form
                        onSubmit={async (e) => {
                          e.preventDefault();
                          if (!noteDraft.trim()) return;
                          setBusyDossierId(dos.id);
                          const ok = await addNeutralMediationNote(dos.id, noteDraft.trim());
                          if (ok) {
                            setNoteByDossier((prev) => ({ ...prev, [dos.id]: '' }));
                          }
                          setBusyDossierId(null);
                        }}
                        className="flex flex-col sm:flex-row gap-2 pt-1"
                      >
                        <input
                          disabled={isWriteBlocked}
                          value={noteDraft}
                          onChange={(e) =>
                            setNoteByDossier((prev) => ({ ...prev, [dos.id]: e.target.value }))
                          }
                          placeholder={
                            canFacilitate
                              ? 'Append neutral facilitator summary note...'
                              : 'Switch to an Officer persona (David N., Grace M., Sarah W.) to append notes...'
                          }
                          className="flex-1 px-3 py-2 rounded-xl bg-ivory border border-forest/20 text-xs"
                        />
                        <button
                          type="submit"
                          disabled={isWriteBlocked || busyDossierId === dos.id || !noteDraft.trim()}
                          className="px-4 py-2 rounded-xl bg-forest text-paper text-xs font-bold hover:bg-forest-mid disabled:opacity-45 shrink-0 cursor-pointer"
                        >
                          Append Neutral Note
                        </button>
                      </form>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      <ModalDialog
        open={openModal}
        onClose={() => setOpenModal(false)}
        title="Neutral Dispute Intake"
        subtitle="Voluntary mediation keeps sensitive disagreements off general channels."
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!topic.trim() || !summary.trim()) return;
            submitDispute({ circleId: circle.id, topic: topic.trim(), summary: summary.trim() });
            setTopic('');
            setSummary('');
            setOpenModal(false);
          }}
          className="space-y-4"
        >
          <div>
            <label className="block text-xs font-bold uppercase text-forest-ink/70 mb-1">Topic / Rule Clause *</label>
            <input
              required
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. Clarification on proxy notice window"
              className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-forest/20 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-forest-ink/70 mb-1">Neutral Summary *</label>
            <textarea
              required
              rows={4}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Describe the concern neutrally for voluntary mediation review..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-forest/20 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setOpenModal(false)} className="px-4 py-2 rounded-xl border border-forest/20 text-sm font-semibold cursor-pointer">
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-forest text-paper text-sm font-semibold cursor-pointer">
              Submit Confidentially
            </button>
          </div>
        </form>
      </ModalDialog>
    </PageMotionShell>
  );
}

const INVITE_ROLE_OPTIONS: CircleInviteRole[] = [
  'Voting Member',
  'Committee Member',
  'Secretary',
  'Treasurer',
  'Welfare Officer',
];

