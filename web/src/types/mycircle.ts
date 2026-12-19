export type ExperienceMode = 'public' | 'member' | 'governance' | 'admin';

export type AdminTab = 'overview' | 'circles' | 'users' | 'verifications' | 'support' | 'audit';

export type PublicRoute =
  | '/'
  | '/how-it-works'
  | '/explore'
  | '/discover'
  | `/circles/${string}`
  | '/features'
  | '/solutions'
  | `/solutions/${string}`
  | '/about'
  | '/trust'
  | '/pricing'
  | '/help'
  | '/contact'
  | '/login'
  | '/register'
  | '/forgot-password'
  | '/privacy'
  | '/terms'
  | '/community-guidelines'
  | '/cookies'
  | '/accessibility'
  | '/support';

export type MemberPersonalTab =
  | 'home'
  | 'feed'
  | 'my-circles'
  | 'people'
  | 'events'
  | 'merry-go-round'
  | 'my-money'
  | 'opportunities'
  | 'skills'
  | 'passport'
  | 'inbox'
  | 'profile';

export type CircleWorkspaceTab =
  | 'overview'
  | 'money'
  | 'welfare'
  | 'meetings'
  | 'goals'
  | 'disputes'
  | 'members';

export type GovernanceTab =
  | 'overview'
  | 'meetings'
  | 'agendas'
  | 'proposals'
  | 'votes'
  | 'decisions'
  | 'resolutions'
  | 'minutes'
  | 'admin';

export type PersonaId = 'amina' | 'brian' | 'grace' | 'david' | 'sarah';

export type SystemStateMode =
  | 'active'
  | 'suspended'
  | 'archived'
  | 'offline'
  | 'restricted';

export type LanguageCode = 'en' | 'sw';

export interface Persona {
  id: PersonaId;
  name: string;
  shortName: string;
  initials: string;
  email: string;
  phone: string;
  location: string;
  memberSince: string;
  rolesByCircle: Record<string, string[]>;
  permissions: {
    canScheduleMeetings: boolean;
    canManageAttendance: boolean;
    canReviewProposals: boolean;
    canModerateDiscussion: boolean;
    canCloseVotes: boolean;
    canManageElections: boolean;
    canFinaliseMinutes: boolean;
    canEditGovRules: boolean;
    canReconcileMoney: boolean;
    canReviewWelfare: boolean;
  };
  bio: string;
}

export interface PublicCircleListing {
  slug: string;
  name: string;
  tagline: string;
  category: 'Investment Club' | 'Chama' | 'Welfare Group' | 'Association' | 'Established Org';
  region: string;
  memberCount: number;
  foundedYear: number;
  privacy: 'Public Profile' | 'Private / Invite-Only';
  monthlyContributionKES: number;
  meetingCadence: string;
  verifiedGovernance: boolean;
  highlights: string[];
  description: string;
  rulesSummary: string[];
  accentHue: 'forest' | 'amber' | 'sage' | 'earth';
}

export interface MemberCircle {
  id: string;
  slug: string;
  name: string;
  type: string;
  status: 'Active' | 'Archived';
  location: string;
  ruleVersion: string;
  quorumPercent: number;
  memberCount: number;
  eligibleVoters: number;
  treasurySampleKES: number;
  pendingContributionsKES: number;
  monthlyDueKES: number;
  nextMeetingDate: string;
  myStanding: 'In Good Standing' | 'Pending Declaration' | 'Read-Only Archive';
  description: string;
}

export interface CircleInvitation {
  id: string;
  circleName: string;
  category: string;
  invitedBy: string;
  location: string;
  monthlyDueKES: number;
  note: string;
  status: 'Pending' | 'Accepted' | 'Declined';
}

export interface LedgerEntry {
  id: string;
  circleId: string;
  memberName: string;
  type: 'Contribution' | 'Loan Repayment' | 'Welfare Levy' | 'Project Disbursement';
  amountKES: number;
  date: string;
  channel: 'M-Pesa Paybill (External)' | 'Bank EFT (External)' | 'Sacco Standing Order';
  referenceCode: string;
  status: 'Member-Submitted Pending' | 'Sample Reconciled';
  note?: string;
  /** Preserves matched external statement evidence alongside original member declaration */
  statementEvidence?: {
    batchId: string;
    parsedRefCode: string;
    parsedAmountKES: number;
    parsedDate: string;
    rawLine: string;
    reviewedBy: string;
    reconciledBy: string;
    reconciledAt: string;
  };
}

