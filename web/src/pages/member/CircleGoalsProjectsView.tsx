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


export function CircleGoalsProjectsView() {
  const { state, toggleProjectMilestone, openGovernanceSuite } = useApp();
  const circle = state.circles.find((c) => c.id === state.activeCircleId) ?? state.circles[0];
  const [kindFilter, setKindFilter] = useState<'All' | 'Goal' | 'Project' | 'Task'>('All');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const items = state.goalsProjects.filter(
    (g) => g.circleId === circle.id && (kindFilter === 'All' || g.kind === kindFilter)
  );
  const selectedItem: GoalProjectItem | undefined = state.goalsProjects.find((g) => g.id === selectedId);

  return (
    <PageMotionShell motionKey={`circle-goals-${circle.id}`} combo="slideLeft" className="space-y-6">
      <CircleSectionHeader sectionTitle="Projects & Shared Goals" />
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-forest-ink">Goals, Projects & Tasks</h1>
          <p className="text-sm text-forest-ink/70 mt-1">
            Click any card to open the detail drawer and check off milestones. Projects bridged from Governance Resolutions appear here live.
          </p>
        </div>
        <button
          onClick={() => openGovernanceSuite(circle.id, 'resolutions')}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-forest-tint text-forest text-xs font-bold hover:bg-forest hover:text-paper transition-colors self-start sm:self-auto cursor-pointer"
        >
          <Landmark className="w-3.5 h-3.5" /> Bridge from Resolutions
        </button>
      </div>

      <SlidingTabBar
        layoutGroup="goals-filter"
        active={kindFilter}
        onChange={setKindFilter}
        tabs={[
          { id: 'All', label: 'All Items' },
          { id: 'Goal', label: 'Goals' },
          { id: 'Project', label: 'Projects' },
          { id: 'Task', label: 'Tasks' },
        ]}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {items.map((item) => (
          <TactileCard
            key={item.id}
            onClick={() => setSelectedId(item.id)}
            className="p-5 space-y-3.5 flex flex-col justify-between"
          >
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                  <StatusBadge tone="info">{item.kind}</StatusBadge>
                  {item.linkedResolutionId && (
                    <StatusBadge tone="forest">Linked {item.linkedResolutionId}</StatusBadge>
                  )}
                </div>
                <StatusBadge tone={item.status === 'Completed' ? 'approved' : item.status === 'Needs Attention' ? 'warn' : 'neutral'}>
                  {item.status}
                </StatusBadge>
              </div>
              <h3 className="font-serif text-xl font-semibold text-forest-ink">{item.title}</h3>
              <p className="text-xs text-forest-ink/75 line-clamp-2">{item.description}</p>
            </div>

            <div className="space-y-2 pt-2">
              <div className="flex justify-between text-xs">
                <span className="text-forest-ink/65">Owner: <strong>{item.owner}</strong></span>
                <span className="font-bold tabular-nums text-forest">{item.progress}%</span>
              </div>
              <AnimatedProgressBar percent={item.progress} tone={item.progress === 100 ? 'approved' : 'forest'} heightClass="h-2" />
              <div className="flex justify-between text-[11px] text-forest-ink/60">
                <span>Due {item.dueDate}</span>
                {item.targetKES && <span className="tabular-nums font-semibold">{formatKES(item.raisedKES ?? 0)} / {formatKES(item.targetKES)}</span>}
              </div>
            </div>
          </TactileCard>
        ))}
      </div>

      {/* Interactive Detail Slide-Over Drawer */}
      <SlideDrawer
        open={Boolean(selectedItem)}
        onClose={() => setSelectedId(null)}
        title={selectedItem?.title ?? ''}
        subtitle={selectedItem ? `${selectedItem.kind} · Owner: ${selectedItem.owner} · Due ${selectedItem.dueDate}` : ''}
      >
        {selectedItem && (
          <div className="space-y-5">
            <div className="flex flex-wrap gap-2">
              <StatusBadge tone="info">{selectedItem.kind}</StatusBadge>
              {selectedItem.linkedResolutionId && (
                <StatusBadge tone="forest">Governance Resolution {selectedItem.linkedResolutionId}</StatusBadge>
              )}
            </div>
            <p className="text-sm text-forest-ink/80 leading-relaxed">{selectedItem.description}</p>
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold">
                <span>Completion Progress</span>
                <span className="tabular-nums text-forest">{selectedItem.progress}%</span>
              </div>
              <AnimatedProgressBar percent={selectedItem.progress} tone="approved" />
            </div>
            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-amber-ink">Milestones & Deliverables</h4>
              {selectedItem.milestones.map((m) => (
                <label
                  key={m.id}
                  className="flex items-start gap-3 p-3 rounded-xl bg-ivory border border-forest/10 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={m.done}
                    onChange={() => toggleProjectMilestone(selectedItem.id, m.id)}
                    className="mt-0.5 w-4 h-4 accent-forest cursor-pointer"
                  />
                  <span className={`text-sm ${m.done ? 'line-through text-forest-ink/50' : 'text-forest-ink font-medium'}`}>
                    {m.label}
                  </span>
                </label>
              ))}
            </div>
          </div>
        )}
      </SlideDrawer>
    </PageMotionShell>
  );
}

