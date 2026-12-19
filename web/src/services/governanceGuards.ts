/**
 * Governance, RBAC & Secret Ballot Demonstration Guards
 *
 * SECURITY BOUNDARY NOTICE:
 * - Every check in this file is a CLIENT-SIDE DEMONSTRATION GUARD enforcing
 *   workflow integrity and role-based UX inside this browser-only POC.
 * - Client-side RBAC, local ballot checks, and local audit logs are NOT
 *   independently secure. Production deployments MUST enforce authentication,
 *   RBAC, voter eligibility, split-custody anonymous ballot boxes, and
 *   tamper-resistant WORM audit logging on an authoritative backend server.
 */

import {
  AppState,
  CircleInviteRole,
  GovernanceAuditEntry,
  GovElection,
  GovMinutesRecord,
  GovProposal,
  GovVoteItem,
  MemberCircle,
  Persona,
  PersonaId,
  PersonaPermissionKey,
  SystemStateMode,
} from '../types/mycircle';
import { PERSONAS } from '../data/seedData';

export interface GuardResult {
  allowed: boolean;
  title?: string;
  reason?: string;
}

const PERMISSION_LABELS: Record<PersonaPermissionKey, { title: string; requiredRoles: string }> = {
  canScheduleMeetings: {
    title: 'Meeting Officer Role Required',
    requiredRoles: 'Secretary (Grace M.), Chairperson (David N.), or Committee Member (Sarah W.)',
  },
  canManageAttendance: {
    title: 'Attendance Officer Role Required',
    requiredRoles: 'Secretary (Grace M.), Chairperson (David N.), or Committee Member (Sarah W.)',
  },
  canReviewProposals: {
    title: 'Proposal Officer Role Required',
    requiredRoles: 'Secretary (Grace M.), Chairperson (David N.), or Committee Member (Sarah W.)',
  },
  canModerateDiscussion: {
    title: 'Moderation Permission Required',
    requiredRoles: 'Secretary (Grace M.), Chairperson (David N.), or Committee Member (Sarah W.)',
  },
  canCloseVotes: {
    title: 'Vote Validation Authority Required',
    requiredRoles: 'Chairperson (David N.) or Election Admin (Sarah W.)',
  },
  canManageElections: {
    title: 'Independent Election Admin Required',
    requiredRoles: 'Election Admin (Sarah W.)',
  },
  canFinaliseMinutes: {
    title: 'Minutes Sign-Off Role Required',
    requiredRoles: 'Secretary (Grace M.) or Chairperson (David N.)',
  },
  canEditGovRules: {
    title: 'Governance Rules Authority Required',
    requiredRoles: 'Chairperson (David N.) or Committee Admin (Sarah W.)',
  },
  canReconcileMoney: {
    title: 'Treasurer Role Required',
    requiredRoles: 'Treasurer (Amina O.)',
  },
  canReviewWelfare: {
    title: 'Welfare Officer Role Required',
    requiredRoles: 'Welfare Officer (Grace M.)',
  },
};

/**
 * Resolves effective circle-specific office assignments by merging static demo
 * persona circle offices with runtime assignments (newly created circles / redeemed invites).
 */
export function getEffectiveCircleRoles(
  state: Pick<AppState, 'circleMemberRoles'>,
  personaId: PersonaId,
  circleId: string
): string[] {
  const staticRoles = PERSONAS[personaId]?.rolesByCircle[circleId] ?? [];
  const dynamicRoles = state.circleMemberRoles?.[circleId]?.[personaId] ?? [];
  return Array.from(new Set([...staticRoles, ...dynamicRoles]));
}

/**
 * 1. System & Circle Write State Guard
 */
export function getWriteBlockReason(
  systemState: SystemStateMode,
  circle?: MemberCircle
): string | null {
  if (systemState === 'offline') {
    return 'Offline Demo Mode is active — write actions are paused until connection resumes.';
  }
  if (systemState === 'suspended') {
    return 'Simulated Suspended Membership — voting, submissions, and officer actions are restricted.';
  }
  if (systemState === 'restricted') {
    return 'Simulated Restricted Standing — governance voting and officer actions are temporarily locked.';
  }
  if (systemState === 'archived' || circle?.status === 'Archived') {
    return 'This circle is in Archived Read-Only Mode — historical records are preserved and immutable.';
  }
  return null;
}

/**
 * 2. Client-Side RBAC Demonstration Guard (all 10 persona permission flags)
 */
