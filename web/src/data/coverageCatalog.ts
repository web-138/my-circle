import {
  CircleWorkspaceTab,
  ExperienceMode,
  GovernanceTab,
  MemberPersonalTab,
  PersonaId,
  PublicRoute,
} from '../types/mycircle';

export type CoverageStatus =
  | 'Live & Interactive (Mock)'
  | 'Newly Built & Verified (Mock)'
  | 'Mock UI Ready · Wiring Pending'
  | 'Backend-Only Milestone';

export type CoverageEcosystem = 'Public' | 'Member' | 'Governance' | 'Backend';

export type IntegrityClassification =
  | 'Client Demo Guarded'
  | 'Async Repository Adapter (Mock)'
  | 'Read-Only / Editorial'
  | 'Requires Authoritative Backend';

export interface CoverageDeepLink {
  experience: ExperienceMode;
  publicRoute?: PublicRoute;
  memberTab?: MemberPersonalTab;
  circleId?: string;
  circleTab?: CircleWorkspaceTab;
  governanceTab?: GovernanceTab;
  recommendedPersona?: PersonaId;
}

export interface VerificationEvidence {
  guardedAction: string;
  persistenceKey: string;
  regressionTestId: string;
  safeguardSummary: string;
}

export interface BackendContractHint {
  repositoryInterface: string;
  firestoreCollections: string;
  wiringNotes: string;
}

export interface CoverageEntry {
  id: string;
  title: string;
  ecosystem: CoverageEcosystem;
  category: string;
  status: CoverageStatus;
  integrity: IntegrityClassification;
  requiredRole: string;
  summary: string;
  deepLink?: CoverageDeepLink;
  verificationEvidence?: VerificationEvidence;
  backendContract?: BackendContractHint;
  gapRationale?: string;
}