export interface LoanRecord {
  id: string;
  circleId: string;
  borrowerName: string;
  purpose: string;
  principalKES: number;
  balanceKES: number;
  monthlyInstallmentKES: number;
  dueDate: string;
  status: 'Active' | 'Pending Review' | 'Completed';
  guarantors: string[];
}

export interface OpportunityItem {
  id: string;
  title: string;
  organization: string;
  circleSource: string;
  category: 'Tender' | 'Co-Investment' | 'Grant' | 'Advisory' | 'Supplier Contract';
  location: string;
  valueLabel: string;
  deadline: string;
  description: string;
  requirements: string[];
  saved: boolean;
  applicationStatus?: 'Submitted' | 'Under Review' | 'Withdrawn';
  applicationNote?: string;
}

export interface SkillItem {
  id: string;
  name: string;
  category: string;
  level: 'Practitioner' | 'Lead' | 'Mentor';
  offeringExchange: boolean;
}

export interface MentorshipRequest {
  id: string;
  counterpartName: string;
  counterpartRole: string;
  topic: string;
  direction: 'Incoming' | 'Outgoing';
  status: 'Pending' | 'Accepted' | 'Declined';
  message: string;
  date: string;
}

export interface SkillExchangeItem {
  id: string;
  memberName: string;
  circleName: string;
  offering: string;
  seeking: string;
  location: string;
  requested?: boolean;
}

export interface PassportShare {
  id: string;
  recipient: string;
  purpose: string;
  createdAt: string;
  expiresAt: string;
  categories: string[];
  status: 'Active' | 'Revoked';
  tokenCode: string;
}

export interface InboxThread {
  id: string;
  subject: string;
  senderName: string;
  senderRole: string;
  circleName: string;
  category: 'Governance' | 'Welfare (Confidential)' | 'Finance' | 'Mentorship';
  confidential: boolean;
  unread: boolean;
  timestamp: string;
  safePreview: string;
  messages: {
    id: string;
    author: string;
    time: string;
    body: string;
    isSelf?: boolean;
  }[];
}

export interface WelfareRequest {
  id: string;
  circleId: string;
  requesterName: string;
  category: 'Medical Support' | 'Bereavement' | 'Emergency Relocation' | 'Education Hardship';
  requestedKES: number;
  submittedAt: string;
  status: 'Private Intake' | 'Under Officer Review' | 'Approved for Support' | 'Closed';
  confidentialSummary: string;
  officerNote?: string;
  isOwnRequest: boolean;
}

export interface DisputeCase {
  id: string;
  circleId: string;
  reference: string;
  topic: string;
  filedAt: string;
  stage: 'Neutral Intake' | 'Voluntary Mediation Scheduled' | 'Agreement Drafted' | 'Resolved';
  mediator: string;
  summary: string;
  confidential: boolean;
}

export interface GoalProjectItem {
  id: string;
  circleId: string;
  kind: 'Goal' | 'Project' | 'Task';
  title: string;
  owner: string;
  targetKES?: number;
  raisedKES?: number;
  progress: number;
  dueDate: string;
  status: 'On Track' | 'Needs Attention' | 'Completed';
  linkedResolutionId?: string;
  description: string;
  milestones: { id: string; label: string; done: boolean }[];
}

export interface PrivacySettings {
  showPhoneInDirectory: boolean;
  showEmailInDirectory: boolean;
  showSkillsPublicly: boolean;
  showAttendanceStanding: boolean;
  allowMentorshipRequests: boolean;
  passportCategories: {
    contributions: boolean;
    loanStanding: boolean;
    attendance: boolean;
    roles: boolean;
  };
}

/* --- GOVERNANCE SUITE (SPEC 04) TYPES --- */

export interface GovMeeting {
  id: string;
  circleId: string;
  title: string;
  meetingType: 'Monthly Ordinary' | 'Special General Meeting' | 'Annual General Meeting' | 'Committee Review';
  date: string;
  timeEAT: string;
  location: string;
  status: 'Scheduled' | 'In Session' | 'Completed' | 'Postponed' | 'Cancelled';
  rsvpStatus: 'Attending' | 'Apologies' | 'Pending';
  quorumRequired: number;
  attendeesCheckedIn: string[];
  totalEligible: number;
  chairperson: string;
  secretary: string;
  agendaCount: number;
  historyNote?: string;
}