export function checkPersonaPermission(
  persona: Persona,
  permission: PersonaPermissionKey
): GuardResult {
  if (persona.permissions[permission]) {
    return { allowed: true };
  }
  const meta = PERMISSION_LABELS[permission];
  return {
    allowed: false,
    title: meta.title,
    reason: `${persona.shortName} does not hold this officer permission. Switch demo persona to ${meta.requiredRoles}.`,
  };
}

/**
 * 3. Circle Voter Eligibility Guard
 * Verifies active system state, active circle status, and active non-archived circle role.
 */
export function checkCircleVoterEligibility(
  persona: Persona,
  circle: MemberCircle | undefined,
  systemState: SystemStateMode,
  dynamicRoles?: string[]
): GuardResult {
  const writeReason = getWriteBlockReason(systemState, circle);
  if (writeReason) {
    return { allowed: false, title: 'Voting Unavailable in Current State', reason: writeReason };
  }
  if (!circle) {
    return { allowed: false, title: 'Circle Not Found', reason: 'Target circle record could not be verified.' };
  }
  const roles = Array.from(new Set([...(persona.rolesByCircle[circle.id] ?? []), ...(dynamicRoles ?? [])]));
  const hasActiveRole = roles.some((r) => !r.toLowerCase().includes('archived') && !r.toLowerCase().includes('former'));
  if (!hasActiveRole) {
    return {
      allowed: false,
      title: 'Voter Eligibility Check Failed',
      reason: `${persona.shortName} does not hold active voting standing in ${circle.name}.`,
    };
  }
  return { allowed: true };
}

/**
 * 4. Five-Part Secret Ballot Submission Guard (Demonstrated Concept — Not Production-Secure)
 * Checks: (a) open status, (b) voter eligibility, (c) duplicate-vote lock, (d) valid option.
 */
export function validateSecretBallotSubmission(
  state: AppState,
  voteId: string,
  optionId: string
): GuardResult {
  const vote: GovVoteItem | undefined = state.votes.find((v) => v.id === voteId);
  if (!vote) {
    return { allowed: false, title: 'Ballot Not Found', reason: 'The selected motion could not be located.' };
  }
  if (vote.status !== 'Open') {
    return {
      allowed: false,
      title: 'Ballot Already Closed',
      reason: `${vote.code} is closed & validated and no longer accepts votes.`,
    };
  }
  const circle = state.circles.find((c) => c.id === vote.circleId);
  const persona = PERSONAS[state.activePersonaId];
  const dynamicRoles = state.circleMemberRoles?.[vote.circleId]?.[state.activePersonaId];
  const elig = checkCircleVoterEligibility(persona, circle, state.systemState, dynamicRoles);
  if (!elig.allowed) return elig;

  if (vote.receiptByPersona[state.activePersonaId]) {
    return {
      allowed: false,
      title: 'Duplicate Vote Blocked',
      reason: `Receipt ${vote.receiptByPersona[state.activePersonaId].receiptHash} is already recorded for ${persona.shortName}.`,
    };
  }
  const optionExists = vote.options.some((o) => o.id === optionId);
  if (!optionExists) {
    return { allowed: false, title: 'Invalid Ballot Option', reason: 'Please select a valid motion choice before sealing.' };
  }
  return { allowed: true };
}

/**
 * 5. Secret Election Ballot Guard
 * Enforces open election, active voter eligibility, duplicate prevention, and Verified Eligible candidate check.
 */
export function validateElectionBallotSubmission(
  state: AppState,
  electionId: string,
  candidateId: string
): GuardResult {
  const election: GovElection | undefined = state.elections.find((e) => e.id === electionId);
  if (!election) {
    return { allowed: false, title: 'Election Not Found', reason: 'Election record could not be located.' };
  }
  if (election.status !== 'Voting Open') {
    return {
      allowed: false,
      title: 'Election Ballot Not Open',
      reason: `${election.officeTitle} is currently "${election.status}" and is not accepting ballots.`,
    };
  }
  const circle = state.circles.find((c) => c.id === election.circleId);
  const persona = PERSONAS[state.activePersonaId];
  const dynamicRoles = state.circleMemberRoles?.[election.circleId]?.[state.activePersonaId];
  const elig = checkCircleVoterEligibility(persona, circle, state.systemState, dynamicRoles);
  if (!elig.allowed) return elig;

  if (election.receiptByPersona[state.activePersonaId]) {
    return {
      allowed: false,
      title: 'Duplicate Election Ballot Blocked',
      reason: `Receipt ${election.receiptByPersona[state.activePersonaId].receiptHash} already recorded for ${persona.shortName}.`,
    };
  }
  const candidate = election.candidates.find((c) => c.id === candidateId);
  if (!candidate) {
    return { allowed: false, title: 'Invalid Candidate', reason: 'Selected candidate does not exist on this ballot.' };
  }
  if (candidate.eligibility !== 'Verified Eligible') {
    return {
      allowed: false,
      title: 'Candidate Not Verified Eligible',
      reason: `${candidate.name} has status "${candidate.eligibility}" and cannot receive votes until verified by the Election Admin.`,
    };
  }
  return { allowed: true };
}

