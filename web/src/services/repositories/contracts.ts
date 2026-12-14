/**
 * React-Independent Asynchronous Repository Contracts
 *
 * ARCHITECTURE & BACKEND HANDOFF SEAM:
 * - Zero React imports. Pure TypeScript contracts designed so the incoming
 *   backend team can replace `MockLocalRepository` with a live Firebase Auth +
 *   Firestore + Commercial Serverless (Vercel Pro / Cloudflare / Cloud Run)
 *   adapter without rewriting Member or Governance UI components.
 * - Every mutation is asynchronous (`Promise<RepoResult<...>>`), carries
 *   standardized error codes, supports idempotency keys, and documents its
 *   production transaction boundary.
 */

import {
  AppState,
  CircleConstitutionState,
  ConstitutionClause,
  DispatchedSittingNotice,
  FictionalKycRecord,
  LanguageCode,
  MediationDossier,
  MediationDossierStage,
  PersonaId,
  SimulatedAuthSession,
  StatementMatchRow,
} from '../../types/mycircle';

export type RepoErrorCode =
  | 'UNAUTHORIZED'
  | 'WRITE_BLOCKED'
  | 'VALIDATION_ERROR'
  | 'DUPLICATE_OPERATION'
  | 'INVALID_TRANSITION'
  | 'NOT_FOUND'
  | 'PRIVACY_BOUNDARY_VIOLATION';

export interface RepoError {
  code: RepoErrorCode;
  title: string;
  message: string;
  retryable: boolean;
}

export type RepoResult<T> =
  | { ok: true; data: T; nextState: AppState; operationId: string }
  | { ok: false; error: RepoError };

export interface RepoRequestMeta {
  /** Optional caller-provided idempotency key to prevent duplicate commits */
  idempotencyKey?: string;
}

export interface TransactionBoundarySpec {
  adapterName: string;
  operation: string;
  firestoreCollections: string[];
  serverEndpoint: string;
  atomicityRequirement: string;
  sparkQuotaImpact: string;
  securityVerificationRequired: string;
}

export interface AgmArchiveExhibitSelection {
  includeLockedMinutes: boolean;
  includeAttendanceRoll: boolean;
  includeReconciledLedger: boolean;
  includeResolutionsEvidence: boolean;
  includeAdoptedConstitution: boolean;
}

export interface AgmArchivePackDocument {
  packId: string;
  generatedAt: string;
  generatedBy: string;
  circleId: string;
  circleName: string;
  ruleVersion: string;
  sittingLabel: string;
  watermark: 'NON-AUTHORITATIVE DEMONSTRATION DOCUMENT — NOT AN OFFICIAL FILING';
  integrityChecksumPreview: string;
  exhibitsIncluded: string[];
  summary: {
    lockedMinutesCount: number;
    reconciledEntriesCount: number;
    reconciledTotalKES: number;
    resolutionsCount: number;
    adoptedClauseCount: number;
  };
  payload: Record<string, unknown>;
}

/** 1. Simulated Auth & Fictional Kenyan KYC Repository Contract */
export interface AuthKycRepository {
  simulateSignIn(
    state: AppState,
    params: {
      method: 'email' | 'google' | 'passkey-preview';
      email: string;
      personaId?: PersonaId;
      enrollPasskeyPreview?: boolean;
    },
    meta?: RepoRequestMeta
  ): Promise<RepoResult<SimulatedAuthSession>>;

  togglePasskeyDemoEnrollment(
    state: AppState,
    enrolled: boolean,
    meta?: RepoRequestMeta
  ): Promise<RepoResult<SimulatedAuthSession>>;

  submitFictionalKyc(
    state: AppState,
    params: {
      syntheticIdRef: string;
      fictionalCounty: string;
      fictionalWard: string;
      standingDeclaration: string;
      confirmedSyntheticOnly: boolean;
    },
    meta?: RepoRequestMeta
  ): Promise<RepoResult<FictionalKycRecord>>;