export const COVERAGE_CATALOG: CoverageEntry[] = [
  // =========================================================================
  // MOCK UI READY · WIRING PENDING (6 Spark + Vercel Frontend Mock Workflows)
  // =========================================================================
  {
    id: 'mock-auth-kyc',
    title: 'Simulated Auth, Passkey UX Preview & Fictional Kenyan KYC Review',
    ecosystem: 'Member',
    category: 'Identity & Privacy (Mock)',
    status: 'Mock UI Ready · Wiring Pending',
    integrity: 'Async Repository Adapter (Mock)',
    requiredRole: 'Member (Synthetic KYC) · Officer (Dual-Control Review)',
    summary:
      'Simulated sign-in & Passkey preview paired with fictional Kenyan identity records (SYN-KE-••••XXXX). Actively rejects 7–9 digit real ID patterns, forbids real documents/selfies/biometrics, and blocks officer self-vetting.',
    deepLink: {
      experience: 'member',
      memberTab: 'profile',
    },
    verificationEvidence: {
      guardedAction: 'AuthKycRepository.simulateSignIn() / submitFictionalKyc() / reviewFictionalKyc()',
      persistenceKey: 'mycircle_unified_demo_v1 (schemaVersion: 4 · simulatedAuth, kycRecords)',
      regressionTestId: 'VERIFY-AUTH-KYC-FICTIONAL (8 assertions)',
      safeguardSummary:
        'Blocks real Kenyan ID regex patterns, requires explicit synthetic confirmation, enforces dual-control officer review (no self-vetting), and labels Mock Review Approved separately from Actual Verified Identity.',
    },
    backendContract: {
      repositoryInterface: 'AuthKycRepository (src/services/repositories/contracts.ts)',
      firestoreCollections: 'users/{uid}, kycReviews/{uid}',
      wiringNotes:
        'Replace with Firebase Auth (Email/Google) + server-side WebAuthn challenge verification & regulated PII vault outside client storage.',
    },
  },
  {
    id: 'mock-statement-matcher',
    title: 'Three-Stage M-Pesa Paybill & Bank CSV Statement Matcher',
    ecosystem: 'Member',
    category: 'Non-Custodial Treasury',
    status: 'Mock UI Ready · Wiring Pending',
    integrity: 'Async Repository Adapter (Mock)',
    requiredRole: 'Treasurer (Amina O.) · All Members (Read-Only)',
    summary:
      'Pure client-side parser for Kenyan M-Pesa confirmation SMS and Paybill/Bank CSV rows. Strictly separates Stage 1 Suggested Matches, Stage 2 Treasurer Review, and Stage 3 Reconciled Demo with duplicate receipt locks.',
    deepLink: {
      experience: 'member',
      circleId: 'kbc',
      circleTab: 'money',
      recommendedPersona: 'amina',
    },
    verificationEvidence: {
      guardedAction: 'ReconciliationRepository.ingestStatementBatch() / reviewStatementMatch() / commitReviewedMatches()',
      persistenceKey: 'mycircle_unified_demo_v1 (schemaVersion: 4 · statementMatchRows, ledger[].statementEvidence)',
      regressionTestId: 'VERIFY-3STAGE-RECONCILIATION (7 assertions)',
      safeguardSummary:
        'Blocks non-Treasurer ingestion, blocks committing Stage 1 rows without Stage 2 human review, blocks duplicate receipt credits, and preserves original member declaration + statement evidence.',
    },
    backendContract: {
      repositoryInterface: 'ReconciliationRepository (src/services/repositories/contracts.ts)',
      firestoreCollections: 'circles/{cid}/statementBatches, circles/{cid}/ledger, circles/{cid}/reconciledRefs/{refHash}',
      wiringNotes:
        'Wrap Stage 3 commit inside a Firestore runTransaction checking unique reconciledRefs/{refHash} to prevent concurrent duplicate credits.',
    },
  },
  {
    id: 'mock-constitution-studio',
    title: 'Clause-by-Clause Constitution Studio & Immutable Version Archive',
    ecosystem: 'Governance',
    category: 'Governance Admin',
    status: 'Mock UI Ready · Wiring Pending',
    integrity: 'Async Repository Adapter (Mock)',
    requiredRole: 'Chair / Admin (Edit Draft & Adopt) · All Members (Inspect & Redline)',
    summary:
      'Separates editable Working Draft clauses & configurable statutory notice windows (2–60 days) from the immutable Formally Adopted Constitution archive, with Kenyan starter templates and side-by-side redline compare.',
    deepLink: {
      experience: 'governance',
      circleId: 'kbc',
      governanceTab: 'admin',
      recommendedPersona: 'david',
    },
    verificationEvidence: {
      guardedAction: 'ConstitutionRepository.applyTemplate() / saveDraftClause() / updateNoticePolicy() / adoptDraftVersion()',
      persistenceKey: 'mycircle_unified_demo_v1 (schemaVersion: 4 · constitutions, ruleSets)',
      regressionTestId: 'VERIFY-CONSTITUTION-IMMUTABLE (6 assertions)',
      safeguardSummary:
        'Role-gated to canEditGovRules; keeps Working Draft isolated from Formally Adopted version; preserves every prior version immutably in adoptedHistory; syncs noticeDays on adoption.',
    },
    backendContract: {
      repositoryInterface: 'ConstitutionRepository (src/services/repositories/contracts.ts)',
      firestoreCollections: 'circles/{cid}/constitutionDraft, circles/{cid}/constitutionVersions/{ver}',
      wiringNotes:
        'Enforce Firestore Rules `allow update, delete: if false;` on `constitutionVersions/{ver}` so adopted snapshots are write-once.',
    },
  },
  {
    id: 'mock-agm-archive',
    title: 'AGM Archive Pack Print / JSON Export Studio',
    ecosystem: 'Governance',
    category: 'Compliance & Reporting',
    status: 'Mock UI Ready · Wiring Pending',
    integrity: 'Async Repository Adapter (Mock)',
    requiredRole: 'All Circle Members (Assemble Demonstration Dossier)',
    summary:
      'Client-side AGM dossier builder combining locked 13-section minutes, quorum roll, reconciled ledger summary, resolutions, and adopted constitution with browser Print/PDF & real JSON download.',
    deepLink: {
      experience: 'governance',
      circleId: 'kbc',
      governanceTab: 'minutes',
      recommendedPersona: 'grace',
    },
    verificationEvidence: {
      guardedAction: 'ArchiveNoticeRepository.assembleAgmArchivePack()',
      persistenceKey: 'mycircle_unified_demo_v1 (read-only snapshot + local audit log)',
      regressionTestId: 'VERIFY-AGM-PACK-AND-NOTICES (5 assertions)',
      safeguardSummary:
        'Permanently stamps NON-AUTHORITATIVE DEMONSTRATION DOCUMENT — NOT AN OFFICIAL FILING watermark and deterministic DEMO-FNV1A checksum with zero server PDF cost.',
    },
    backendContract: {
      repositoryInterface: 'ArchiveNoticeRepository.assembleAgmArchivePack',
      firestoreCollections: 'circles/{cid}/archivePacks/{packId} (read aggregation + server signing)',
      wiringNotes:
        'Production Registrar of Societies filing packs require server-side SHA-256 hashing, cryptographic timestamping, and signed PDF rendering.',
    },
  },
  {
    id: 'mock-sitting-notices',
    title: 'Configurable EAT Sitting Notices Composer & Audit Register',
    ecosystem: 'Governance',
    category: 'Communications',
    status: 'Mock UI Ready · Wiring Pending',
    integrity: 'Async Repository Adapter (Mock)',
    requiredRole: 'Secretary / Chair / Committee (Log Dispatch) · All Members (View Register)',
    summary:
      'Composes EN/SW statutory sitting notices, RSVP reminders, and redacted welfare alerts validated live against the circle’s configured constitutional notice window, with Copy & mailto zero-cost dispatch.',
    deepLink: {
      experience: 'governance',
      circleId: 'kbc',
      governanceTab: 'meetings',
      recommendedPersona: 'grace',
    },
    verificationEvidence: {
      guardedAction: 'ArchiveNoticeRepository.dispatchSittingNotice()',
      persistenceKey: 'mycircle_unified_demo_v1 (schemaVersion: 4 · dispatchedNotices)',
      regressionTestId: 'VERIFY-AGM-PACK-AND-NOTICES (notice window compliance checks)',
      safeguardSummary:
        'Validates lead time dynamically against circle adopted noticeDays, flags short-notice dispatches transparently, and strips sensitive personal data from welfare alerts.',
    },
    backendContract: {
      repositoryInterface: 'ArchiveNoticeRepository.dispatchSittingNotice',
      firestoreCollections: 'circles/{cid}/notices/{noticeId}',
      wiringNotes:
        'Wire outbound delivery via commercial serverless worker calling Africa’s Talking SMS / Meta WhatsApp Business API with delivery webhooks.',
    },
  },
  {
    id: 'mock-mediation-portal',
    title: 'Anonymized Simulated Neutral Mediation Portal',
    ecosystem: 'Member',
    category: 'Dispute Resolution',
    status: 'Mock UI Ready · Wiring Pending',
    integrity: 'Async Repository Adapter (Mock)',
    requiredRole: 'Facilitating Officer (Progress / Note) · Members (View Anonymized Dossier)',
    summary:
      'Anonymized case dossier workspace (Party A / Party B aliases), sequential 4-stage mediation track, interactive evidence checklist, and explicit disclaimer clarifying no independent accreditation or legal authority.',
    deepLink: {
      experience: 'member',
      circleId: 'kbc',
      circleTab: 'disputes',
      recommendedPersona: 'david',
    },
    verificationEvidence: {
      guardedAction: 'MediationRepository.updateStage() / toggleChecklistItem() / addNeutralNote()',
      persistenceKey: 'mycircle_unified_demo_v1 (schemaVersion: 4 · mediationDossiers)',
      regressionTestId: 'VERIFY-MEDIATION-AND-IDEMPOTENCY (6 assertions)',
      safeguardSummary:
        'Enforces sequential stage transitions (blocks skipping), role-gates facilitation actions, masks party identities by alias, and displays explicit non-accreditation legal notice.',
    },
    backendContract: {
      repositoryInterface: 'MediationRepository (src/services/repositories/contracts.ts)',
      firestoreCollections: 'circles/{cid}/mediationDossiers/{dossierId}',
      wiringNotes:
        'Production cross-circle neutral arbitration requires multi-tenant isolated mediator claims, audited alias vaulting, and accredited legal governance review.',
    },
  },

  // =========================================================================
  // NEWLY BUILT & VERIFIED (MOCK) — 9 Priority Governance & Member Builders
  // =========================================================================
  {
    id: 'nb-create-circle',
    title: 'Create New Circle (3-Step Wizard)',
    ecosystem: 'Member',
    category: 'Member Builders',
    status: 'Newly Built & Verified (Mock)',
    integrity: 'Client Demo Guarded',
    requiredRole: 'Any Active Member',
    summary:
      'Found a new Chama, Investment Club, or Welfare Circle in 3 steps: Identity & Cadence, Non-Custodial Dues, and Inaugural Constitution (GOV-RULE-*-v1.0).',
    deepLink: {
      experience: 'member',
      memberTab: 'my-circles',
    },
    verificationEvidence: {
      guardedAction: 'createCircle() + getWriteBlockReason()',
      persistenceKey: 'mycircle_unified_demo_v1 (schemaVersion: 4)',
      regressionTestId: 'VERIFY-CIRCLE-CREATE & MIGRATION-V4',
      safeguardSummary:
        'Creates active MemberCircle + GOV-RULE-v1.0 ruleSet, binds Founder office in circleMemberRoles, logs CIRCLE_CREATED audit entry.',
    },
  },
  {
    id: 'nb-invite-integrity',
    title: 'Invitation Integrity Flow (Issue / Revoke / Single-Use Redeem)',
    ecosystem: 'Member',
    category: 'Member Builders',
    status: 'Newly Built & Verified (Mock)',
    integrity: 'Client Demo Guarded',
    requiredRole: 'Officer (Issue/Revoke) · Member (Redeem)',
    summary:
      'Officers issue time-bound, single-use invite codes capped at their own constitutional authority; members redeem codes inside My Circles with full integrity checks.',
    deepLink: {
      experience: 'member',
      circleId: 'kbc',
      circleTab: 'members',
      recommendedPersona: 'david',
    },
    verificationEvidence: {
      guardedAction: 'validateIssueInvite() / validateRevokeInvite() / validateRedeemInvite()',
      persistenceKey: 'mycircle_unified_demo_v1.circleInviteCodes',
      regressionTestId: 'VERIFY-INVITE-INTEGRITY (5 assertions)',
      safeguardSummary:
        'Enforces expiry, revocation, strict single-use replay block, duplicate-membership block, and officer authority ceiling against role escalation.',
    },
  },
  {
    id: 'nb-onboarding',
    title: 'First-Run Member Onboarding Checklist',
    ecosystem: 'Member',
    category: 'Member Builders',
    status: 'Newly Built & Verified (Mock)',
    integrity: 'Client Demo Guarded',
    requiredRole: 'Any Active Member',
    summary:
      'Interactive 5-step guided onboarding progress card inside Member Home with live completion tracking, deep links, and dismiss/restore control.',
    deepLink: {
      experience: 'member',
      memberTab: 'home',
    },
    verificationEvidence: {
      guardedAction: 'toggleOnboardingStep() / setOnboardingDismissed()',
      persistenceKey: 'mycircle_unified_demo_v1.onboardingCompletedIds',
      regressionTestId: 'VERIFY-MIGRATION-V4',
      safeguardSummary:
        'Persists checklist completion across reloads without disturbing existing v1/v2/v3 saved records.',
    },
  },
  {
    id: 'nb-role-matrix',
    title: 'Constitutional Role Matrix (10 × 5) & Circle Office Assignments',
    ecosystem: 'Governance',
    category: 'Detail Views',
    status: 'Newly Built & Verified (Mock)',
    integrity: 'Client Demo Guarded',
    requiredRole: 'Transparent Read-Only (All) · Rule Edits (Chair / Admin)',
    summary:
      'Separates the 10 constitutional permissions across all 5 personas from circle-specific office assignments, with explicit demo-switcher vs production-auth disclaimer.',
    deepLink: {
      experience: 'governance',
      circleId: 'kbc',
      governanceTab: 'admin',
    },
    verificationEvidence: {
      guardedAction: 'checkPersonaPermission() + getEffectiveCircleRoles()',
      persistenceKey: 'PERSONAS + mycircle_unified_demo_v1.circleMemberRoles',
      regressionTestId: 'VERIFY-RBAC-10X5-MATRIX (50 assertions)',
      safeguardSummary:
        'Visible transparently even to non-admin personas while keeping rule edits role-gated; distinguishes constitutional permissions from circle office assignments.',
    },
  },
  {
    id: 'nb-monthly-calendar',
    title: 'Monthly Grid Meeting Calendar (7-Column Mon–Sun)',
    ecosystem: 'Governance',
    category: 'Detail Views',
    status: 'Newly Built & Verified (Mock)',
    integrity: 'Client Demo Guarded',
    requiredRole: 'All Circle Members',
    summary:
      'Interactive 7-column monthly calendar grid with Prev/Next month navigation, EAT sitting chips, live quorum snapshots, and click-to-inspect sitting drawer.',
    deepLink: {
      experience: 'governance',
      circleId: 'kbc',
      governanceTab: 'meetings',
    },
    verificationEvidence: {
      guardedAction: 'scheduleMeeting() / toggleAttendeeCheckIn() / rsvpMeeting()',
      persistenceKey: 'mycircle_unified_demo_v1.meetings',
      regressionTestId: 'VERIFY-MEETINGS-QUORUM',
      safeguardSummary:
        'Renders exact ISO sitting dates in a real monthly grid synced with newly scheduled and postponed sittings.',
    },
  },
  {
    id: 'nb-proposal-diff',
    title: 'Side-by-Side Proposal Revision Diff Viewer',
    ecosystem: 'Governance',
    category: 'Detail Views',
    status: 'Newly Built & Verified (Mock)',
    integrity: 'Client Demo Guarded',
    requiredRole: 'All Circle Members',
    summary:
      'Inspect original v1.0 clauses side-by-side against amended revisions with highlighted deltas, amendment author attribution, and version selector.',
    deepLink: {
      experience: 'governance',
      circleId: 'kbc',
      governanceTab: 'proposals',
    },
    verificationEvidence: {
      guardedAction: 'addProposalAmendment() + validateProposalStageTransition()',
      persistenceKey: 'mycircle_unified_demo_v1.proposals',
      regressionTestId: 'VERIFY-PROPOSAL-LIFECYCLE',
      safeguardSummary:
        'Preserves immutable historical revision entries so every amendment remains auditable side-by-side.',
    },
  },
  {
    id: 'nb-create-election',
    title: 'Create New Election Wizard & 4-Stage Lifecycle Guard',
    ecosystem: 'Governance',
    category: 'Governance Builders',
    status: 'Newly Built & Verified (Mock)',
    integrity: 'Client Demo Guarded',
    requiredRole: 'Independent Election Admin (Sarah W.)',
    summary:
      'Launch additional circle office elections with multi-election support, nominee vetting gate (≥ 2 Verified Eligible before voting), quorum check, and permanent close lock.',
    deepLink: {
      experience: 'governance',
      circleId: 'kbc',
      governanceTab: 'votes',
      recommendedPersona: 'sarah',
    },
    verificationEvidence: {
      guardedAction:
        'validateCreateElection() / validateElectionTransition() / validateElectionNomination() / validateElectionEligibilityChange()',
      persistenceKey: 'mycircle_unified_demo_v1.elections',
      regressionTestId: 'VERIFY-ELECTION-LIFECYCLE (6 assertions)',
      safeguardSummary:
        'Enforces Nominations Open → Voting Open (≥2 verified candidates) → Results Published (quorum met) → Appointment Recorded; blocks skipping or reopening closed elections.',
    },
  },
  {
    id: 'nb-create-vote',
    title: 'Create Formal Binding Vote / Informal Poll Wizard',
    ecosystem: 'Governance',
    category: 'Governance Builders',
    status: 'Newly Built & Verified (Mock)',
    integrity: 'Client Demo Guarded',
    requiredRole: 'Secretary, Chair, or Election Admin',
    summary:
      'Publish either a constitutional Formal Binding Vote (with secret ballot + quorum bar) or a Non-Binding Informal Poll with dynamic options and EAT deadline.',
    deepLink: {
      experience: 'governance',
      circleId: 'kbc',
      governanceTab: 'votes',
      recommendedPersona: 'david',
    },
    verificationEvidence: {
      guardedAction: 'validateCreateVoteOrPoll() + validateSecretBallotSubmission()',
      persistenceKey: 'mycircle_unified_demo_v1.votes',
      regressionTestId: 'VERIFY-VOTE-CREATE & SECRET-BALLOT',
      safeguardSummary:
        'Enforces officer authority, ≥ 2 distinct options, and immutable GOV-RULE reference binding.',
    },
  },
  {
    id: 'nb-draft-minutes',
    title: 'Draft 13-Section Minutes Composer & 3-Stage Lifecycle',
    ecosystem: 'Governance',
    category: 'Governance Builders',
    status: 'Newly Built & Verified (Mock)',
    integrity: 'Client Demo Guarded',
    requiredRole: 'Secretary (Grace M.) or Chairperson (David N.)',
    summary:
      'Generate a complete 13-section statutory minutes record bound to a sitting & quorum snapshot, advance Draft → Reviewed → Finalised & Locked, and log Formal Amendments.',
    deepLink: {
      experience: 'governance',
      circleId: 'kbc',
      governanceTab: 'minutes',
      recommendedPersona: 'grace',
    },
    verificationEvidence: {
      guardedAction:
        'validateCreateMinutesDraft() / validateMinutesReview() / validateMinutesSectionEdit() / validateMinutesFinalisation()',
      persistenceKey: 'mycircle_unified_demo_v1.minutes',
      regressionTestId: 'VERIFY-MINUTES-3STAGE (4 assertions)',
      safeguardSummary:
        'Preserves immutable meetingId & quorumRecorded references; distinguishes Draft, Reviewed, and Finalised & Locked; blocks silent edits after lock.',
    },
  },

  // =========================================================================
  // LIVE & INTERACTIVE (MOCK) — Pre-Existing Operational Demo Flows
  // =========================================================================
  {
    id: 'live-pub-home',
    title: 'Public Landing & 5-Stage Lifecycle Showcase',
    ecosystem: 'Public',
    category: 'Public Discovery',
    status: 'Live & Interactive (Mock)',
    integrity: 'Read-Only / Editorial',
    requiredRole: 'Public Visitor',
    summary:
      'Editorial Kenyan landing page covering Join, Save, Deliberate, Decide, and Grow stages with bespoke imagery and live route entry points.',
    deepLink: { experience: 'public', publicRoute: '/' },
  },
  {
    id: 'live-pub-explore',
    title: 'Explore Public Circles & Privacy-Gated Profiles',
    ecosystem: 'Public',
    category: 'Public Discovery',
    status: 'Live & Interactive (Mock)',
    integrity: 'Read-Only / Editorial',
    requiredRole: 'Public Visitor',
    summary:
      'Filter Kenyan circles by category and region; inspect public profiles or verify Private / Invite-Only privacy gates.',
    deepLink: { experience: 'public', publicRoute: '/explore' },
  },
  {
    id: 'live-pub-solutions',
    title: 'Audience Solutions, Trust & Help Centre',
    ecosystem: 'Public',
    category: 'Public Discovery',
    status: 'Live & Interactive (Mock)',
    integrity: 'Read-Only / Editorial',
    requiredRole: 'Public Visitor',
    summary:
      'Tailored guidance for Chamas, Investment Clubs, Welfare Groups, Associations, and Established Orgs plus Non-Custodial Trust & FAQ pages.',
    deepLink: { experience: 'public', publicRoute: '/trust' },
  },
  {
    id: 'live-mem-money',
    title: 'Non-Custodial Money Declarations & Loan Book',
    ecosystem: 'Member',
    category: 'Financial Ledger',
    status: 'Live & Interactive (Mock)',
    integrity: 'Client Demo Guarded',
    requiredRole: 'Member (Declare) · Treasurer (Reconcile)',
    summary:
      'Declare external M-Pesa Paybill or Bank EFT references separated cleanly into Pending vs Sample Reconciled, plus guarantor-backed loan tracking.',
    deepLink: { experience: 'member', memberTab: 'my-money' },
  },
  {
    id: 'live-mem-passport',
    title: 'Financial Passport & Revocable Share Tokens',
    ecosystem: 'Member',
    category: 'Member Identity',
    status: 'Live & Interactive (Mock)',
    integrity: 'Client Demo Guarded',
    requiredRole: 'Any Active Member',
    summary:
      'Live privacy category toggles (Contributions, Loans, Attendance, Officer Roles) with instant token issuance and immediate revocation.',
    deepLink: { experience: 'member', memberTab: 'passport' },
  },
  {
    id: 'live-mem-opportunities',
    title: 'Opportunities Board & Skills / Mentorship Exchange',
    ecosystem: 'Member',
    category: 'Community Value',
    status: 'Live & Interactive (Mock)',
    integrity: 'Client Demo Guarded',
    requiredRole: 'Any Active Member',
    summary:
      'Save and apply to vetted member tenders, grants, and co-investments, and exchange professional skills across circles.',
    deepLink: { experience: 'member', memberTab: 'opportunities' },
  },
  {
    id: 'live-mem-inbox',
    title: 'Redacted-Preview Inbox & Confidential Welfare Desk',
    ecosystem: 'Member',
    category: 'Privacy & Care',
    status: 'Live & Interactive (Mock)',
    integrity: 'Client Demo Guarded',
    requiredRole: 'Member (Intake) · Welfare Officer (Review)',
    summary:
      'Confidential medical/bereavement intake isolated from public feeds, paired with privacy-safe inbox previews and Kenya emergency hotlines.',
    deepLink: { experience: 'member', circleId: 'uwg', circleTab: 'welfare', recommendedPersona: 'grace' },
  },
  {
    id: 'live-mem-goals',
    title: 'Circle Goals, Milestones & Resolution-Bridged Projects',
    ecosystem: 'Member',
    category: 'Execution',
    status: 'Live & Interactive (Mock)',
    integrity: 'Client Demo Guarded',
    requiredRole: 'All Circle Members',
    summary:
      'Track equity goals and interactive milestones, including projects bridged live from passed Governance Resolutions.',
    deepLink: { experience: 'member', circleId: 'kbc', circleTab: 'goals' },
  },
  {
    id: 'live-gov-meetings',
    title: 'Meetings Scheduling, Roll Call Quorum & Postponement',
    ecosystem: 'Governance',
    category: 'Sittings & Quorum',
    status: 'Live & Interactive (Mock)',
    integrity: 'Client Demo Guarded',
    requiredRole: 'Secretary / Chair / Committee',
    summary:
      'Schedule EAT sittings, toggle attendee check-in for real-time quorum progress, and log non-destructive postponements.',
    deepLink: { experience: 'governance', circleId: 'kbc', governanceTab: 'meetings', recommendedPersona: 'grace' },
  },
  {
    id: 'live-gov-agendas',
    title: 'Structured Numbered Agendas & Reordering',
    ecosystem: 'Governance',
    category: 'Deliberation',
    status: 'Live & Interactive (Mock)',
    integrity: 'Client Demo Guarded',
    requiredRole: 'Secretary / Chair / Committee',
    summary:
      'Ordered meeting agenda builder with timeboxes, owner assignments, and live up/down reordering.',
    deepLink: { experience: 'governance', circleId: 'kbc', governanceTab: 'agendas', recommendedPersona: 'grace' },
  },
  {
    id: 'live-gov-proposals',
    title: 'Proposals, Non-Destructive Moderation & Stage Gates',
    ecosystem: 'Governance',
    category: 'Deliberation',
    status: 'Live & Interactive (Mock)',
    integrity: 'Client Demo Guarded',
    requiredRole: 'Member (Comment/Amend) · Officer (Moderate/Advance)',
    summary:
      'Sequential lifecycle stepper (Draft → Officer Review → Open Discussion → Voting → Decided) with pinned clarifications and audit-preserved moderation.',
    deepLink: { experience: 'governance', circleId: 'kbc', governanceTab: 'proposals', recommendedPersona: 'david' },
  },
  {
    id: 'live-gov-ballots',
    title: '3-Step Secret Ballot Ceremony & Quorum Closure Guard',
    ecosystem: 'Governance',
    category: 'Voting & Elections',
    status: 'Live & Interactive (Mock)',
    integrity: 'Client Demo Guarded',
    requiredRole: 'Eligible Member (Vote) · Chair/Admin (Close)',
    summary:
      'Deliberate 3-step voting flow issuing decoupled non-identifying receipts and blocking "Passed" decisions when turnout misses quorum.',
    deepLink: { experience: 'governance', circleId: 'kbc', governanceTab: 'votes', recommendedPersona: 'amina' },
  },
  {
    id: 'live-gov-resolutions',
    title: 'Decisions Ledger, Resolution Tracker & Project Bridge',
    ecosystem: 'Governance',
    category: 'Execution & Archive',
    status: 'Live & Interactive (Mock)',
    integrity: 'Client Demo Guarded',
    requiredRole: 'All Members (Inspect) · Officers (Bridge)',
    summary:
      'Permanent decisions ledger, interactive completion criteria, simulated evidence attachment, and 1-click bridge into Circle Goals & Projects.',
    deepLink: { experience: 'governance', circleId: 'kbc', governanceTab: 'resolutions', recommendedPersona: 'david' },
  },

  // =========================================================================
  // BACKEND-ONLY MILESTONE (Cannot Be Secured in Browser-Only Frontend)
  // =========================================================================
  {
    id: 'be-auth-webauthn',
    title: 'Production Auth, Real WebAuthn Passkeys & Server-Signed RBAC Claims',
    ecosystem: 'Backend',
    category: 'Security & Identity',
    status: 'Backend-Only Milestone',
    integrity: 'Requires Authoritative Backend',
    requiredRole: 'Backend & Security Engineering',
    summary:
      'Replace browser persona switcher and simulated auth with Firebase Auth custom claims, server-verified WebAuthn Passkey assertions, and Firestore Security Rules tenant isolation.',
    gapRationale:
      'Client-side state cannot enforce tenant isolation or authenticate real identities; requires server-signed session cookies/ID tokens and Firestore Rules verification.',
  },
  {
    id: 'be-crypto-ballot',
    title: 'Split-Custody Cryptographic Secret Ballot Vault & WORM Audit Log',
    ecosystem: 'Backend',
    category: 'Governance Security',
    status: 'Backend-Only Milestone',
    integrity: 'Requires Authoritative Backend',
    requiredRole: 'Election Admin / External Security Auditor',
    summary:
      'Cryptographic separation between voter eligibility proofs and encrypted ballot tallies backed by append-only WORM storage.',
    gapRationale:
      'Browser localStorage is inspectable via DevTools and cannot guarantee tamper-evident ballot secrecy or immutable audit trails.',
  },
  {
    id: 'be-daraja-webhooks',
    title: 'Automated Safaricom Daraja C2B & Bank Statement Webhook Ingestion',
    ecosystem: 'Backend',
    category: 'Non-Custodial Treasury',
    status: 'Backend-Only Milestone',
    integrity: 'Requires Authoritative Backend',
    requiredRole: 'Backend Engineering / Treasurer',
    summary:
      'Encrypted server-side read-only webhook ingestion for M-Pesa Paybill C2B notifications and bank feeds generating Stage 1 suggestions automatically.',
    gapRationale:
      'Requires outbound/inbound webhook endpoints, mTLS/HMAC signature verification, and commercial serverless hosting (Blaze / Vercel Pro / Cloud Run).',
  },
  {
    id: 'be-messaging-gateway',
    title: 'Outbound SMS & WhatsApp Business Delivery Gateway',
    ecosystem: 'Backend',
    category: 'Communications',
    status: 'Backend-Only Milestone',
    integrity: 'Requires Authoritative Backend',
    requiredRole: 'Backend Engineering / Secretary',
    summary:
      'Automated scheduled sitting notices and redacted welfare officer pings via Africa’s Talking SMS or Meta WhatsApp Business API with delivery receipts.',
    gapRationale:
      'Spark free tier blocks outbound external API requests from Cloud Functions; requires Blaze or commercial serverless API route plus telecom sender ID registration.',
  },
  {
    id: 'be-offline-sync',
    title: 'True Multi-Device Offline-First PWA Sync & Conflict Resolution',
    ecosystem: 'Backend',
    category: 'Resilience',
    status: 'Backend-Only Milestone',
    integrity: 'Requires Authoritative Backend',
    requiredRole: 'All Members (Low-Connectivity Regions)',
    summary:
      'Firestore IndexedDB persistence + deterministic server conflict resolution for multi-officer attendance, reconciliation, and minutes edits.',
    gapRationale:
      'Current Offline Demo Mode verifies write guards locally, but multi-device conflict convergence requires a live authoritative database.',
  },
];