/**
 * 5B. Election Lifecycle Integrity Guards (Safeguard 2)
 * Strict 4-stage sequential state machine; immutable once Results Published or Appointment Recorded.
 */
export const ALLOWED_ELECTION_NEXT: Record<GovElection['status'], GovElection['status'][]> = {
  'Nominations Open': ['Voting Open'],
  'Voting Open': ['Results Published'],
  'Results Published': ['Appointment Recorded'],
  'Appointment Recorded': [],
};

export function validateCreateElection(
  state: AppState,
  circleId: string,
  payload: {
    officeTitle: string;
    termLabel: string;
    closesAt: string;
    quorumPercent: number;
    initialStatus: 'Nominations Open' | 'Voting Open';
    initialCandidates?: { name: string; manifesto: string }[];
  }
): GuardResult {
  const persona = PERSONAS[state.activePersonaId];
  const rbac = checkPersonaPermission(persona, 'canManageElections');
  if (!rbac.allowed) return rbac;

  const circle = state.circles.find((c) => c.id === circleId);
  const writeReason = getWriteBlockReason(state.systemState, circle);
  if (writeReason) return { allowed: false, title: 'Action Blocked', reason: writeReason };
  if (!circle) return { allowed: false, title: 'Circle Not Found', reason: 'Target circle does not exist.' };

  if (!payload.officeTitle.trim() || !payload.termLabel.trim() || !payload.closesAt.trim()) {
    return {
      allowed: false,
      title: 'Incomplete Election Notice',
      reason: 'Office title, term label, and EAT closing deadline are all required.',
    };
  }
  if (payload.quorumPercent < 30 || payload.quorumPercent > 95) {
    return {
      allowed: false,
      title: 'Invalid Quorum Threshold',
      reason: 'Constitutional quorum must sit between 30% and 95% of eligible voters.',
    };
  }
  if (payload.initialStatus === 'Voting Open') {
    const validCandidates = (payload.initialCandidates ?? []).filter(
      (c) => c.name.trim().length > 1 && c.manifesto.trim().length > 3
    );
    if (validCandidates.length < 2) {
      return {
        allowed: false,
        title: 'Minimum Two Verified Candidates Required',
        reason: 'To open Voting immediately, provide at least 2 vetted nominees with manifestos—or start in "Nominations Open".',
      };
    }
  }
  return { allowed: true };
}

export function validateElectionTransition(
  state: AppState,
  electionId: string,
  nextStatus: GovElection['status']
): GuardResult {
  const persona = PERSONAS[state.activePersonaId];
  const rbac = checkPersonaPermission(persona, 'canManageElections');
  if (!rbac.allowed) return rbac;

  const election = state.elections.find((e) => e.id === electionId);
  if (!election) {
    return { allowed: false, title: 'Election Not Found', reason: 'Target election could not be located.' };
  }
  const circle = state.circles.find((c) => c.id === election.circleId);
  const writeReason = getWriteBlockReason(state.systemState, circle);
  if (writeReason) return { allowed: false, title: 'Action Blocked', reason: writeReason };

  if (election.status === 'Appointment Recorded') {
    return {
      allowed: false,
      title: 'Closed Election Is Immutable',
      reason: `${election.officeTitle} has a sealed Appointment Record and cannot be reopened or modified.`,
    };
  }
  const allowedNext = ALLOWED_ELECTION_NEXT[election.status] ?? [];
  if (!allowedNext.includes(nextStatus)) {
    return {
      allowed: false,
      title: 'Invalid Election Stage Transition',
      reason: `Cannot move "${election.officeTitle}" directly from "${election.status}" to "${nextStatus}". Reopening or skipping stages is prohibited.`,
    };
  }
  if (nextStatus === 'Voting Open') {
    const verifiedCount = election.candidates.filter((c) => c.eligibility === 'Verified Eligible').length;
    if (verifiedCount < 2) {
      return {
        allowed: false,
        title: 'Candidate Vetting Incomplete',
        reason: `At least 2 candidates must be "Verified Eligible" before opening voting (currently ${verifiedCount}).`,
      };
    }
  }
  if (nextStatus === 'Results Published' && election.castCount < election.quorumRequired) {
    return {
      allowed: false,
      title: 'Election Quorum Not Yet Met',
      reason: `Turnout is ${election.castCount} of ${election.quorumRequired} required voters. Quorum must be met before publishing official results.`,
    };
  }
  return { allowed: true };
}