  reviewFictionalKyc(
    state: AppState,
    params: {
      targetPersonaId: PersonaId;
      decision: 'Mock Review Approved' | 'Resubmission Requested';
      officerNote: string;
    },
    meta?: RepoRequestMeta
  ): Promise<RepoResult<FictionalKycRecord>>;
}

/** 2. Three-Stage Non-Custodial Statement Reconciliation Repository Contract */
export interface ReconciliationRepository {
  ingestStatementBatch(
    state: AppState,
    params: {
      circleId: string;
      rawInput: string;
      sourceLabel: string;
    },
    meta?: RepoRequestMeta
  ): Promise<RepoResult<{ batchId: string; rows: StatementMatchRow[] }>>;

  reviewStatementMatch(
    state: AppState,
    params: {
      rowId: string;
      approveForReconciliation: boolean;
      treasurerNote?: string;
    },
    meta?: RepoRequestMeta
  ): Promise<RepoResult<StatementMatchRow>>;

  commitReviewedMatches(
    state: AppState,
    params: {
      circleId: string;
      rowIds: string[];
    },
    meta?: RepoRequestMeta
  ): Promise<RepoResult<{ reconciledCount: number; skippedDuplicates: string[] }>>;
}

/** 3. Clause-by-Clause Constitution & Configurable Notice Window Repository Contract */
export interface ConstitutionRepository {
  applyTemplateToDraft(
    state: AppState,
    params: {
      circleId: string;
      templateKey: 'chama' | 'investment' | 'welfare';
    },
    meta?: RepoRequestMeta
  ): Promise<RepoResult<CircleConstitutionState>>;

  saveDraftClause(
    state: AppState,
    params: {
      circleId: string;
      clause: ConstitutionClause;
    },
    meta?: RepoRequestMeta
  ): Promise<RepoResult<CircleConstitutionState>>;

  updateDraftNoticePolicy(
    state: AppState,
    params: {
      circleId: string;
      noticeDays: number;
      frameworkLabel: string;
    },
    meta?: RepoRequestMeta
  ): Promise<RepoResult<CircleConstitutionState>>;

  adoptConstitutionVersion(
    state: AppState,
    params: {
      circleId: string;
      adoptionSummary: string;
    },
    meta?: RepoRequestMeta
  ): Promise<RepoResult<CircleConstitutionState>>;
}

/** 4. AGM Archive Pack & Configurable EAT Sitting Notices Repository Contract */
export interface ArchiveNoticeRepository {
  assembleAgmArchivePack(
    state: AppState,
    params: {
      circleId: string;
      meetingId?: string;
      exhibits: AgmArchiveExhibitSelection;
    }
  ): Promise<RepoResult<AgmArchivePackDocument>>;

  dispatchSittingNotice(
    state: AppState,
    params: {
      circleId: string;
      meetingId: string;
      noticeType: DispatchedSittingNotice['noticeType'];
      channel: DispatchedSittingNotice['channel'];
      language: LanguageCode;
      daysBeforeSitting: number;
      previewText: string;
    },
    meta?: RepoRequestMeta
  ): Promise<RepoResult<DispatchedSittingNotice>>;
}

/** 5. Anonymized Simulated Neutral Mediation Repository Contract */
export interface MediationRepository {
  updateMediationStage(
    state: AppState,
    params: {
      dossierId: string;
      nextStage: MediationDossierStage;
      note?: string;
    },
    meta?: RepoRequestMeta
  ): Promise<RepoResult<MediationDossier>>;

  toggleMediationChecklistItem(
    state: AppState,
    params: {
      dossierId: string;
      itemId: string;
    },
    meta?: RepoRequestMeta
  ): Promise<RepoResult<MediationDossier>>;

  addNeutralMediationNote(
    state: AppState,
    params: {
      dossierId: string;
      body: string;
    },
    meta?: RepoRequestMeta
  ): Promise<RepoResult<MediationDossier>>;
}

export interface MyCircleRepositorySuite {
  readonly adapterId: 'mock-local-v4' | 'firebase-vercel-prod';
  readonly isSimulated: boolean;
  readonly authKyc: AuthKycRepository;
  readonly reconciliation: ReconciliationRepository;
  readonly constitution: ConstitutionRepository;
  readonly archiveNotice: ArchiveNoticeRepository;
  readonly mediation: MediationRepository;
}

