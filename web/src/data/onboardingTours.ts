import { CircleWorkspaceTab, GovernanceTab } from '../types/mycircle';

export interface OnboardingTourStep {
  id: string;
  label: string;
  detail: string;
  target?:
    | { experience: 'governance'; tab: GovernanceTab }
    | { experience: 'circle'; tab: CircleWorkspaceTab };
}

export interface OnboardingTour {
  id: string;
  roleLabel: string;
  matchedRoles: string[];
  title: string;
  summary: string;
  estimatedMinutes: number;
  defaultTarget:
    | { experience: 'governance'; tab: GovernanceTab }
    | { experience: 'circle'; tab: CircleWorkspaceTab };
  steps: OnboardingTourStep[];
}

export const ONBOARDING_TOURS: OnboardingTour[] = [
  {
    id: 'tour-chairperson',
    roleLabel: 'Founder / Chairperson',
    matchedRoles: ['Chairperson', 'Founder'],
    title: 'Chairperson & Constitution Setup',
    summary:
      'Configure circle constitution rules, verify quorum thresholds, issue single-use member invites, and oversee proposal lifecycles.',
    estimatedMinutes: 3,
    defaultTarget: { experience: 'governance', tab: 'proposals' },
    steps: [
      {
        id: 'chair-constitution',
        label: 'Review circle constitution & quorum rules',
        detail: 'Open Governance Admin to inspect active rule versions, quorum percentages, and constitution templates.',
        target: { experience: 'governance', tab: 'admin' },
      },
      {
        id: 'chair-invites',
        label: 'Issue a single-use member invitation',
        detail: 'Generate a role-scoped invitation code with expiry controls from Governance Admin.',
        target: { experience: 'governance', tab: 'admin' },
      },
      {
        id: 'chair-proposals',
        label: 'Review & advance a live proposal',
        detail: 'Inspect revision history, pin a clarification, and record an Officer Review note before moving a proposal to Voting.',
        target: { experience: 'governance', tab: 'proposals' },
      },
    ],
  },
  {
    id: 'tour-treasurer',
    roleLabel: 'Treasurer',
    matchedRoles: ['Treasurer'],
    title: 'External Ledger & 3-Stage Reconciliation',
    summary:
      'Verify member M-Pesa Paybill and Bank EFT declarations against external bank/mobile-money statements with full audit continuity.',
    estimatedMinutes: 2,
    defaultTarget: { experience: 'circle', tab: 'money' },
    steps: [
      {
        id: 'treas-declarations',
        label: 'Inspect pending external payment declarations',
        detail: 'Open the Circle Finance tab to review member-submitted Paybill and Bank EFT reference codes.',
        target: { experience: 'circle', tab: 'money' },
      },
      {
        id: 'treas-reconcile',
        label: 'Complete 3-stage statement reconciliation',
        detail: 'Match a declared reference against your external statement and confirm reconciliation to update the immutable ledger.',
        target: { experience: 'circle', tab: 'money' },
      },
      {
        id: 'treas-overview',
        label: 'Verify circle pool totals & audit trail',
        detail: 'Confirm the reconciled balance reflects accurately in the Circle Overview summary.',
        target: { experience: 'circle', tab: 'overview' },
      },
    ],
  },
  {
    id: 'tour-secretary-welfare',
    roleLabel: 'Secretary & Welfare Officer',
    matchedRoles: ['Secretary', 'Welfare Officer'],
    title: 'Sittings, Immutable Minutes & Welfare Intake',
    summary:
      'Issue 14-day sitting notices, track live quorum attendance, lock 13-section immutable minutes, and triage confidential welfare requests.',
    estimatedMinutes: 3,
    defaultTarget: { experience: 'governance', tab: 'meetings' },
    steps: [
      {
        id: 'sec-meeting',
        label: 'Schedule a sitting & check quorum attendance',
        detail: 'Open Meetings to schedule a sitting with EAT dates and check members in as quorum crosses the threshold.',
        target: { experience: 'governance', tab: 'meetings' },
      },
      {
        id: 'sec-minutes',
        label: 'Review & lock 13-section immutable minutes',
        detail: 'Open Minutes to complete structured sections and finalise the official record.',
        target: { experience: 'governance', tab: 'minutes' },
      },
      {
        id: 'sec-welfare',
        label: 'Review confidential welfare intake',
        detail: 'Open the Circle Welfare tab to triage support requests with officer-only privacy controls.',
        target: { experience: 'circle', tab: 'welfare' },
      },
    ],
  },
  {
    id: 'tour-election-admin',
    roleLabel: 'Election Admin',
    matchedRoles: ['Election Admin'],
    title: 'Ceremonial Election & Secret Ballot Tally',
    summary:
      'Vet candidate eligibility, open formal secret ballot voting, and publish auditable election tallies without exposing individual ballots.',
    estimatedMinutes: 3,
    defaultTarget: { experience: 'governance', tab: 'votes' },
    steps: [
      {
        id: 'elec-vet',
        label: 'Verify candidate eligibility',
        detail: 'Open Votes & Elections to review nominated candidates and confirm eligibility status.',
        target: { experience: 'governance', tab: 'votes' },
      },
      {
        id: 'elec-open',
        label: 'Open secret ballot voting window',
        detail: 'Transition a vetted election to active voting and confirm privacy-preserving ballot receipts.',
        target: { experience: 'governance', tab: 'votes' },
      },
      {
        id: 'elec-tally',
        label: 'Publish verified tally & record appointment',
        detail: 'Close voting once quorum is met, publish the aggregate tally, and record the official appointment.',
        target: { experience: 'governance', tab: 'votes' },
      },
    ],
  },
  {
    id: 'tour-member',
    roleLabel: 'Voting Member',
    matchedRoles: ['Voting Member', 'Committee Member', 'Advisory Elder'],
    title: 'Member Participation & Secret Ballot',
    summary:
      'Learn how to cast a privacy-preserving secret ballot, submit external contribution declarations, and track your Participation Passport.',
    estimatedMinutes: 2,
    defaultTarget: { experience: 'governance', tab: 'votes' },
    steps: [
      {
        id: 'mem-vote',
        label: 'Explore Formal Binding Votes vs Informal Polls',
        detail: 'Open Governance Votes & Elections to see the visual distinction and 3-step secret ballot ceremony.',
        target: { experience: 'governance', tab: 'votes' },
      },
      {
        id: 'mem-finance',
        label: 'Submit or inspect contribution declarations',
        detail: 'Open Circle Finance to declare an external M-Pesa Paybill or Bank EFT payment for Treasurer verification.',
        target: { experience: 'circle', tab: 'money' },
      },
      {
        id: 'mem-meetings',
        label: 'RSVP to upcoming circle sittings',
        detail: 'Open Governance Meetings to RSVP Attending or Apologies and inspect published agendas.',
        target: { experience: 'governance', tab: 'meetings' },
      },
    ],
  },
];

/**
 * Resolves the ordered list of onboarding tours eligible for the user's
 * actual PostgreSQL role names in the active circle.
 */
export function resolveOnboardingTours(roleNames: string[]): OnboardingTour[] {
  const normalized = new Set(roleNames.map((r) => r.trim().toLowerCase()));
  const matched = ONBOARDING_TOURS.filter((tour) =>
    tour.matchedRoles.some((role) => normalized.has(role.toLowerCase())),
  );

  if (matched.length > 0) {
    return matched;
  }

  // Fallback to general Voting Member tour for authenticated members
  return [ONBOARDING_TOURS[ONBOARDING_TOURS.length - 1]];
}