export function validateElectionNomination(
  state: AppState,
  electionId: string,
  candidateName: string,
  manifesto: string
): GuardResult {
  const election = state.elections.find((e) => e.id === electionId);
  if (!election) return { allowed: false, title: 'Election Not Found', reason: 'Target election does not exist.' };
  const circle = state.circles.find((c) => c.id === election.circleId);
  const writeReason = getWriteBlockReason(state.systemState, circle);
  if (writeReason) return { allowed: false, title: 'Action Blocked', reason: writeReason };

  if (election.status === 'Results Published' || election.status === 'Appointment Recorded') {
    return {
      allowed: false,
      title: 'Election Closed to Nominations',
      reason: `${election.officeTitle} is "${election.status}" and permanently locked against new nominations.`,
    };
  }
  if (candidateName.trim().length < 2 || manifesto.trim().length < 5) {
    return {
      allowed: false,
      title: 'Nomination Details Incomplete',
      reason: 'Provide the nominee full name and a brief manifesto statement.',
    };
  }
  const duplicate = election.candidates.some(
    (c) => c.name.trim().toLowerCase() === candidateName.trim().toLowerCase()
  );
  if (duplicate) {
    return {
      allowed: false,
      title: 'Duplicate Nomination Blocked',
      reason: `${candidateName.trim()} is already listed on the candidate slate for this election.`,
    };
  }
  return { allowed: true };
}

export function validateElectionEligibilityChange(
  state: AppState,
  electionId: string,
  candidateId: string
): GuardResult {
  const persona = PERSONAS[state.activePersonaId];
  const rbac = checkPersonaPermission(persona, 'canManageElections');
  if (!rbac.allowed) return rbac;

  const election = state.elections.find((e) => e.id === electionId);
  if (!election) return { allowed: false, title: 'Election Not Found', reason: 'Target election does not exist.' };
  const circle = state.circles.find((c) => c.id === election.circleId);
  const writeReason = getWriteBlockReason(state.systemState, circle);
  if (writeReason) return { allowed: false, title: 'Action Blocked', reason: writeReason };

  if (election.status === 'Results Published' || election.status === 'Appointment Recorded') {
    return {
      allowed: false,
      title: 'Closed Election Cannot Be Modified',
      reason: `Candidate eligibility cannot be altered after "${election.status}".`,
    };
  }
  const exists = election.candidates.some((c) => c.id === candidateId);
  if (!exists) return { allowed: false, title: 'Candidate Not Found', reason: 'Candidate record does not exist.' };
  return { allowed: true };
}

/**
 * 6. Vote Creation & Closure Verification Guards
 */
export function validateCreateVoteOrPoll(
  state: AppState,
  circleId: string,
  payload: {
    kind: 'Formal Binding Vote' | 'Non-Binding Informal Poll';
    title: string;
    motionText: string;
    closesAt: string;
    options: string[];
  }
): GuardResult {
  const persona = PERSONAS[state.activePersonaId];
  const canCreate = persona.permissions.canReviewProposals || persona.permissions.canCloseVotes;
  if (!canCreate) {
    return {
      allowed: false,
      title: 'Officer Authority Required',
      reason: `${persona.shortName} cannot publish circle votes or polls. Switch persona to Secretary (Grace M.), Chairperson (David N.), or Election Admin (Sarah W.).`,
    };
  }
  const circle = state.circles.find((c) => c.id === circleId);
  const writeReason = getWriteBlockReason(state.systemState, circle);
  if (writeReason) return { allowed: false, title: 'Action Blocked', reason: writeReason };
  if (!circle) return { allowed: false, title: 'Circle Not Found', reason: 'Target circle does not exist.' };

  if (!payload.title.trim() || !payload.motionText.trim() || !payload.closesAt.trim()) {
    return {
      allowed: false,
      title: 'Incomplete Motion Details',
      reason: 'Title, motion text, and EAT closing deadline are required.',
    };
  }
  const cleanOptions = Array.from(new Set(payload.options.map((o) => o.trim()).filter(Boolean)));
  if (cleanOptions.length < 2) {
    return {
      allowed: false,
      title: 'Minimum Two Ballot Options Required',
      reason: 'Provide at least two distinct ballot options.',
    };
  }
  return { allowed: true };
}