export interface AgendaItem {
  id: string;
  circleId: string;
  meetingId: string;
  order: number;
  title: string;
  presenter: string;
  durationMin: number;
  category: 'Opening' | 'Financial Review' | 'Decision Motion' | 'Welfare Update' | 'Election' | 'AOB';
  linkedProposalId?: string;
  notes: string;
}

export interface ProposalComment {
  id: string;
  author: string;
  role: string;
  timestamp: string;
  body: string;
  pinned?: boolean;
  moderated?: boolean;
  moderationReason?: string;
}

export interface GovProposal {
  id: string;
  code: string;
  circleId: string;
  title: string;
  proposer: string;
  stage: 'Draft' | 'Officer Review' | 'Open Discussion' | 'Voting' | 'Decided';
  revision: string;
  submittedAt: string;
  summary: string;
  budgetImpactKES?: number;
  amendmentHistory: {
    version: string;
    date: string;
    author: string;
    changeSummary: string;
  }[];
  officerReviewNote?: string;
  comments: ProposalComment[];
}

export interface GovVoteItem {
  id: string;
  code: string;
  circleId: string;
  kind: 'Formal Binding Vote' | 'Non-Binding Informal Poll';
  title: string;
  motionText: string;
  linkedProposalCode?: string;
  secretBallot: boolean;
  status: 'Open' | 'Closed & Validated';
  closesAt: string;
  quorumRequired: number;
  eligibleVoters: number;
  castCount: number;
  options: { id: string; label: string; count: number }[];
  ruleReference: string;
  receiptByPersona: Record<string, { receiptHash: string; castAt: string }>;
  /** Informal polls can show persona selection; formal secret ballots NEVER expose choice to officers */
  informalChoiceByPersona?: Record<string, string>;
}

export interface ElectionCandidate {
  id: string;
  name: string;
  standing: string;
  manifesto: string;
  nominatedBy: string;
  eligibility: 'Pending Review' | 'Verified Eligible' | 'Ineligible';
  votes: number;
}

export interface GovElection {
  id: string;
  circleId: string;
  officeTitle: string;
  termLabel: string;
  status: 'Nominations Open' | 'Voting Open' | 'Results Published' | 'Appointment Recorded';
  quorumRequired: number;
  eligibleVoters: number;
  castCount: number;
  closesAt: string;
  candidates: ElectionCandidate[];
  receiptByPersona: Record<string, { receiptHash: string; castAt: string }>;
  appointmentRecord?: {
    appointeeName: string;
    effectiveDate: string;
    recordedBy: string;
    recordCode: string;
  };
}

export interface GovDecision {
  id: string;
  code: string;
  circleId: string;
  title: string;
  outcome: 'Passed' | 'Not Carried' | 'Deferred';
  decidedDate: string;
  voteTallyLabel: string;
  quorumMet: boolean;
  quorumSnapshot: string;
  ruleVersion: string;
  summary: string;
}

export interface GovResolution {
  id: string;
  code: string;
  circleId: string;
  decisionCode: string;
  title: string;
  assignee: string;
  dueDate: string;
  status: 'Active' | 'In Progress' | 'Completed';
  linkedProjectId?: string;
  criteria: { id: string; label: string; completed: boolean }[];
  evidenceFiles: { id: string; name: string; uploadedBy: string; date: string }[];
}

export interface GovMinutesRecord {
  id: string;
  circleId: string;
  meetingId?: string;
  meetingTitle: string;
  meetingDate: string;
  code: string;
  status: 'Draft' | 'Reviewed' | 'In Review' | 'Finalised & Locked';
  chairperson: string;
  secretary: string;
  quorumRecorded: string;
  reviewedBy?: string;
  reviewedAt?: string;
  sections: { num: number; title: string; content: string }[];
  amendments: {
    id: string;
    date: string;
    author: string;
    sectionNum: number;
    note: string;
  }[];
}