/**
 * Authoritative Backend Transaction Boundary & Wiring Specification
 * Rendered directly inside the Backend Handoff Console so engineers see exact
 * Firestore collections, serverless endpoints, and Spark quota budgets.
 */
export const TRANSACTION_BOUNDARY_SPECS: TransactionBoundarySpec[] = [
  {
    adapterName: 'AuthKycRepository',
    operation: 'Sign-In, WebAuthn Passkey & KYC Vetting',
    firestoreCollections: ['users/{uid}', 'kycReviews/{uid} (encrypted PII vault)'],
    serverEndpoint: 'POST /api/auth/webauthn/verify · POST /api/kyc/review',
    atomicityRequirement: 'Server-verified Firebase ID token + WebAuthn challenge nonce consumed atomically.',
    sparkQuotaImpact: '1 read on sign-in, 1 write on KYC state transition (fits Spark free tier).',
    securityVerificationRequired: 'Independent Auth/WebAuthn & Kenya Data Protection Act (KDPA 2019) PII compliance audit.',
  },
  {
    adapterName: 'ReconciliationRepository',
    operation: '3-Stage M-Pesa / Bank Statement Reconciliation',
    firestoreCollections: ['circles/{cid}/ledger/{lid}', 'circles/{cid}/reconciledReceipts/{refCode}', 'circles/{cid}/auditLog/{aid}'],
    serverEndpoint: 'POST /api/reconciliation/commit (idempotent by refCode)',
    atomicityRequirement: 'Firestore runTransaction checks reconciledReceipts/{refCode} does not exist before promoting Pending → Reconciled.',
    sparkQuotaImpact: 'Client-side CSV parsing = 0 server reads; 3 writes per committed batch row.',
    securityVerificationRequired: 'Double-entry idempotency audit + Treasurer custom claim verification on server.',
  },
  {
    adapterName: 'ConstitutionRepository',
    operation: 'Adopt Versioned Constitution & Notice Policy',
    firestoreCollections: ['circles/{cid}/constitutions/{version}', 'circles/{cid}/ruleSets/active', 'circles/{cid}/auditLog/{aid}'],
    serverEndpoint: 'POST /api/governance/constitution/adopt',
    atomicityRequirement: 'Append-only version snapshot write; Firestore rules deny update/delete on adopted version documents.',
    sparkQuotaImpact: 'Rare officer action (~2–4 writes/year per circle).',
    securityVerificationRequired: 'Immutable Firestore rules verification + Chair/Admin role enforcement.',
  },
  {
    adapterName: 'ArchiveNoticeRepository',
    operation: 'AGM Archive Pack & Configurable Sitting Notices',
    firestoreCollections: ['circles/{cid}/dispatchedNotices/{nid}', 'circles/{cid}/minutes/{mid}'],
    serverEndpoint: 'Client print/JSON on Spark · POST /api/notices/dispatch (on Blaze/commercial gateway)',
    atomicityRequirement: 'Notice log records constitutional lead-time check against active GOV-RULE noticeDays.',
    sparkQuotaImpact: 'Browser Print-to-PDF & WhatsApp/SMS copy = 0 cloud functions; 1 write per logged dispatch.',
    securityVerificationRequired: 'Digital signature / SHA-256 verification before treating PDF packs as statutory filings.',
  },
  {
    adapterName: 'MediationRepository',
    operation: 'Anonymized Neutral Mediation Dossiers',
    firestoreCollections: ['circles/{cid}/mediationDossiers/{did}'],
    serverEndpoint: 'POST /api/mediation/dossiers/{did}/notes',
    atomicityRequirement: 'Strict tenant + mediator-role Firestore rule isolation; party identities resolved only via sealed mapping.',
    sparkQuotaImpact: 'Low volume (<10 reads/writes per active dispute).',
    securityVerificationRequired: 'Cross-tenant access control audit + accredited mediator onboarding verification.',
  },
];