export function validateVoteClosure(
  state: AppState,
  voteId: string
): GuardResult & { quorumMet?: boolean; passed?: boolean; tallyVerified?: boolean } {
  const persona = PERSONAS[state.activePersonaId];
  const rbac = checkPersonaPermission(persona, 'canCloseVotes');
  if (!rbac.allowed) return rbac;

  const vote = state.votes.find((v) => v.id === voteId);
  if (!vote) {
    return { allowed: false, title: 'Vote Not Found', reason: 'Target motion does not exist.' };
  }
  const circle = state.circles.find((c) => c.id === vote.circleId);
  const writeReason = getWriteBlockReason(state.systemState, circle);
  if (writeReason) return { allowed: false, title: 'Action Blocked', reason: writeReason };

  if (vote.status === 'Closed & Validated') {
    return {
      allowed: false,
      title: 'Vote Already Closed',
      reason: `${vote.code} has already been validated and logged to Decisions.`,
    };
  }

  const aggregateSum = vote.options.reduce((sum, o) => sum + o.count, 0);
  const tallyVerified = aggregateSum === vote.castCount;
  const quorumMet = vote.castCount >= vote.quorumRequired;
  const forCount = vote.options[0]?.count ?? 0;
  const againstCount = vote.options[1]?.count ?? 0;
  const passed = quorumMet && forCount > againstCount;

  return { allowed: true, quorumMet, passed, tallyVerified };
}

/**
 * 7. Sequential Proposal Lifecycle Guard
 */
const ALLOWED_PROPOSAL_NEXT: Record<GovProposal['stage'], GovProposal['stage'][]> = {
  Draft: ['Officer Review', 'Open Discussion'],
  'Officer Review': ['Open Discussion'],
  'Open Discussion': ['Voting'],
  Voting: ['Decided'],
  Decided: [],
};

export function validateProposalStageTransition(
  persona: Persona,
  proposal: GovProposal | undefined,
  nextStage: 'Open Discussion' | 'Voting' | 'Decided'
): GuardResult {
  const rbac = checkPersonaPermission(persona, 'canReviewProposals');
  if (!rbac.allowed) return rbac;
  if (!proposal) {
    return { allowed: false, title: 'Proposal Not Found', reason: 'Target proposal does not exist.' };
  }
  const validTargets = ALLOWED_PROPOSAL_NEXT[proposal.stage] ?? [];
  if (!validTargets.includes(nextStage)) {
    return {
      allowed: false,
      title: 'Invalid Lifecycle Transition',
      reason: `Proposal ${proposal.code} is in "${proposal.stage}" and cannot jump directly to "${nextStage}".`,
    };
  }
  return { allowed: true };
}

/**
 * 8. Three-Stage Minutes Integrity Guards (Draft -> Reviewed -> Finalised & Locked)
 */
export function validateCreateMinutesDraft(
  state: AppState,
  circleId: string,
  meetingId: string
): GuardResult {
  const persona = PERSONAS[state.activePersonaId];
  const rbac = checkPersonaPermission(persona, 'canFinaliseMinutes');
  if (!rbac.allowed) return rbac;

  const circle = state.circles.find((c) => c.id === circleId);
  const writeReason = getWriteBlockReason(state.systemState, circle);
  if (writeReason) return { allowed: false, title: 'Action Blocked', reason: writeReason };

  const meeting = state.meetings.find((m) => m.id === meetingId && m.circleId === circleId);
  if (!meeting) {
    return {
      allowed: false,
      title: 'Linked Sitting Required',
      reason: 'Select a valid scheduled or completed sitting so sitting & quorum references are preserved.',
    };
  }
  return { allowed: true };
}