export interface HostingOptionSpec {
  name: string;
  tierType: 'Prototype / Non-Commercial Only' | 'Commercial Production Recommended';
  commercialAllowed: boolean;
  monthlyBaseline: string;
  bestFor: string;
  caveats: string;
}

export const BACKEND_HANDOFF_SPEC = {
  phaseClassification:
    'Frontend Mock Completion & Backend Handoff Specification — NOT a Production-Readiness Declaration',
  whatHasBeenDemonstrated: [
    'Complete Public, Member, Circle Workspace, and Governance Suite UI with Ivory/Forest/Amber visual identity preserved.',
    'All 9 previously prioritized Member/Governance builders & detail views (Create Circle, Invite Integrity, Onboarding, 10×5 RBAC Matrix, Monthly Calendar, Proposal Diff, Create Election, Create Vote/Poll, 13-Section Minutes).',
    'All 6 newly implemented frontend mock screens: Simulated Auth/Passkey UX + Fictional Kenyan KYC, 3-Stage M-Pesa/Bank Statement Matcher, Constitution Studio + Immutable Version Archive, AGM Archive Pack Print/JSON Studio, Configurable EAT Sitting Notices Composer, and Anonymized Simulated Neutral Mediation Portal.',
    'React-independent async repository seam (`MyCircleRepositorySuite`) injected once at `AppProvider` with zero direct localStorage coupling in new UI components.',
  ],
  whatHasBeenTested: [
    '50-cell RBAC constitutional permission matrix across all 5 personas.',
    'Invitation authority ceiling, expiry, revocation, single-use replay block, and duplicate membership checks.',
    '4-stage election lifecycle transitions, ≥2 verified candidate gate, quorum enforcement, and post-close immutability.',
    '3-stage minutes integrity (Draft → Reviewed → Finalised & Locked) and non-destructive formal amendments.',
    'Fictional-only KYC regex guard (blocks real 7–9 digit IDs), dual-control officer review (blocks self-vetting), 3-stage reconciliation duplicate-receipt lock, immutable constitution version history, AGM watermark/checksum, configurable notice window compliance, sequential mediation transitions, and idempotency key deduplication.',
    'Backward-compatible schema migration from legacy `mycircle_unified_demo_v1` v1/v2/v3 payloads to v4 without data loss.',
  ],
  hostingAlternatives: [
    {
      name: 'Firebase Spark + Vercel Hobby',
      tierType: 'Prototype / Non-Commercial Only',
      commercialAllowed: false,
      monthlyBaseline: '$0 / month',
      bestFor: 'Internal stakeholder demos, non-commercial prototyping, and closed pilot evaluation ONLY.',
      caveats:
        'Vercel Hobby explicitly prohibits commercial use under Vercel Terms of Service. Firebase Spark enforces hard daily Firestore caps (50K reads / 20K writes / 20K deletes per day) and prohibits outbound third-party network calls from Cloud Functions.',
    },
    {
      name: 'Vercel Pro + Firebase Blaze (Pay-As-You-Go)',
      tierType: 'Commercial Production Recommended',
      commercialAllowed: true,
      monthlyBaseline: '~$20/seat/mo + metered Firebase usage',
      bestFor: 'Commercial launch of Kenyan Chamas & Investment Clubs needing zero-ops global frontend + serverless API routes.',
      caveats:
        'Requires strict GCP budget alerts, Firebase App Check, and server-side idempotent transactions.',
    },
    {
      name: 'Cloudflare Pages + Workers + Firebase Blaze',
      tierType: 'Commercial Production Recommended',
      commercialAllowed: true,
      monthlyBaseline: '$0–$5/mo Workers + metered Firebase usage',
      bestFor: 'Cost-efficient commercial launch with commercial-permitted edge hosting and predictable egress.',
      caveats:
        'Ensure Workers use Firebase REST / verified JWT validation or pair with Cloud Run for Admin SDK operations.',
    },
    {
      name: 'Firebase Hosting + Cloud Run (All-GCP Blaze)',
      tierType: 'Commercial Production Recommended',
      commercialAllowed: true,
      monthlyBaseline: 'Metered (generous free allowance + pay-per-request)',
      bestFor: 'Unified IAM, lowest Firestore-to-backend latency, native Admin SDK, and single-vendor compliance auditing.',
      caveats:
        'Requires Blaze billing account with hard billing alerts and Cloud Run max-instances cap to prevent runaway bills.',
    },
  ] as HostingOptionSpec[],
  sparkQuotaPlaybook: {
    exhaustionBehavior:
      'When Firebase Spark reaches its hard daily Firestore limit (50,000 reads, 20,000 writes, or 20,000 deletes/day, resetting at midnight Pacific Time), Firestore immediately rejects operations with `RESOURCE_EXHAUSTED` until quota resets. Users see write-blocked / degraded states; read-only cached views continue only where local IndexedDB cache is warm.',
    monitoringControls: [
      'Track daily Firestore reads/writes per circle in GCP Cloud Monitoring with automated warnings at 60% and 80% of daily Spark caps.',
      'Enforce bounded pagination (`limit(25)`) and one-shot `getDocs` fetches rather than unbounded `onSnapshot` listeners across large collections.',
      'Keep CSV/SMS parsing, notice formatting, and AGM print preview 100% client-side to preserve quota.',
    ],
    recoverySteps: [
      'Surface a calm, non-destructive read-only degradation banner when `RESOURCE_EXHAUSTED` occurs (never drop user input silently).',
      'Audit runaway listener or loop queries in Firebase Console before re-enabling write traffic.',
      'If legitimate pilot growth exceeds 75% of daily quota for 3 consecutive days, trigger the formal Blaze Upgrade Gate below.',
    ],
    blazeUpgradeApprovalGates: [
      'Written sign-off from Product Owner & Finance Lead on monthly GCP budget cap + automated billing alerts at 50%, 80%, and 100%.',
      'Verified deployment of Firestore Security Rules + automated Firebase Emulator RBAC & cross-tenant isolation tests passing 100%.',
      'Migration off Vercel Hobby onto a commercially licensed host (Vercel Pro, Cloudflare Pages, or Firebase Hosting + Cloud Run) prior to charging fees or onboarding public commercial circles.',
    ],
  },
  securityVerificationPrerequisites: [
    'Independent security audit of Firestore Security Rules (`firestore.rules`) verifying cross-circle tenant isolation, officer authority ceilings, and append-only immutability on adopted constitutions, locked minutes, and audit logs.',
    'Server-side WebAuthn Passkey registration/verification and Firebase Auth custom claims enforcement (removing the client-side persona switcher from production builds).',
    'Cryptographic design review for split-custody secret ballots and WORM audit storage before legally binding high-value elections.',
    'Kenya Data Protection Act (2019) & ODPC compliance review before collecting real Kenyan National ID numbers, KYC documents, or sensitive welfare records.',
    'Legal counsel review of constitutional templates, statutory notice intervals per Kenyan legal vehicle (Self-Help Group vs. Societies Act vs. SACCO), and mediator accreditation requirements.',
  ],
};
