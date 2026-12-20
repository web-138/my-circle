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


export function CircleMembersView() {
  const {
    state,
    activePersona,
    enterMemberWorkspace,
    issueCircleInvite,
    revokeCircleInvite,
    isWriteBlocked,
  } = useApp();
  const circle = state.circles.find((c) => c.id === state.activeCircleId) ?? state.circles[0];
  const p = state.privacy;
  const circleRoles = getEffectiveCircleRoles(state, activePersona.id, circle.id);

  const [issueOpen, setIssueOpen] = useState(false);
  const [targetContact, setTargetContact] = useState('');
  const [assignedRole, setAssignedRole] = useState<CircleInviteRole>('Voting Member');
  const [expiresHours, setExpiresHours] = useState('72');

  const circleInvites = state.circleInviteCodes.filter((ic) => ic.circleId === circle.id);
  const officerCanIssue =
    canPersonaIssueAnyInvite(activePersona, circleRoles) &&
    hasCircleCapability(circleRoles, 'circle:members:invite', circle);

  const handleIssueInvite = (e: React.FormEvent) => {
    e.preventDefault();
    const code = issueCircleInvite(
      circle.id,
      assignedRole,
      targetContact,
      Number(expiresHours) || 72
    );
    if (code) {
      setTargetContact('');
      setAssignedRole('Voting Member');
      setExpiresHours('72');
      setIssueOpen(false);
    }
  };

  return (
    <PageMotionShell motionKey={`circle-mem-${circle.id}`} combo="deckLift" className="space-y-6">
      <CircleSectionHeader sectionTitle="Members, Roles & Invitations" />
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-forest-ink">Circle Members &amp; Invitation Desk</h1>
          <p className="text-sm text-forest-ink/70 mt-1">
            Issue &amp; revoke single-use circle invites with strict authority ceiling, and inspect live privacy-respecting member cards.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <button
            disabled={isWriteBlocked || !officerCanIssue}
            onClick={() => setIssueOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-forest text-paper text-xs font-bold hover:bg-forest-mid disabled:opacity-50 cursor-pointer"
          >
            <KeyRound className="w-3.5 h-3.5" />
            Issue Single-Use Invite
          </button>
          <button
            onClick={() => enterMemberWorkspace('profile')}
            className="px-3.5 py-2 rounded-xl bg-ivory-warm border border-forest/15 text-xs font-bold text-forest cursor-pointer"
          >
            Adjust My Privacy Settings →
          </button>
        </div>
      </div>

      {/* Invitation Integrity Desk (Safeguard 1) */}
      <section className="mc-card rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-forest flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-ink" />
              Invitation Integrity Register ({circle.name})
            </div>
            <p className="text-xs text-forest-ink/70 mt-0.5">
              Every code is single-use, time-bound, revocable, blocks duplicate membership, and cannot assign permissions exceeding the issuing officer’s authority.
            </p>
          </div>
          <StatusBadge tone={officerCanIssue ? 'approved' : 'neutral'}>
            {officerCanIssue
              ? `Issuer: ${activePersona.shortName}`
              : 'Voting Member (Read-Only Register)'}
          </StatusBadge>
        </div>

        {circleInvites.length === 0 ? (
          <div className="rounded-xl bg-ivory border border-forest/10 p-4 text-xs text-forest-ink/70">
            No single-use invitation codes have been issued for {circle.name} yet. Click <strong>Issue Single-Use Invite</strong> as an officer to create one.
          </div>
        ) : (
          <div className="divide-y divide-forest/10 border border-forest/10 rounded-xl overflow-hidden bg-ivory/40">
            {circleInvites.map((inv) => {
              const isExpired = inv.status === 'Expired' || Date.now() > Date.parse(inv.expiresAt);
              const effectiveStatus = inv.status === 'Active' && isExpired ? 'Expired' : inv.status;
              return (
                <div
                  key={inv.id}
                  className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-paper"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-forest bg-ivory px-2 py-0.5 rounded border border-forest/15">
                        {inv.code}
                      </span>
                      <StatusBadge
                        tone={
                          effectiveStatus === 'Active'
                            ? 'approved'
                            : effectiveStatus === 'Redeemed'
                            ? 'info'
                            : effectiveStatus === 'Revoked'
                            ? 'danger'
                            : 'warn'
                        }
                      >
                        {effectiveStatus}
                      </StatusBadge>
                      <StatusBadge tone="neutral">{inv.assignedRole}</StatusBadge>
                      <span className="text-[11px] font-semibold text-forest-ink/60">Single-Use</span>
                    </div>
                    <p className="text-xs text-forest-ink/80">
                      Recipient: <strong>{inv.targetContact}</strong> · Issued by {inv.issuedByName} · Expires{' '}
                      <span className="tabular-nums font-medium">{inv.expiresAt.slice(0, 10)}</span>
                    </p>
                    {inv.redeemedByName && (
                      <p className="text-[11px] text-status-approved-ink">
                        Redeemed by {inv.redeemedByName} on {inv.redeemedAt?.slice(0, 10)} (code permanently locked)
                      </p>
                    )}
                    {inv.revokedBy && (
                      <p className="text-[11px] text-status-danger-ink">
                        Revoked by {inv.revokedBy} on {inv.revokedAt?.slice(0, 10)}
                      </p>
                    )}
                  </div>

                  {effectiveStatus === 'Active' && officerCanIssue && (
                    <button
                      disabled={isWriteBlocked}
                      onClick={() => revokeCircleInvite(inv.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-red-700/25 bg-status-danger-bg text-status-danger-ink text-xs font-semibold hover:opacity-90 disabled:opacity-50 self-start sm:self-center cursor-pointer shrink-0"
                    >
                      <Ban className="w-3.5 h-3.5" />
                      Revoke Code
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {Object.values(PERSONAS).map((member) => {
          const isSelf = member.id === state.activePersonaId;
          const effectiveRoles = getEffectiveCircleRoles(state, member.id, circle.id);
          const roles = effectiveRoles.length ? effectiveRoles : ['Not Enrolled in Circle'];
          return (
            <div key={member.id} className="mc-card rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-forest text-amber font-bold text-sm flex items-center justify-center">
                  {member.initials}
                </div>
                <div>
                  <h3 className="font-serif text-lg font-semibold text-forest-ink">
                    {member.name} {isSelf && <span className="text-xs font-sans text-amber-ink">(You)</span>}
                  </h3>
                  <p className="text-xs text-forest-ink/65">{member.location}</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {roles.map((r) => (
                  <StatusBadge key={r} tone={r.includes('Chair') || r.includes('Election') || r.includes('Secretary') || r.includes('Founder') ? 'forest' : 'neutral'}>
                    {r}
                  </StatusBadge>
                ))}
              </div>
              <p className="text-xs text-forest-ink/75">{member.bio}</p>
              <div className="pt-2 border-t border-forest/10 text-xs space-y-1 text-forest-ink/70">
                <p>
                  Phone:{' '}
                  {isSelf && !p.showPhoneInDirectory ? (
                    <span className="italic text-forest-ink/45">Hidden via Privacy Settings</span>
                  ) : (
                    <span className="tabular-nums font-medium">{member.phone}</span>
                  )}
                </p>
                <p>
                  Email:{' '}
                  {isSelf && !p.showEmailInDirectory ? (
                    <span className="italic text-forest-ink/45">Hidden via Privacy Settings</span>
                  ) : (
                    <span className="font-medium">{member.email}</span>
                  )}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Issue Single-Use Invite Modal */}
      <ModalDialog
        open={issueOpen}
        onClose={() => setIssueOpen(false)}
        title="Issue Single-Use Circle Invite"
        subtitle={`Issuing as ${activePersona.name} · Authority ceiling prevents granting roles beyond your officer permissions.`}
      >
        <form onSubmit={handleIssueInvite} className="space-y-4">
          {!officerCanIssue && (
            <div className="rounded-xl bg-amber-tint border border-amber/40 p-3 text-xs text-forest-ink flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 text-amber-ink shrink-0 mt-0.5" />
              <span>
                <strong>Authority Notice:</strong> {activePersona.shortName} holds Voting Member standing only. Submitting will be blocked by the officer invitation guard. Switch demo persona to David N., Grace M., Amina O., or Sarah W. to issue valid invites.
              </span>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold uppercase text-forest-ink/70 mb-1">
              Invited Member Name / Phone / Email *
            </label>
            <input
              required
              value={targetContact}
              onChange={(e) => setTargetContact(e.target.value)}
              placeholder="e.g. Dr. Njeri Kamau (+254 722 104 880)"
              className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-forest/20 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase text-forest-ink/70 mb-1">
                Assigned Circle Role (Authority Ceiling Checked)
              </label>
              <select
                value={assignedRole}
                onChange={(e) => setAssignedRole(e.target.value as CircleInviteRole)}
                className="w-full px-3 py-2.5 rounded-xl bg-ivory border border-forest/20 text-sm"
              >
                {INVITE_ROLE_OPTIONS.map((roleOpt) => {
                  const permitted = officerCanIssue && canIssuerAssignRole(activePersona, roleOpt, circleRoles);
                  return (
                    <option key={roleOpt} value={roleOpt}>
                      {roleOpt} {permitted ? '✓ Permitted' : '⊘ Exceeds Authority'}
                    </option>
                  );
                })}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-forest-ink/70 mb-1">
                Expiry Window (Hours)
              </label>
              <select
                value={expiresHours}
                onChange={(e) => setExpiresHours(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-ivory border border-forest/20 text-sm"
              >
                <option value="24">24 Hours (1 Day)</option>
                <option value="72">72 Hours (3 Days)</option>
                <option value="168">168 Hours (7 Days)</option>
                <option value="720">720 Hours (30 Days Max)</option>
              </select>
            </div>
          </div>

          {!canIssuerAssignRole(activePersona, assignedRole, circleRoles) && (
            <div className="rounded-xl bg-amber-tint/70 border border-amber/35 p-3 text-xs text-forest-ink flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-ink shrink-0 mt-0.5" />
              <span>
                <strong>Authority Ceiling Test:</strong> "{assignedRole}" exceeds {activePersona.shortName}’s constitutional permissions. Clicking Issue will demonstrate the role-escalation block.
              </span>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setIssueOpen(false)}
              className="px-4 py-2 rounded-xl border border-forest/20 text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-forest text-paper text-xs font-semibold hover:bg-forest-mid cursor-pointer"
            >
              Generate Single-Use Code
            </button>
          </div>
        </form>
      </ModalDialog>
    </PageMotionShell>
  );
}