export function validateMinutesReview(
  persona: Persona,
  minutes: GovMinutesRecord | undefined
): GuardResult {
  const canReview = persona.permissions.canFinaliseMinutes || persona.permissions.canReviewProposals;
  if (!canReview) {
    return {
      allowed: false,
      title: 'Minutes Review Role Required',
      reason: `${persona.shortName} cannot mark minutes as Reviewed. Switch persona to Secretary (Grace M.) or Chairperson (David N.).`,
    };
  }
  if (!minutes) {
    return { allowed: false, title: 'Minutes Not Found', reason: 'Target minutes record does not exist.' };
  }
  if (minutes.status === 'Finalised & Locked') {
    return {
      allowed: false,
      title: 'Minutes Already Finalised & Locked',
      reason: `${minutes.code} is permanently locked and cannot revert to Reviewed.`,
    };
  }
  if (minutes.status === 'Reviewed') {
    return {
      allowed: false,
      title: 'Already Reviewed',
      reason: `${minutes.code} has already been marked Reviewed and is ready for final lock.`,
    };
  }
  return { allowed: true };
}

export function validateMinutesSectionEdit(
  persona: Persona,
  minutes: GovMinutesRecord | undefined
): GuardResult {
  const rbac = checkPersonaPermission(persona, 'canFinaliseMinutes');
  if (!rbac.allowed) return rbac;
  if (!minutes) {
    return { allowed: false, title: 'Minutes Not Found', reason: 'Target minutes record does not exist.' };
  }
  if (minutes.status === 'Finalised & Locked') {
    return {
      allowed: false,
      title: 'Minutes Record Is Immutable',
      reason: `${minutes.code} is Finalised & Locked. Use a non-destructive Formal Amendment instead.`,
    };
  }
  return { allowed: true };
}

export function validateMinutesFinalisation(
  persona: Persona,
  minutes: GovMinutesRecord | undefined
): GuardResult {
  const rbac = checkPersonaPermission(persona, 'canFinaliseMinutes');
  if (!rbac.allowed) return rbac;
  if (!minutes) {
    return { allowed: false, title: 'Minutes Not Found', reason: 'Target minutes record does not exist.' };
  }
  if (minutes.status === 'Finalised & Locked') {
    return {
      allowed: false,
      title: 'Already Finalised & Locked',
      reason: `${minutes.code} was already locked and cannot be re-finalised.`,
    };
  }
  return { allowed: true };
}

/**
 * 9. Invitation Integrity Guards (Safeguard 1)
 * Enforces officer authority ceiling (no privilege escalation), expiry, revocation,
 * single-use redemption locks, and duplicate-membership prevention.
 */
export const INVITE_ROLE_REQUIRED_PERMISSIONS: Record<CircleInviteRole, PersonaPermissionKey[]> = {
  'Voting Member': [],
  'Committee Member': ['canScheduleMeetings', 'canReviewProposals'],
  Secretary: ['canScheduleMeetings', 'canFinaliseMinutes'],
  Treasurer: ['canReconcileMoney'],
  'Welfare Officer': ['canReviewWelfare'],
};

function permissionsForCircleRoles(circleRoles: readonly string[]): Set<PersonaPermissionKey> {
  const permissions = new Set<PersonaPermissionKey>();
  const roleNames = new Set(circleRoles.map((role) => role.trim().toLowerCase()));
  const permissionsByRole: Record<string, PersonaPermissionKey[]> = {
    'committee member': [
      'canScheduleMeetings',
      'canManageAttendance',
      'canReviewProposals',
      'canModerateDiscussion',
      'canCloseVotes',
    ],
    secretary: ['canScheduleMeetings', 'canManageAttendance', 'canReviewProposals', 'canModerateDiscussion', 'canFinaliseMinutes'],
    treasurer: ['canReconcileMoney'],
    'welfare officer': ['canReviewWelfare'],
    chairperson: [
      'canScheduleMeetings',
      'canManageAttendance',
      'canReviewProposals',
      'canModerateDiscussion',
      'canCloseVotes',
      'canFinaliseMinutes',
      'canEditGovRules',
    ],
    'founder/chairperson': [
      'canScheduleMeetings',
      'canManageAttendance',
      'canReviewProposals',
      'canModerateDiscussion',
      'canCloseVotes',
      'canFinaliseMinutes',
      'canEditGovRules',
    ],
    'election admin': ['canCloseVotes', 'canManageElections', 'canEditGovRules'],
    'committee admin': [
      'canScheduleMeetings',
      'canManageAttendance',
      'canReviewProposals',
      'canModerateDiscussion',
      'canCloseVotes',
      'canManageElections',
      'canEditGovRules',
    ],
    owner: [
      'canScheduleMeetings',
      'canManageAttendance',
      'canReviewProposals',
      'canModerateDiscussion',
      'canCloseVotes',
      'canManageElections',
      'canFinaliseMinutes',
      'canEditGovRules',
      'canReconcileMoney',
      'canReviewWelfare',
    ],
    administrator: [
      'canScheduleMeetings',
      'canManageAttendance',
      'canReviewProposals',
      'canModerateDiscussion',
      'canCloseVotes',
      'canManageElections',
      'canFinaliseMinutes',
      'canEditGovRules',
      'canReconcileMoney',
      'canReviewWelfare',
    ],
  };

  for (const [role, rolePermissions] of Object.entries(permissionsByRole)) {
    if (roleNames.has(role)) rolePermissions.forEach((permission) => permissions.add(permission));
  }
  return permissions;
}