export interface GovRuleSet {
  circleId: string;
  version: string;
  effectiveDate: string;
  quorumPercent: number;
  ordinaryMajorityPercent: number;
  specialMajorityPercent: number;
  noticeDays: number;
  secretBallotThresholdKES: number;
  proxyVotingAllowed: boolean;
  auditTrail: { version: string; date: string; summary: string; approvedBy: string }[];
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  time: string;
  read: boolean;
  targetExperience: ExperienceMode;
  targetTab?: string;
}

export interface ToastMessage {
  id: string;
  title: string;
  detail?: string;
  tone: 'success' | 'info' | 'warning';
}

export type PersonaPermissionKey = keyof Persona['permissions'];

export type IntegrityClassification =
  | 'Confirmed Direction'
  | 'Demonstrated Concept'
  | 'Planned Architecture'
  | 'Policy Approval Pending';

export type CircleInviteRole =
  | 'Voting Member'
  | 'Committee Member'
  | 'Secretary'
  | 'Treasurer'
  | 'Welfare Officer';

export interface CircleInviteCode {
  id: string;
  code: string;
  circleId: string;
  circleName: string;
  targetContact: string;
  assignedRole: CircleInviteRole;
  issuedByPersonaId: PersonaId;
  issuedByName: string;
  createdAt: string;
  expiresAt: string;
  singleUse: true;
  status: 'Active' | 'Redeemed' | 'Revoked' | 'Expired';
  redeemedByPersonaId?: PersonaId;
  redeemedByName?: string;
  redeemedAt?: string;
  revokedBy?: string;
  revokedAt?: string;
}

export interface GovernanceAuditEntry {
  id: string;
  timestamp: string;
  circleId: string;
  actorId: PersonaId;
  actorName: string;
  action: string;
  summary: string;
  ruleVersion: string;
  scope: 'Client Demo Local Audit (Non-Authoritative)';
}

/** Schema v4: Simulated Auth Session (never production identity) */
export interface SimulatedAuthSession {
  signedIn: boolean;
  method: 'email' | 'google' | 'passkey-preview';
  personaId: PersonaId;
  email: string;
  signedInAt: string;
  passkeyDemoEnrolled: boolean;
  scope: 'Simulated Demo Auth (Not Production Identity)';
}

/** Schema v4: Fictional Kenyan KYC Review Record (zero real IDs, selfies, or biometrics) */
export type FictionalKycStatus =
  | 'Not Submitted'
  | 'Mock Review Pending'
  | 'Mock Review Approved'
  | 'Resubmission Requested';

export interface FictionalKycRecord {
  personaId: PersonaId;
  syntheticIdRef: string;
  fictionalCounty: string;
  fictionalWard: string;
  standingDeclaration: string;
  status: FictionalKycStatus;
  submittedAt?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  officerNote?: string;
  containsRealPii: false;
}

/** Schema v4: Three-Stage Non-Custodial Statement Reconciliation */
export type StatementMatchStage =
  | 'Suggested'
  | 'Treasurer Reviewed'
  | 'Reconciled Demo';

export type StatementMatchConfidence =
  | 'Exact Ref & Amount'
  | 'Amount Variance'
  | 'Unmatched'
  | 'Duplicate Already Reconciled';

export interface StatementMatchRow {
  id: string;
  batchId: string;
  circleId: string;
  rawLine: string;
  parsedRefCode: string;
  parsedDate: string;
  parsedAmountKES: number;
  senderMask: string;
  channel: 'M-Pesa Paybill (External)' | 'Bank EFT (External)';
  confidence: StatementMatchConfidence;
  suggestedLedgerId?: string;
  suggestedMemberName?: string;
  suggestedDeclaredKES?: number;
  stage: StatementMatchStage;
  treasurerNote?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  reconciledBy?: string;
  reconciledAt?: string;
}

/** Schema v4: Clause-by-Clause Constitution Studio & Immutable Version Archive */
export type ConstitutionClauseCategory =
  | 'Membership & Quorum'
  | 'Non-Custodial Treasury'
  | 'Loans & Guarantors'
  | 'Welfare Solidarity'
  | 'Elections & Officers'
  | 'Disputes & Dissolution';

export interface ConstitutionClause {
  id: string;
  articleNumber: string;
  title: string;
  category: ConstitutionClauseCategory;
  body: string;
}

