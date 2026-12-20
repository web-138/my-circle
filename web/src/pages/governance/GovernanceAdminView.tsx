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


export function GovernanceAdminView() {
  const {
    state,
    activePersona,
    publishNewRuleVersion,
    applyConstitutionTemplate,
    saveConstitutionDraftClause,
    updateConstitutionNoticePolicy,
    adoptConstitutionVersion,
    setPersona,
    openGovernanceSuite,
    isWriteBlocked,
  } = useApp();

  const circle = state.circles.find((c) => c.id === state.activeCircleId) ?? state.circles[0];
  const ruleSet = state.ruleSets[circle.id];
  const constitution = ensureCircleConstitution(state, circle.id);
  const circleRoles = getEffectiveCircleRoles(state, activePersona.id, circle.id);
  const authorized =
    hasCircleCapability(circleRoles, 'circle:governance:manage', circle) &&
    state.systemState !== 'restricted';

  const [quorumPct, setQuorumPct] = useState(String(ruleSet?.quorumPercent ?? 60));
  const [thresholdKES, setThresholdKES] = useState(String(ruleSet?.secretBallotThresholdKES ?? 500000));
  const [summary, setSummary] = useState('');

  // Stage 4: Constitution Studio state
  const [studioMode, setStudioMode] = useState<'draft' | 'compare' | 'archive'>('draft');
  const [selectedArchiveVer, setSelectedArchiveVer] = useState<string>(constitution.activeVersion);
  const [noticeDaysDraft, setNoticeDaysDraft] = useState<string>(String(constitution.draftNoticeDays));
  const [frameworkDraft, setFrameworkDraft] = useState<string>(constitution.draftFrameworkLabel);
  const [adoptionNote, setAdoptionNote] = useState('');
  const [editingClauseId, setEditingClauseId] = useState<string | null>(null);
  const [clauseArtNum, setClauseArtNum] = useState('');
  const [clauseTitle, setClauseTitle] = useState('');
  const [clauseCat, setClauseCat] = useState<ConstitutionClauseCategory>('Membership & Quorum');
  const [clauseBody, setClauseBody] = useState('');
  const [addingClause, setAddingClause] = useState(false);
  const [busyConst, setBusyConst] = useState(false);

  const activeAdoptedSnapshot =
    constitution.adoptedHistory.find((h) => h.version === constitution.activeVersion) ??
    constitution.adoptedHistory[0];
  const inspectedArchiveSnapshot =
    constitution.adoptedHistory.find((h) => h.version === selectedArchiveVer) ??
    activeAdoptedSnapshot;

  const startEditClause = (cl: ConstitutionClause) => {
    setAddingClause(false);
    setEditingClauseId(cl.id);
    setClauseArtNum(cl.articleNumber);
    setClauseTitle(cl.title);
    setClauseCat(cl.category);
    setClauseBody(cl.body);
  };

  const startAddClause = () => {
    setEditingClauseId(null);
    setAddingClause(true);
    setClauseArtNum(`Article ${constitution.draftClauses.length + 1}`);
    setClauseTitle('');
    setClauseCat('Membership & Quorum');
    setClauseBody('');
  };

  const handleSaveClause = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clauseTitle.trim() || !clauseBody.trim()) return;
    setBusyConst(true);
    const ok = await saveConstitutionDraftClause(circle.id, {
      id: editingClauseId ?? `cl-${Date.now()}`,
      articleNumber: clauseArtNum.trim() || `Article ${constitution.draftClauses.length + 1}`,
      title: clauseTitle.trim(),
      category: clauseCat,
      body: clauseBody.trim(),
    });
    if (ok) {
      setEditingClauseId(null);
      setAddingClause(false);
    }
    setBusyConst(false);
  };

  const handleSaveNoticePolicy = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusyConst(true);
    await updateConstitutionNoticePolicy(
      circle.id,
      Number(noticeDaysDraft) || 14,
      frameworkDraft.trim() || 'Kenyan Registered Chama Charter'
    );
    setBusyConst(false);
  };

  const handleAdoptConstitution = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adoptionNote.trim()) return;
    setBusyConst(true);
    const ok = await adoptConstitutionVersion(circle.id, adoptionNote.trim());
    if (ok) {
      setAdoptionNote('');
      setStudioMode('archive');
    }
    setBusyConst(false);
  };

  const allPersonas = Object.values(PERSONAS);

  return (
    <PageMotionShell motionKey={`gov-admin-${circle.id}`} combo="deckLift" className="space-y-6">
      <div>
        <div className="flex flex-wrap items-center gap-2 mb-1">
          <StatusBadge tone={authorized ? 'forest' : 'amber'}>
            {authorized ? 'Authorized Officer Console' : 'Transparent Constitutional Read-Only View'}
          </StatusBadge>
          {ruleSet && <StatusBadge tone="amber">{ruleSet.version}</StatusBadge>}
        </div>
        <h1 className="font-serif text-3xl font-semibold text-forest-ink">
          Governance Admin, Role Matrix &amp; Office Assignments
        </h1>
        <p className="text-sm text-forest-ink/70 mt-1">
          Inspect the 10-permission × 5-persona constitutional charter alongside actual circle-specific office assignments. Rule mutations remain strictly role-gated.
        </p>
      </div>

      {/* Safeguard 5: RBAC Clarity — Constitutional Permissions vs Circle-Specific Office Assignments */}
      <section className="mc-card rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-forest flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-ink" />
              RBAC Charter Transparency (10 Permissions × 5 Personas)
            </div>
            <h2 className="font-serif text-xl sm:text-2xl font-semibold text-forest-ink mt-0.5">
              Constitutional Permissions Matrix vs. Circle Office Assignments
            </h2>
          </div>
          <IntegrityBadge classification="Demonstrated Concept" label="Demo Switcher ≠ Auth" />
        </div>

        {/* Explicit Authentication Boundary Disclaimer (Safeguard 5) */}
        <div className="rounded-xl bg-amber-tint/70 border border-amber/35 px-4 py-3 text-xs text-forest-ink flex items-start gap-2.5">
          <ShieldAlert className="w-4 h-4 text-amber-ink shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong>Authentication Boundary Notice:</strong> Switching personas below or in the top Demo Bar is strictly a{' '}
            <strong>demonstration convenience</strong> for evaluating role boundaries—never an authentication substitute. In production, circle office assignments and constitutional claims are cryptographically issued by an authoritative identity server.
          </p>
        </div>

        {/* Part A: Circle-Specific Office Assignments (Separate from global constitutional matrix) */}
        <div className="space-y-2.5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-forest flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5" />
            1. Actual Circle-Specific Office Assignments in {circle.name}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
            {allPersonas.map((p) => {
              const circleRoles = getEffectiveCircleRoles(state, p.id, circle.id);
              const isCurrent = p.id === state.activePersonaId;
              return (
                <div
                  key={p.id}
                  className={`rounded-xl p-3 border flex flex-col justify-between gap-2 ${
                    isCurrent
                      ? 'bg-forest text-paper border-forest'
                      : 'bg-ivory border-forest/15 text-forest-ink'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-bold text-xs">{p.shortName}</span>
                      {isCurrent && (
                        <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-amber text-forest-ink">
                          Active
                        </span>
                      )}
                    </div>
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {(circleRoles.length ? circleRoles : ['No Active Office']).map((r) => (
                        <span
                          key={r}
                          className={`text-[10.5px] font-semibold px-1.5 py-0.5 rounded ${
                            isCurrent
                              ? 'bg-paper/15 text-paper'
                              : 'bg-paper border border-forest/12 text-forest-ink'
                          }`}
                        >
                          {r}
                        </span>
                      ))}
                    </div>
                  </div>
                  {!isCurrent && (
                    <button
                      type="button"
                      onClick={() => setPersona(p.id)}
                      className="text-[11px] font-bold text-forest hover:underline text-left cursor-pointer"
                    >
                      Test as {p.shortName} →
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Part B: 10-Permission × 5-Persona Constitutional Permissions Matrix */}
        <div className="space-y-2.5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-forest">
            2. Constitutional Permissions Matrix (10 Guarded Capabilities × 5 Personas)
          </h3>
          <div className="overflow-x-auto rounded-xl border border-forest/15">
            <table className="w-full text-left border-collapse text-xs min-w-[660px]">
              <thead>
                <tr className="bg-ivory border-b border-forest/15">
                  <th className="py-2.5 px-3 font-bold text-forest-ink">Constitutional Capability</th>
                  {allPersonas.map((p) => (
                    <th
                      key={p.id}
                      className={`py-2.5 px-2.5 text-center font-bold ${
                        p.id === state.activePersonaId ? 'bg-forest text-paper' : 'text-forest-ink'
                      }`}
                    >
                      <div>{p.shortName}</div>
                      <div
                        className={`text-[10px] font-normal ${
                          p.id === state.activePersonaId ? 'text-amber' : 'text-forest-ink/60'
                        }`}
                      >
                        {p.rolesByCircle.kbc[0]}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-forest/10 bg-paper">
                {CONSTITUTIONAL_PERMISSION_ROWS.map((row) => (
                  <tr key={row.key} className="hover:bg-ivory/50">
                    <td className="py-2.5 px-3">
                      <div className="font-semibold text-forest-ink">{row.label}</div>
                      <div className="text-[10.5px] text-forest-ink/55 font-mono">
                        {row.key} · {row.scope}
                      </div>
                    </td>
                    {allPersonas.map((p) => {
                      const allowed = p.permissions[row.key];
                      return (
                        <td
                          key={p.id}
                          className={`py-2.5 px-2.5 text-center ${
                            p.id === state.activePersonaId ? 'bg-forest-tint/35' : ''
                          }`}
                        >
                          {allowed ? (
                            <span
                              className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-emerald-100 text-emerald-800 font-bold"
                              title={`${p.shortName} holds ${row.key}`}
                            >
                              ✓
                            </span>
                          ) : (
                            <span
                              className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-ivory text-forest-ink/35 font-semibold"
                              title={`${p.shortName} does not hold ${row.key}`}
                            >
                              —
                            </span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Role-Gated Constitutional Rule Mutation Gate */}
      {!authorized ? (
        <div className="mc-card rounded-2xl p-6 border border-amber/40 bg-amber-tint/35 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-serif text-xl font-semibold text-forest-ink flex items-center gap-2">
              <Lock className="w-5 h-5 text-amber-ink" />
              Rule Publishing Locked for {activePersona.shortName}
            </h2>
            <p className="text-xs sm:text-sm text-forest-ink/80">
              {state.systemState === 'restricted'
                ? 'Restricted Route Test Mode is active — verifying unauthorized personas cannot mutate constitutional rules.'
                : `${activePersona.name} can transparently audit the 10 × 5 Role Matrix above, but constitutional rule edits require Chairperson (David N.) or Election/Committee Admin (Sarah W.).`}
            </p>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            <button
              onClick={() => setPersona('david')}
              className="px-3.5 py-2 rounded-xl bg-forest text-paper text-xs font-bold cursor-pointer"
            >
              Switch to Chairperson (David N.)
            </button>
            <button
              onClick={() => setPersona('sarah')}
              className="px-3.5 py-2 rounded-xl bg-paper border border-forest/20 text-xs font-bold cursor-pointer"
            >
              Switch to Admin (Sarah W.)
            </button>
          </div>
        </div>
      ) : (
        ruleSet && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!summary.trim()) return;
              publishNewRuleVersion(circle.id, Number(quorumPct) || 60, Number(thresholdKES) || 500000, summary.trim());
              setSummary('');
            }}
            className="lg:col-span-6 mc-card rounded-2xl p-6 space-y-4"
          >
            <h2 className="font-serif text-xl font-semibold text-forest-ink">
              Publish New Constitutional Rule Version
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase text-forest-ink/70 mb-1">Quorum Threshold (%)</label>
                <input
                  type="number"
                  min={30}
                  max={95}
                  value={quorumPct}
                  onChange={(e) => setQuorumPct(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-forest/20 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-forest-ink/70 mb-1">Secret Ballot Cap (KES)</label>
                <input
                  type="number"
                  step={50000}
                  value={thresholdKES}
                  onChange={(e) => setThresholdKES(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-forest/20 text-sm tabular-nums"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-forest-ink/70 mb-1">Constitutional Amendment Summary *</label>
              <textarea
                required
                rows={3}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Describe the rule refinement adopted by the circle..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-forest/20 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={isWriteBlocked}
              className="w-full py-2.5 rounded-xl bg-forest text-paper text-sm font-bold hover:bg-forest-mid disabled:opacity-50 cursor-pointer"
            >
              Publish Versioned Rule Update
            </button>
          </form>

          <div className="lg:col-span-6 space-y-4">
            <div className="mc-card rounded-2xl p-6 space-y-3">
              <h2 className="font-serif text-xl font-semibold text-forest-ink">Rule Version Audit Trail</h2>
              <div className="space-y-3">
                {ruleSet.auditTrail.map((a) => (
                  <div key={a.version} className="p-3.5 rounded-xl bg-ivory border border-forest/10 text-xs space-y-1">
                    <div className="flex justify-between font-bold text-forest">
                      <span className="font-mono">{a.version}</span>
                      <span className="tabular-nums text-forest-ink/60">{a.date}</span>
                    </div>
                    <p className="text-forest-ink/85">{a.summary}</p>
                    <p className="text-[11px] text-forest-ink/60">Approved by: {a.approvedBy}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="mc-card rounded-2xl p-5 flex items-center justify-between gap-3">
              <div>
                <h3 className="font-serif text-lg font-semibold inline-flex items-center gap-2">
                  <Archive className="w-4 h-4 text-forest" />
                  Election Admin &amp; Archive Registry
                </h3>
                <p className="text-xs text-forest-ink/70 mt-0.5">
                  Current Secret Ballot Threshold: <strong className="tabular-nums">{formatKES(ruleSet.secretBallotThresholdKES)}</strong> · Notice Window: <strong>{ruleSet.noticeDays} days</strong>
                </p>
              </div>
              <button
                onClick={() => openGovernanceSuite(circle.id, 'votes')}
                className="px-3.5 py-2 rounded-xl bg-forest-tint text-forest text-xs font-bold shrink-0 cursor-pointer"
              >
                Elections <ArrowRight className="w-3.5 h-3.5 inline" />
              </button>
            </div>
          </div>
        </div>
      ))}

      {/* Stage 4: Clause-by-Clause Constitution Studio & Immutable Version Archive (Safeguard 4) */}
      <section className="mc-card rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="text-[11px] font-bold uppercase tracking-wider text-forest flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-amber-ink" />
              Constitution Builder &amp; Immutable Version Archive
            </div>
            <h2 className="font-serif text-xl sm:text-2xl font-semibold text-forest-ink">
              Formally Adopted Charter vs. Working Draft Studio
            </h2>
            <p className="text-xs text-forest-ink/75 max-w-3xl leading-relaxed">
              Draft clause edits and Kenyan baseline templates are strictly staged inside the <strong>Working Draft</strong> and never alter the{' '}
              <strong>Formally Adopted Constitution</strong> ({constitution.activeVersion}) until formally adopted into the append-only version archive.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <StatusBadge tone="approved">Adopted: {constitution.activeVersion}</StatusBadge>
            <StatusBadge tone={constitution.hasUnadoptedDraft ? 'amber' : 'neutral'}>
              {constitution.hasUnadoptedDraft ? 'Unadopted Draft Changes' : 'Draft Matches Adopted'}
            </StatusBadge>
          </div>
        </div>

        {/* Studio Mode Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-forest/10 pb-3">
          <div className="flex flex-wrap gap-1.5 text-xs">
            {(
              [
                { id: 'draft', label: `Working Draft (${constitution.draftClauses.length} Articles)` },
                { id: 'compare', label: 'Compare Draft vs. Adopted (Redline)' },
                { id: 'archive', label: `Immutable Adopted Archive (${constitution.adoptedHistory.length})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStudioMode(tab.id)}
                className={`px-3.5 py-2 rounded-xl font-bold border cursor-pointer ${
                  studioMode === tab.id
                    ? 'bg-forest text-paper border-forest'
                    : 'bg-ivory text-forest-ink border-forest/15'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {authorized && studioMode === 'draft' && (
            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
              <span className="text-forest-ink/60 font-semibold">Stage Kenyan Template:</span>
              {(['chama', 'investment', 'welfare'] as const).map((tpl) => (
                <button
                  key={tpl}
                  type="button"
                  disabled={isWriteBlocked || busyConst}
                  onClick={async () => {
                    setBusyConst(true);
                    await applyConstitutionTemplate(circle.id, tpl);
                    setBusyConst(false);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-ivory border border-forest/20 font-bold text-forest hover:border-forest disabled:opacity-50 cursor-pointer capitalize"
                >
                  {tpl === 'chama' ? 'Chama' : tpl === 'investment' ? 'Investment Club' : 'Welfare Society'}
                </button>
              ))}
            </div>
          )}
        </div>

        {studioMode === 'draft' && (
          <div className="space-y-5">
            {/* Configurable Statutory Sitting Notice Policy (Safeguard 4) */}
            <form
              onSubmit={handleSaveNoticePolicy}
              className="rounded-xl bg-ivory border border-forest/15 p-4 space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-forest">
                    Configurable Sitting Notice Policy (Working Draft)
                  </h3>
                  <p className="text-[11px] text-forest-ink/70 mt-0.5">
                    Statutory notice windows vary across Kenyan Self-Help Groups, Societies Act clubs, and SACCOs. Configure your circle’s required notice period here.
                  </p>
                </div>
                <span className="text-[11px] font-mono font-bold text-forest shrink-0">
                  Adopted: {activeAdoptedSnapshot?.noticeDays ?? ruleSet?.noticeDays ?? 14} days · Draft: {constitution.draftNoticeDays} days
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                <div className="sm:col-span-3">
                  <label className="block text-[11px] font-bold uppercase text-forest-ink/70 mb-1">
                    Notice Window (Days)
                  </label>
                  <input
                    type="number"
                    min={2}
                    max={60}
                    disabled={!authorized || isWriteBlocked}
                    value={noticeDaysDraft}
                    onChange={(e) => setNoticeDaysDraft(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-paper border border-forest/20 text-xs tabular-nums"
                  />
                </div>
                <div className="sm:col-span-6">
                  <label className="block text-[11px] font-bold uppercase text-forest-ink/70 mb-1">
                    Legal / Constitutional Framework Label
                  </label>
                  <input
                    disabled={!authorized || isWriteBlocked}
                    value={frameworkDraft}
                    onChange={(e) => setFrameworkDraft(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-paper border border-forest/20 text-xs"
                  />
                </div>
                <div className="sm:col-span-3">
                  <button
                    type="submit"
                    disabled={!authorized || isWriteBlocked || busyConst}
                    className="w-full px-3.5 py-2 rounded-xl bg-forest text-paper text-xs font-bold hover:bg-forest-mid disabled:opacity-45 cursor-pointer"
                  >
                    Stage Notice Policy
                  </button>
                </div>
              </div>
            </form>

            {/* Draft Clauses List */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-forest-ink/70">
                  Working Draft Articles ({constitution.draftClauses.length})
                </h3>
                {authorized && (
                  <button
                    type="button"
                    disabled={isWriteBlocked}
                    onClick={startAddClause}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-forest-tint text-forest text-xs font-bold hover:bg-forest hover:text-paper disabled:opacity-45 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Draft Article
                  </button>
                )}
              </div>

              {(addingClause || editingClauseId) && authorized && (
                <form
                  onSubmit={handleSaveClause}
                  className="rounded-xl bg-amber-tint/45 border border-amber/40 p-4 space-y-3"
                >
                  <div className="text-xs font-bold text-amber-ink uppercase">
                    {editingClauseId ? 'Edit Working Draft Clause' : 'Add New Working Draft Article'}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      required
                      value={clauseArtNum}
                      onChange={(e) => setClauseArtNum(e.target.value)}
                      placeholder="Article VII"
                      className="px-3 py-2 rounded-xl bg-paper border border-forest/20 text-xs font-mono"
                    />
                    <input
                      required
                      value={clauseTitle}
                      onChange={(e) => setClauseTitle(e.target.value)}
                      placeholder="Clause Title"
                      className="px-3 py-2 rounded-xl bg-paper border border-forest/20 text-xs"
                    />
                    <select
                      value={clauseCat}
                      onChange={(e) => setClauseCat(e.target.value as ConstitutionClauseCategory)}
                      className="px-3 py-2 rounded-xl bg-paper border border-forest/20 text-xs"
                    >
                      {CLAUSE_CATEGORIES.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                  <textarea
                    required
                    rows={3}
                    value={clauseBody}
                    onChange={(e) => setClauseBody(e.target.value)}
                    placeholder="Draft constitutional language..."
                    className="w-full px-3 py-2 rounded-xl bg-paper border border-forest/20 text-xs leading-relaxed"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingClauseId(null);
                        setAddingClause(false);
                      }}
                      className="px-3.5 py-1.5 rounded-lg border border-forest/20 text-xs font-semibold cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={busyConst}
                      className="px-4 py-1.5 rounded-lg bg-forest text-paper text-xs font-bold cursor-pointer"
                    >
                      Save to Working Draft
                    </button>
                  </div>
                </form>
              )}

              <div className="divide-y divide-forest/10 border border-forest/15 rounded-xl overflow-hidden bg-paper">
                {constitution.draftClauses.map((cl) => (
                  <div key={cl.id} className="p-4 space-y-1.5 hover:bg-ivory/40">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-forest">{cl.articleNumber}</span>
                        <span className="font-serif text-base font-semibold text-forest-ink">{cl.title}</span>
                        <StatusBadge tone="neutral">{cl.category}</StatusBadge>
                      </div>
                      {authorized && (
                        <button
                          type="button"
                          disabled={isWriteBlocked}
                          onClick={() => startEditClause(cl)}
                          className="text-xs font-bold text-forest hover:underline disabled:opacity-45 cursor-pointer"
                        >
                          Edit Draft
                        </button>
                      )}
                    </div>
                    <p className="text-xs text-forest-ink/80 leading-relaxed">{cl.body}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Formal Adoption Gate */}
            <form
              onSubmit={handleAdoptConstitution}
              className="rounded-xl bg-forest-tint/45 border border-forest/20 p-4 space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-forest flex items-center gap-1.5">
                    <Gavel className="w-3.5 h-3.5 text-amber-ink" />
                    Formally Adopt Working Draft into Immutable Archive
                  </h3>
                  <p className="text-[11px] text-forest-ink/75 mt-0.5">
                    Creates a new immutable version snapshot while preserving <strong>{constitution.activeVersion}</strong> and all prior versions permanently.
                  </p>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  required
                  disabled={!authorized || isWriteBlocked}
                  value={adoptionNote}
                  onChange={(e) => setAdoptionNote(e.target.value)}
                  placeholder="Ratification summary (e.g. Adopted at Q3 AGM — updated sitting notice window & loan ceiling)..."
                  className="flex-1 px-3.5 py-2 rounded-xl bg-paper border border-forest/20 text-xs"
                />
                <button
                  type="submit"
                  disabled={!authorized || isWriteBlocked || busyConst || !adoptionNote.trim()}
                  className="px-4 py-2 rounded-xl bg-forest text-paper text-xs font-bold hover:bg-forest-mid disabled:opacity-45 shrink-0 cursor-pointer"
                >
                  Adopt New Version
                </button>
              </div>
              {!authorized && (
                <p className="text-[11px] text-amber-ink">
                  Switch persona to Chairperson (David N.) or Admin (Sarah W.) to edit drafts or formally adopt a new constitution version.
                </p>
              )}
            </form>
          </div>
        )}

        {studioMode === 'compare' && (
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs text-forest-ink/75">
              <FileDiff className="w-4 h-4 text-forest" />
              <span>
                Side-by-side comparison: <strong>Adopted ({constitution.activeVersion})</strong> vs.{' '}
                <strong>Working Draft</strong> (Notice Policy: {activeAdoptedSnapshot?.noticeDays}d → {constitution.draftNoticeDays}d)
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="rounded-xl bg-ivory border border-forest/15 p-4 space-y-2.5">
                <div className="text-xs font-bold uppercase text-forest flex items-center justify-between">
                  <span>Formally Adopted ({constitution.activeVersion})</span>
                  <Lock className="w-3.5 h-3.5" />
                </div>
                {(activeAdoptedSnapshot?.clauses ?? []).map((cl) => (
                  <div key={cl.id} className="p-3 rounded-lg bg-paper border border-forest/10 text-xs space-y-1">
                    <div className="font-bold text-forest-ink">
                      <span className="font-mono text-forest mr-1.5">{cl.articleNumber}</span>
                      {cl.title}
                    </div>
                    <p className="text-forest-ink/75 leading-relaxed">{cl.body}</p>
                  </div>
                ))}
              </div>
              <div className="rounded-xl bg-amber-tint/35 border border-amber/35 p-4 space-y-2.5">
                <div className="text-xs font-bold uppercase text-amber-ink flex items-center justify-between">
                  <span>Working Draft ({constitution.hasUnadoptedDraft ? 'Modified' : 'Identical'})</span>
                  <Edit3 className="w-3.5 h-3.5" />
                </div>
                {constitution.draftClauses.map((cl) => {
                  const prev = activeAdoptedSnapshot?.clauses.find(
                    (a) => a.id === cl.id || a.articleNumber === cl.articleNumber
                  );
                  const changed = !prev || prev.body !== cl.body || prev.title !== cl.title;
                  return (
                    <div
                      key={cl.id}
                      className={`p-3 rounded-lg border text-xs space-y-1 ${
                        changed ? 'bg-paper border-amber/50' : 'bg-paper/75 border-forest/10'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-forest-ink">
                          <span className="font-mono text-forest mr-1.5">{cl.articleNumber}</span>
                          {cl.title}
                        </span>
                        {changed && (
                          <StatusBadge tone="amber">{!prev ? 'Added' : 'Modified'}</StatusBadge>
                        )}
                      </div>
                      <p className="text-forest-ink/80 leading-relaxed">{cl.body}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {studioMode === 'archive' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <History className="w-4 h-4 text-forest" />
              <span className="text-xs font-bold text-forest-ink">Select Immutable Adopted Snapshot:</span>
              {constitution.adoptedHistory.map((snap) => (
                <button
                  key={snap.version}
                  type="button"
                  onClick={() => setSelectedArchiveVer(snap.version)}
                  className={`px-3 py-1.5 rounded-lg font-mono text-xs font-bold border cursor-pointer ${
                    inspectedArchiveSnapshot?.version === snap.version
                      ? 'bg-forest text-paper border-forest'
                      : 'bg-ivory text-forest-ink border-forest/15'
                  }`}
                >
                  {snap.version} {snap.version === constitution.activeVersion ? '(Active)' : ''}
                </button>
              ))}
            </div>

            {inspectedArchiveSnapshot && (
              <div className="rounded-xl bg-ivory border border-forest/15 p-4 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2 border-b border-forest/10 pb-3 text-xs">
                  <div className="space-y-0.5">
                    <div className="font-mono font-bold text-forest flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5" />
                      {inspectedArchiveSnapshot.version} · {inspectedArchiveSnapshot.frameworkLabel}
                    </div>
                    <p className="text-forest-ink/80">{inspectedArchiveSnapshot.summary}</p>
                  </div>
                  <div className="text-right text-[11px] text-forest-ink/65">
                    <div>Adopted {inspectedArchiveSnapshot.adoptedAt} by <strong>{inspectedArchiveSnapshot.adoptedBy}</strong></div>
                    <div>Configured Notice Period: <strong>{inspectedArchiveSnapshot.noticeDays} days</strong></div>
                  </div>
                </div>
                <div className="space-y-2">
                  {inspectedArchiveSnapshot.clauses.map((cl) => (
                    <div key={cl.id} className="p-3 rounded-lg bg-paper border border-forest/10 text-xs space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono font-bold text-forest">{cl.articleNumber}</span>
                        <span className="font-semibold text-forest-ink">{cl.title}</span>
                        <StatusBadge tone="neutral">{cl.category}</StatusBadge>
                      </div>
                      <p className="text-forest-ink/75 leading-relaxed">{cl.body}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Local Append-Only Governance Audit Trail (Explicit Non-Authoritative Demo Scope) */}
      <div className="mc-card rounded-2xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-serif text-xl font-semibold text-forest-ink">
              Governance State Transition Audit Log ({state.governanceAuditLog.filter((a) => a.circleId === circle.id).length})
            </h2>
            <p className="text-xs text-forest-ink/65">
              Records verified meetings, quorum closures, minutes locks, amendments, rule updates &amp; reconciliations—never individual secret ballot choices.
            </p>
          </div>
          <IntegrityBadge classification="Planned Architecture" label="Production: Server WORM Log" />
        </div>

        <DemoBoundaryNotice scope="audit" />

        <div className="divide-y divide-forest/10">
          {state.governanceAuditLog
            .filter((entry) => entry.circleId === circle.id)
            .slice(0, 12)
            .map((entry) => (
              <div key={entry.id} className="py-3 flex flex-col sm:flex-row sm:items-start justify-between gap-2 text-xs">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono font-bold text-forest bg-forest-tint px-2 py-0.5 rounded">
                      {entry.action}
                    </span>
                    <span className="font-semibold text-forest-ink">{entry.actorName}</span>
                    <span className="text-forest-ink/55 font-mono">{entry.ruleVersion}</span>
                  </div>
                  <p className="text-forest-ink/80">{entry.summary}</p>
                </div>
                <span className="text-[11px] font-mono text-forest-ink/55 shrink-0">{entry.timestamp}</span>
              </div>
            ))}
        </div>
      </div>
    </PageMotionShell>
  );
}