export function canIssuerAssignRole(
  issuer: Persona,
  role: CircleInviteRole,
  circleRoles?: readonly string[],
): boolean {
  const required = INVITE_ROLE_REQUIRED_PERMISSIONS[role] ?? [];
  const permissions = circleRoles
    ? permissionsForCircleRoles(circleRoles)
    : new Set(
        (Object.keys(issuer.permissions) as PersonaPermissionKey[]).filter(
          (permission) => issuer.permissions[permission],
        ),
      );
  return required.every((perm) => permissions.has(perm));
}

export function canPersonaIssueAnyInvite(persona: Persona, circleRoles?: readonly string[]): boolean {
  const permissions = circleRoles
    ? permissionsForCircleRoles(circleRoles)
    : new Set(
        (Object.keys(persona.permissions) as PersonaPermissionKey[]).filter(
          (permission) => persona.permissions[permission],
        ),
      );
  return (
    permissions.has('canScheduleMeetings') ||
    permissions.has('canEditGovRules') ||
    permissions.has('canManageElections') ||
    permissions.has('canReconcileMoney') ||
    permissions.has('canReviewWelfare')
  );
}

export function validateIssueInvite(
  state: AppState,
  circleId: string,
  assignedRole: CircleInviteRole,
  targetContact: string,
  expiresInHours: number
): GuardResult {
  const issuer = PERSONAS[state.activePersonaId];
  const circle = state.circles.find((c) => c.id === circleId);
  const writeReason = getWriteBlockReason(state.systemState, circle);
  if (writeReason) return { allowed: false, title: 'Action Blocked', reason: writeReason };
  if (!circle) return { allowed: false, title: 'Circle Not Found', reason: 'Target circle could not be verified.' };

  const circleRoles = getEffectiveCircleRoles(state, state.activePersonaId, circleId);
  if (!canPersonaIssueAnyInvite(issuer, circleRoles)) {
    return {
      allowed: false,
      title: 'Officer Authority Required to Issue Invites',
      reason: `${issuer.shortName} holds Voting Member standing only. Switch to an Officer persona to issue circle invite codes.`,
    };
  }
  if (!canIssuerAssignRole(issuer, assignedRole, circleRoles)) {
    return {
      allowed: false,
      title: 'Role Escalation Blocked (Authority Ceiling)',
      reason: `${issuer.shortName} cannot issue a "${assignedRole}" invite because that role exceeds the issuing officer's constitutional authority.`,
    };
  }
  if (targetContact.trim().length < 3) {
    return {
      allowed: false,
      title: 'Recipient Reference Required',
      reason: 'Enter the invited member name, email, or Kenyan phone number.',
    };
  }
  if (!Number.isFinite(expiresInHours) || expiresInHours < 1 || expiresInHours > 720) {
    return {
      allowed: false,
      title: 'Invalid Expiry Window',
      reason: 'Invitation expiry must be between 1 hour and 30 days (720 hours).',
    };
  }
  return { allowed: true };
}

export function validateRevokeInvite(state: AppState, inviteId: string): GuardResult {
  const actor = PERSONAS[state.activePersonaId];
  const invite = state.circleInviteCodes.find((i) => i.id === inviteId);
  if (!invite) return { allowed: false, title: 'Invite Not Found', reason: 'Invitation record does not exist.' };
  const circle = state.circles.find((c) => c.id === invite.circleId);
  const writeReason = getWriteBlockReason(state.systemState, circle);
  if (writeReason) return { allowed: false, title: 'Action Blocked', reason: writeReason };

  const circleRoles = getEffectiveCircleRoles(state, state.activePersonaId, invite.circleId);
  if (!canPersonaIssueAnyInvite(actor, circleRoles)) {
    return {
      allowed: false,
      title: 'Officer Authority Required',
      reason: `${actor.shortName} cannot revoke circle invitations.`,
    };
  }
  if (invite.status !== 'Active') {
    return {
      allowed: false,
      title: 'Cannot Revoke Invite',
      reason: `Invite ${invite.code} is already "${invite.status}".`,
    };
  }
  return { allowed: true };
}