export interface ConstitutionVersionSnapshot {
  version: string;
  adoptedAt: string;
  adoptedBy: string;
  frameworkLabel: string;
  noticeDays: number;
  summary: string;
  clauses: ConstitutionClause[];
}

export interface CircleConstitutionState {
  circleId: string;
  templateName: string;
  activeVersion: string;
  adoptedHistory: ConstitutionVersionSnapshot[];
  draftClauses: ConstitutionClause[];
  draftNoticeDays: number;
  draftFrameworkLabel: string;
  hasUnadoptedDraft: boolean;
  lastDraftUpdatedAt?: string;
  lastDraftUpdatedBy?: string;
}

/** Schema v4: Configurable EAT Sitting Notices */
export interface DispatchedSittingNotice {
  id: string;
  circleId: string;
  meetingId: string;
  meetingTitle: string;
  noticeType: 'Statutory Sitting Notice' | 'RSVP Reminder' | 'Redacted Welfare Alert';
  channel: 'WhatsApp Share' | 'SMS Copy' | 'Email Draft';
  language: LanguageCode;
  configuredNoticeDays: number;
  daysBeforeSitting: number;
  meetsConstitutionalWindow: boolean;
  dispatchedBy: string;
  dispatchedAt: string;
  recipientCount: number;
  previewText: string;
}

/** Schema v4: Anonymized Simulated Neutral Mediation Dossier */
export type MediationDossierStage =
  | 'Intake'
  | 'Voluntary Mediation'
  | 'Neutral Panel Review'
  | 'Settled / Closed';

export interface MediationDossier {
  id: string;
  disputeId: string;
  circleId: string;
  caseCode: string;
  partyAAlias: string;
  partyBAlias: string;
  linkedClauseRef: string;
  stage: MediationDossierStage;
  evidenceChecklist: { id: string; label: string; verified: boolean }[];
  neutralNotes: { id: string; author: string; timestamp: string; body: string }[];
  disclaimerAccepted: boolean;
}

export interface AppState {
  schemaVersion?: number;
  experience: ExperienceMode;
  publicRoute: PublicRoute;
  memberTab: MemberPersonalTab;
  workspaceScope: 'personal' | 'circle';
  circleTab: CircleWorkspaceTab;
  governanceTab: GovernanceTab;
  activeCircleId: string;
  activePersonaId: PersonaId;
  systemState: SystemStateMode;
  language: LanguageCode;
  reducedMotion: boolean;
  demoBarExpanded: boolean;
  activeJourneyId: string | null;
  searchOpen: boolean;
  coverageDrawerOpen: boolean;

  circles: MemberCircle[];
  invitations: CircleInvitation[];
  circleInviteCodes: CircleInviteCode[];
  circleMemberRoles: Record<string, Partial<Record<PersonaId, string[]>>>;
  onboardingCompletedIds: string[];
  onboardingDismissed: boolean;
  ledger: LedgerEntry[];
  loans: LoanRecord[];
  opportunities: OpportunityItem[];
  skills: SkillItem[];
  mentorshipRequests: MentorshipRequest[];
  skillExchanges: SkillExchangeItem[];
  passportShares: PassportShare[];
  inbox: InboxThread[];
  welfareRequests: WelfareRequest[];
  disputes: DisputeCase[];
  goalsProjects: GoalProjectItem[];
  privacy: PrivacySettings;
  notifications: AppNotification[];

  meetings: GovMeeting[];
  agendas: AgendaItem[];
  proposals: GovProposal[];
  votes: GovVoteItem[];
  elections: GovElection[];
  decisions: GovDecision[];
  resolutions: GovResolution[];
  minutes: GovMinutesRecord[];
  ruleSets: Record<string, GovRuleSet>;
  governanceAuditLog: GovernanceAuditEntry[];

  // Schema v4 additions (backward-compatible migration from v1/v2/v3)
  simulatedAuth: SimulatedAuthSession;
  kycRecords: Record<PersonaId, FictionalKycRecord>;
  statementMatchRows: StatementMatchRow[];
  constitutions: Record<string, CircleConstitutionState>;
  dispatchedNotices: DispatchedSittingNotice[];
  mediationDossiers: MediationDossier[];
  processedOperationIds: Record<string, string>;
}
