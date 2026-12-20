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


export function GovernanceDecisionsView() {
  const { state } = useApp();
  const circle = state.circles.find((c) => c.id === state.activeCircleId) ?? state.circles[0];
  const decisions = state.decisions.filter((d) => d.circleId === circle.id);

  return (
    <PageMotionShell motionKey={`gov-dec-${circle.id}`} combo="rise" className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-forest-ink">Archival Decisions Ledger</h1>
        <p className="text-sm text-forest-ink/70 mt-1">
          Permanent record of ratified motions with immutable quorum snapshots and constitutional rule stamps.
        </p>
      </div>

      {/* Quorum Integrity Guardrail Notice */}
      <div className="rounded-2xl bg-forest-tint/70 border border-forest/20 px-4 py-3.5 text-xs sm:text-sm text-forest-ink flex items-start gap-2.5">
        <ShieldCheck className="w-5 h-5 text-forest shrink-0 mt-0.5" />
        <p>
          <strong>Quorum Integrity Guardrail Active:</strong> Closing a formal vote below the{' '}
          <strong className="tabular-nums">{circle.quorumPercent}%</strong> threshold automatically records the motion as{' '}
          <strong>Deferred</strong> and blocks invalid binding ratification.
        </p>
      </div>

      <div className="space-y-4">
        {decisions.map((dec) => (
          <SpotlightTiltCard key={dec.id} className="p-5 sm:p-6 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-bold text-forest bg-forest-tint px-2 py-0.5 rounded">
                  {dec.code}
                </span>
                <StatusBadge tone={dec.outcome === 'Passed' ? 'approved' : dec.outcome === 'Deferred' ? 'warn' : 'danger'}>
                  <Gavel className="w-3 h-3" />
                  {dec.outcome}
                </StatusBadge>
                <StatusBadge tone="neutral">{dec.ruleVersion}</StatusBadge>
              </div>
              <span className="text-xs text-forest-ink/60 tabular-nums">Decided {dec.decidedDate}</span>
            </div>
            <h2 className="font-serif text-xl font-semibold text-forest-ink">{dec.title}</h2>
            <p className="text-sm text-forest-ink/80 leading-relaxed">{dec.summary}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-forest/10 text-xs">
              <div className="p-2.5 rounded-xl bg-ivory">
                <span className="text-forest-ink/60 block">Validated Tally</span>
                <strong className="text-forest-ink">{dec.voteTallyLabel}</strong>
              </div>
              <div className="p-2.5 rounded-xl bg-ivory">
                <span className="text-forest-ink/60 block">Electorate &amp; Quorum Snapshot</span>
                <strong className={dec.quorumMet ? 'text-status-approved-ink' : 'text-status-warn-ink'}>
                  {dec.quorumSnapshot}
                </strong>
              </div>
            </div>
          </SpotlightTiltCard>
        ))}
      </div>
    </PageMotionShell>
  );
}