export function validateRedeemInvite(
  state: AppState,
  rawCode: string,
  nowMs = Date.now()
): GuardResult {
  const normalized = rawCode.trim().toUpperCase();
  if (!normalized) {
    return { allowed: false, title: 'Invite Code Required', reason: 'Enter a valid single-use invite code (e.g. INV-KBC-7421).' };
  }
  const writeReason = getWriteBlockReason(state.systemState);
  if (writeReason) return { allowed: false, title: 'Action Blocked', reason: writeReason };

  const invite = state.circleInviteCodes.find((i) => i.code.toUpperCase() === normalized);
  if (!invite) {
    return { allowed: false, title: 'Invite Code Not Recognised', reason: `No circle invitation matches code "${normalized}".` };
  }
  if (invite.status === 'Revoked') {
    return {
      allowed: false,
      title: 'Invite Code Revoked',
      reason: `${invite.code} was revoked by ${invite.revokedBy ?? 'a circle officer'} and can no longer be redeemed.`,
    };
  }
  if (invite.status === 'Redeemed') {
    return {
      allowed: false,
      title: 'Single-Use Invite Already Redeemed',
      reason: `${invite.code} is single-use and was already redeemed${invite.redeemedByName ? ` by ${invite.redeemedByName}` : ''}.`,
    };
  }
  const expiresMs = Date.parse(invite.expiresAt);
  if (invite.status === 'Expired' || (Number.isFinite(expiresMs) && nowMs > expiresMs)) {
    return {
      allowed: false,
      title: 'Invite Code Expired',
      reason: `${invite.code} expired on ${invite.expiresAt.slice(0, 10)} and cannot be redeemed.`,
    };
  }
  const issuer = PERSONAS[invite.issuedByPersonaId];
  const issuerRoles = getEffectiveCircleRoles(state, invite.issuedByPersonaId, invite.circleId);
  if (!issuer || !canIssuerAssignRole(issuer, invite.assignedRole, issuerRoles)) {
    return {
      allowed: false,
      title: 'Unauthorized Role Escalation Blocked',
      reason: `${invite.code} attempts to grant "${invite.assignedRole}" beyond the issuer's constitutional authority.`,
    };
  }
  const targetCircle = state.circles.find((c) => c.id === invite.circleId);
  if (targetCircle?.status === 'Archived') {
    return {
      allowed: false,
      title: 'Circle Archived',
      reason: `${targetCircle.name} is archived and does not accept new memberships.`,
    };
  }
  const existingRoles = getEffectiveCircleRoles(state, state.activePersonaId, invite.circleId);
  const alreadyActiveMember = existingRoles.some(
    (r) => !r.toLowerCase().includes('archived') && !r.toLowerCase().includes('former')
  );
  if (alreadyActiveMember) {
    return {
      allowed: false,
      title: 'Duplicate Membership Blocked',
      reason: `${PERSONAS[state.activePersonaId].shortName} is already an active member of ${invite.circleName} (${existingRoles.join(', ')}).`,
    };
  }
  return { allowed: true };
}

/**
 * 10. Non-Identifying Receipt Hash Generator (never encodes voter option)
 */
export function generateNonIdentifyingReceipt(prefix: 'SB' | 'EL', scopeTag: string): string {
  const seg1 = Math.random().toString(16).slice(2, 6).toUpperCase().padEnd(4, 'A');
  const seg2 = Math.random().toString(16).slice(2, 6).toUpperCase().padEnd(4, 'F');
  return `${prefix}-${scopeTag.slice(-3).toUpperCase()}-${seg1}-${seg2}`;
}

/**
 * 11. Local Demonstration Audit Entry Factory
 * Note: Never accepts or logs individual secret ballot choices.
 */
export function createLocalAuditEntry(params: {
  circleId: string;
  actor: Persona;
  action: string;
  summary: string;
  ruleVersion: string;
}): GovernanceAuditEntry {
  return {
    id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC',
    circleId: params.circleId,
    actorId: params.actor.id,
    actorName: params.actor.name,
    action: params.action,
    summary: params.summary,
    ruleVersion: params.ruleVersion,
    scope: 'Client Demo Local Audit (Non-Authoritative)',
  };
}
