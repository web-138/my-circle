/**
 * React-Independent Asynchronous MockLocalRepository (Schema v4)
 *
 * HANDOFF GUARANTEE:
 * - Zero React imports; pure TypeScript async functions implementing
 *   `MyCircleRepositorySuite` over immutable `AppState` transitions.
 * - Enforces RBAC, write-state guards, idempotency protection, fictional-only
 *   KYC boundaries (blocks real PII/biometrics), three-stage reconciliation
 *   integrity with duplicate receipt blocking, immutable constitutional version
 *   archiving, and configurable sitting notice window checks.
 * - Next engineering team replaces this module with `FirebaseVercelRepository`
 *   implementing the exact same `MyCircleRepositorySuite` interface.
 */

import { PERSONAS } from '../../data/seedData';
import {
  AppState,
  CircleConstitutionState,
  ConstitutionClause,
  ConstitutionVersionSnapshot,
  DispatchedSittingNotice,
  FictionalKycRecord,
  MediationDossier,
  MediationDossierStage,
  PersonaId,
  SimulatedAuthSession,
  StatementMatchRow,
} from '../../types/mycircle';
import {
  checkPersonaPermission,
  createLocalAuditEntry,
  getWriteBlockReason,
} from '../governanceGuards';
import { KENYAN_CONSTITUTION_TEMPLATES } from './constitutionTemplates';
import {
  AgmArchivePackDocument,
  MyCircleRepositorySuite,
  RepoError,
  RepoErrorCode,
  RepoRequestMeta,
  RepoResult,
} from './contracts';
import { parseAndSuggestStatementMatches } from './statementParser';

function fail<T>(
  code: RepoErrorCode,
  title: string,
  message: string,
  retryable = false
): RepoResult<T> {
  const error: RepoError = { code, title, message, retryable };
  return { ok: false, error };
}

function makeOpId(prefix: string, meta?: RepoRequestMeta): string {
  if (meta?.idempotencyKey?.trim()) return meta.idempotencyKey.trim();
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function checkIdempotency(state: AppState, meta?: RepoRequestMeta): RepoError | null {
  const key = meta?.idempotencyKey?.trim();
  if (!key) return null;
  if (state.processedOperationIds?.[key]) {
    return {
      code: 'DUPLICATE_OPERATION',
      title: 'Duplicate Operation Prevented',
      message: `Operation key "${key}" was already processed at ${state.processedOperationIds[key]}.`,
      retryable: false,
    };
  }
  return null;
}

function stampIdempotency(
  state: AppState,
  meta?: RepoRequestMeta
): Record<string, string> {
  const key = meta?.idempotencyKey?.trim();
  if (!key) return state.processedOperationIds ?? {};
  return {
    ...(state.processedOperationIds ?? {}),
    [key]: new Date().toISOString(),
  };
}

function normalizeRef(code: string): string {
  return code.trim().toUpperCase().replace(/[^A-Z0-9-]/g, '');
}

function computeDemoChecksum(input: string): string {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const hex = (hash >>> 0).toString(16).toUpperCase().padStart(8, '0');
  return `DEMO-FNV1A-${hex}`;
}

function bumpRuleVersion(currentVersion: string): string {
  const match = currentVersion.match(/^(.*v)(\d+)\.(\d+)$/i);
  if (!match) return `${currentVersion}.1`;
  const prefix = match[1];
  const major = Number(match[2]);
  const minor = Number(match[3]) + 1;
  return `${prefix}${major}.${minor}`;
}

const ALLOWED_MEDIATION_NEXT: Record<MediationDossierStage, MediationDossierStage[]> = {
  Intake: ['Voluntary Mediation'],
  'Voluntary Mediation': ['Neutral Panel Review', 'Settled / Closed'],
  'Neutral Panel Review': ['Settled / Closed'],
  'Settled / Closed': [],
};

/**
 * Ensures any circle (including newly created circles) always has an active
 * CircleConstitutionState initialized from its ruleSet.
 */
export function ensureCircleConstitution(
  state: AppState,
  circleId: string
): CircleConstitutionState {
  const existing = state.constitutions?.[circleId];
  if (existing) return existing;

  const circle = state.circles.find((c) => c.id === circleId);
  const ruleSet = state.ruleSets[circleId];
  const template =
    circle?.type.toLowerCase().includes('welfare')
      ? KENYAN_CONSTITUTION_TEMPLATES.welfare
      : circle?.type.toLowerCase().includes('investment')
        ? KENYAN_CONSTITUTION_TEMPLATES.investment
        : KENYAN_CONSTITUTION_TEMPLATES.chama;

  const activeVersion = ruleSet?.version ?? circle?.ruleVersion ?? 'GOV-RULE-v1.0';
  const noticeDays = ruleSet?.noticeDays ?? template.defaultNoticeDays;
  const baselineSnapshot: ConstitutionVersionSnapshot = {
    version: activeVersion,
    adoptedAt: ruleSet?.effectiveDate ?? '2026-01-15',
    adoptedBy: ruleSet?.auditTrail?.[0]?.approvedBy ?? 'Founding General Meeting',
    frameworkLabel: template.frameworkLabel,
    noticeDays,
    summary: ruleSet?.auditTrail?.[0]?.summary ?? `Adopted baseline ${template.name}.`,
    clauses: template.clauses.map((c) => ({ ...c })),
  };

  return {
    circleId,
    templateName: template.name,
    activeVersion,
    adoptedHistory: [baselineSnapshot],
    draftClauses: template.clauses.map((c) => ({ ...c })),
    draftNoticeDays: noticeDays,
    draftFrameworkLabel: template.frameworkLabel,
    hasUnadoptedDraft: false,
  };
}

export const mockLocalRepository: MyCircleRepositorySuite = {
  adapterId: 'mock-local-v4',
  isSimulated: true,

  // =========================================================================
  // 1. SIMULATED AUTH & FICTIONAL KENYAN KYC REPOSITORY
  // =========================================================================
  authKyc: {
    async simulateSignIn(state, params, meta) {
      const dup = checkIdempotency(state, meta);
      if (dup) return { ok: false, error: dup };

      const email = params.email.trim().toLowerCase();
      if (!email || !email.includes('@')) {
        return fail(
          'VALIDATION_ERROR',
          'Valid Demo Email Required',
          'Enter a valid email format to simulate sign-in (no credentials are transmitted).'
        );
      }

      const matchedPersona =
        params.personaId ??
        (Object.values(PERSONAS).find((p) => p.email.toLowerCase() === email)?.id as PersonaId | undefined) ??
        state.activePersonaId;

      const nowIso = new Date().toISOString();
      const session: SimulatedAuthSession = {
        signedIn: true,
        method: params.method,
        personaId: matchedPersona,
        email: PERSONAS[matchedPersona]?.email ?? email,
        signedInAt: nowIso,
        passkeyDemoEnrolled:
          params.method === 'passkey-preview'
            ? true
            : params.enrollPasskeyPreview ?? state.simulatedAuth?.passkeyDemoEnrolled ?? false,
        scope: 'Simulated Demo Auth (Not Production Identity)',
      };

      const opId = makeOpId('auth', meta);
      const nextState: AppState = {
        ...state,
        activePersonaId: matchedPersona,
        simulatedAuth: session,
        processedOperationIds: stampIdempotency(state, meta),
      };
      return { ok: true, data: session, nextState, operationId: opId };
    },

    async togglePasskeyDemoEnrollment(state, enrolled, meta) {
      const dup = checkIdempotency(state, meta);
      if (dup) return { ok: false, error: dup };

      const session: SimulatedAuthSession = {
        ...state.simulatedAuth,
        passkeyDemoEnrolled: enrolled,
        scope: 'Simulated Demo Auth (Not Production Identity)',
      };
      const opId = makeOpId('passkey', meta);
      const nextState: AppState = {
        ...state,
        simulatedAuth: session,
        processedOperationIds: stampIdempotency(state, meta),
      };
      return { ok: true, data: session, nextState, operationId: opId };
    },

    async submitFictionalKyc(state, params, meta) {
      const dup = checkIdempotency(state, meta);
      if (dup) return { ok: false, error: dup };

      const writeBlock = getWriteBlockReason(state.systemState);
      if (writeBlock) return fail('WRITE_BLOCKED', 'Action Blocked', writeBlock);

      if (!params.confirmedSyntheticOnly) {
        return fail(
          'PRIVACY_BOUNDARY_VIOLATION',
          'Synthetic-Only Confirmation Required',
          'Confirm that you are submitting fictional demo data only. Real Kenyan National IDs, selfies, and biometrics are strictly prohibited in this mock phase.'
        );
      }

      const ref = params.syntheticIdRef.trim().toUpperCase();
      // Reject anything resembling a raw 7-9 digit real Kenyan National ID number
      if (/^\d{7,9}$/.test(ref) || !ref.startsWith('SYN-KE-')) {
        return fail(
          'PRIVACY_BOUNDARY_VIOLATION',
          'Fictional Synthetic ID Format Required',
          'To protect privacy, real numeric Kenyan IDs are rejected. Use a synthetic demo code prefixed with "SYN-KE-" (e.g. SYN-KE-••••5821).'
        );
      }

      if (!params.fictionalCounty.trim() || !params.fictionalWard.trim()) {
        return fail(
          'VALIDATION_ERROR',
          'Fictional Locality Required',
          'Select a fictional Kenyan county and ward reference for this mock identity review.'
        );
      }

      const persona = PERSONAS[state.activePersonaId];
      const nowIso = new Date().toISOString();
      const record: FictionalKycRecord = {
        personaId: persona.id,
        syntheticIdRef: ref,
        fictionalCounty: params.fictionalCounty.trim(),
        fictionalWard: params.fictionalWard.trim(),
        standingDeclaration: params.standingDeclaration.trim() || 'Fictional member standing declaration confirmed.',
        status: 'Mock Review Pending',
        submittedAt: nowIso.slice(0, 10),
        containsRealPii: false,
      };

      const audit = createLocalAuditEntry({
        circleId: state.activeCircleId,
        actor: persona,
        action: 'MOCK_KYC_SUBMITTED',
        summary: `Submitted fictional KYC reference ${ref} (${record.fictionalCounty}) for Mock Identity Review. Zero real PII collected.`,
        ruleVersion: state.ruleSets[state.activeCircleId]?.version ?? 'GOV-RULE-v1.0',
      });

      const opId = makeOpId('kyc-sub', meta);
      const nextState: AppState = {
        ...state,
        kycRecords: {
          ...state.kycRecords,
          [persona.id]: record,
        },
        governanceAuditLog: [audit, ...state.governanceAuditLog],
        processedOperationIds: stampIdempotency(state, meta),
      };

      return { ok: true, data: record, nextState, operationId: opId };
    },

    async reviewFictionalKyc(state, params, meta) {
      const dup = checkIdempotency(state, meta);
      if (dup) return { ok: false, error: dup };

      const actor = PERSONAS[state.activePersonaId];
      const canVet =
        actor.permissions.canReviewProposals ||
        actor.permissions.canManageElections ||
        actor.permissions.canEditGovRules;
      if (!canVet) {
        return fail(
          'UNAUTHORIZED',
          'Officer Vetting Authority Required',
          `${actor.shortName} cannot review mock KYC dossiers. Switch to Secretary (Grace M.), Chairperson (David N.), or Election Admin (Sarah W.).`
        );
      }

      const writeBlock = getWriteBlockReason(state.systemState);
      if (writeBlock) return fail('WRITE_BLOCKED', 'Action Blocked', writeBlock);

      const existing = state.kycRecords?.[params.targetPersonaId];
      if (!existing || existing.status === 'Not Submitted') {
        return fail(
          'NOT_FOUND',
          'No Submitted Mock Dossier',
          'The selected member has not submitted a fictional KYC reference yet.'
        );
      }

      if (params.targetPersonaId === actor.id) {
        return fail(
          'UNAUTHORIZED',
          'Self-Vetting Blocked',
          'Officers cannot approve or reject their own KYC dossier. Switch to another officer persona to perform dual-control review.'
        );
      }

      const nowDate = new Date().toISOString().slice(0, 10);
      const updated: FictionalKycRecord = {
        ...existing,
        status: params.decision,
        reviewedBy: actor.name,
        reviewedAt: nowDate,
        officerNote:
          params.officerNote.trim() ||
          (params.decision === 'Mock Review Approved'
            ? 'Mock synthetic identity review approved for demonstration purposes only (not real KYC).'
            : 'Please verify synthetic reference formatting and resubmit.'),
        containsRealPii: false,
      };

      const audit = createLocalAuditEntry({
        circleId: state.activeCircleId,
        actor,
        action: params.decision === 'Mock Review Approved' ? 'MOCK_KYC_APPROVED' : 'MOCK_KYC_RESUBMIT_REQUESTED',
        summary: `Updated fictional KYC dossier ${existing.syntheticIdRef} for ${PERSONAS[params.targetPersonaId].name} to "${params.decision}".`,
        ruleVersion: state.ruleSets[state.activeCircleId]?.version ?? 'GOV-RULE-v1.0',
      });

      const opId = makeOpId('kyc-rev', meta);
      const nextState: AppState = {
        ...state,
        kycRecords: {
          ...state.kycRecords,
          [params.targetPersonaId]: updated,
        },
        governanceAuditLog: [audit, ...state.governanceAuditLog],
        processedOperationIds: stampIdempotency(state, meta),
      };

      return { ok: true, data: updated, nextState, operationId: opId };
    },
  },

  // =========================================================================
  // 2. THREE-STAGE NON-CUSTODIAL STATEMENT RECONCILIATION REPOSITORY
  // =========================================================================
  reconciliation: {
    async ingestStatementBatch(state, params, meta) {
      const dup = checkIdempotency(state, meta);
      if (dup) return { ok: false, error: dup };

      const actor = PERSONAS[state.activePersonaId];
      const rbac = checkPersonaPermission(actor, 'canReconcileMoney');
      if (!rbac.allowed) {
        return fail('UNAUTHORIZED', rbac.title ?? 'Treasurer Required', rbac.reason ?? 'Only Treasurer can parse statements.');
      }

      const circle = state.circles.find((c) => c.id === params.circleId);
      const writeBlock = getWriteBlockReason(state.systemState, circle);
      if (writeBlock) return fail('WRITE_BLOCKED', 'Action Blocked', writeBlock);
      if (!circle) return fail('NOT_FOUND', 'Circle Not Found', 'Target circle does not exist.');

      if (!params.rawInput.trim()) {
        return fail(
          'VALIDATION_ERROR',
          'Empty Statement Input',
          'Paste M-Pesa confirmation SMS lines or load a sample Kenyan Paybill/Bank CSV statement.'
        );
      }

      const batchId = `batch-${Date.now().toString(36)}`;
      const circleLedger = state.ledger.filter((l) => l.circleId === params.circleId);
      const parsedRows = parseAndSuggestStatementMatches({
        circleId: params.circleId,
        rawInput: params.rawInput,
        batchId,
        circleLedger,
      });

      if (parsedRows.length === 0) {
        return fail(
          'VALIDATION_ERROR',
          'No Recognised Statement Rows',
          'Provide CSV lines (Date,RefCode,Sender,AmountKES,Channel) or standard Safaricom M-Pesa confirmation messages.'
        );
      }

      const audit = createLocalAuditEntry({
        circleId: params.circleId,
        actor,
        action: 'STATEMENT_SUGGESTIONS_PARSED',
        summary: `Client-side parsed ${parsedRows.length} statement lines from "${params.sourceLabel}" into Stage 1 Suggested Matches (ledger untouched).`,
        ruleVersion: state.ruleSets[params.circleId]?.version ?? circle.ruleVersion,
      });

      const opId = makeOpId('stmt-ing', meta);
      const nextState: AppState = {
        ...state,
        // Keep previous circles' rows + replace un-reconciled old suggestions for this circle while preserving already-reconciled evidence rows
        statementMatchRows: [
          ...parsedRows,
          ...state.statementMatchRows.filter(
            (r) => r.circleId !== params.circleId || r.stage === 'Reconciled Demo'
          ),
        ],
        governanceAuditLog: [audit, ...state.governanceAuditLog],
        processedOperationIds: stampIdempotency(state, meta),
      };

      return { ok: true, data: { batchId, rows: parsedRows }, nextState, operationId: opId };
    },

    async reviewStatementMatch(state, params, meta) {
      const dup = checkIdempotency(state, meta);
      if (dup) return { ok: false, error: dup };

      const actor = PERSONAS[state.activePersonaId];
      const rbac = checkPersonaPermission(actor, 'canReconcileMoney');
      if (!rbac.allowed) {
        return fail('UNAUTHORIZED', rbac.title ?? 'Treasurer Required', rbac.reason ?? 'Only Treasurer can review matches.');
      }

      const row = state.statementMatchRows.find((r) => r.id === params.rowId);
      if (!row) return fail('NOT_FOUND', 'Statement Row Not Found', 'Parsed statement row could not be located.');

      const circle = state.circles.find((c) => c.id === row.circleId);
      const writeBlock = getWriteBlockReason(state.systemState, circle);
      if (writeBlock) return fail('WRITE_BLOCKED', 'Action Blocked', writeBlock);

      if (row.stage === 'Reconciled Demo') {
        return fail(
          'DUPLICATE_OPERATION',
          'Already Reconciled',
          `Statement reference ${row.parsedRefCode} is already committed to the demonstration ledger.`
        );
      }

      if (row.confidence === 'Duplicate Already Reconciled') {
        return fail(
          'DUPLICATE_OPERATION',
          'Duplicate Receipt Blocked',
          `Reference ${row.parsedRefCode} is already reconciled in this circle and cannot be approved again.`
        );
      }

      if (params.approveForReconciliation && !row.suggestedLedgerId) {
        return fail(
          'VALIDATION_ERROR',
          'No Member Declaration Linked',
          `Reference ${row.parsedRefCode} has no matching member-submitted pending declaration to reconcile.`
        );
      }

      const nowIso = new Date().toISOString();
      const updatedRow: StatementMatchRow = {
        ...row,
        stage: params.approveForReconciliation ? 'Treasurer Reviewed' : 'Suggested',
        reviewedBy: params.approveForReconciliation ? actor.name : undefined,
        reviewedAt: params.approveForReconciliation ? nowIso : undefined,
        treasurerNote: params.treasurerNote !== undefined ? params.treasurerNote : row.treasurerNote,
      };

      const opId = makeOpId('stmt-rev', meta);
      const nextState: AppState = {
        ...state,
        statementMatchRows: state.statementMatchRows.map((r) => (r.id === row.id ? updatedRow : r)),
        processedOperationIds: stampIdempotency(state, meta),
      };

      return { ok: true, data: updatedRow, nextState, operationId: opId };
    },

    async commitReviewedMatches(state, params, meta) {
      const dup = checkIdempotency(state, meta);
      if (dup) return { ok: false, error: dup };

      const actor = PERSONAS[state.activePersonaId];
      const rbac = checkPersonaPermission(actor, 'canReconcileMoney');
      if (!rbac.allowed) {
        return fail('UNAUTHORIZED', rbac.title ?? 'Treasurer Required', rbac.reason ?? 'Only Treasurer can commit reconciled rows.');
      }

      const circle = state.circles.find((c) => c.id === params.circleId);
      const writeBlock = getWriteBlockReason(state.systemState, circle);
      if (writeBlock) return fail('WRITE_BLOCKED', 'Action Blocked', writeBlock);
      if (!circle) return fail('NOT_FOUND', 'Circle Not Found', 'Target circle does not exist.');

      const targetRows = state.statementMatchRows.filter(
        (r) => r.circleId === params.circleId && params.rowIds.includes(r.id)
      );

      // Safeguard 3: Automated suggestions CANNOT bypass Stage 2 Treasurer Review
      const unreviewed = targetRows.filter((r) => r.stage !== 'Treasurer Reviewed');
      if (unreviewed.length > 0) {
        return fail(
          'INVALID_TRANSITION',
          'Treasurer Review Stage Required',
          'Automated suggested matches cannot be committed directly. Review and explicitly confirm each match in Stage 2 first.'
        );
      }

      if (targetRows.length === 0) {
        return fail(
          'VALIDATION_ERROR',
          'No Treasurer-Reviewed Rows Selected',
          'Confirm at least one suggested match in Stage 2 before committing reconciled demonstration records.'
        );
      }

      // Build existing reconciled reference registry to block duplicate receipt reconciliation
      const alreadyReconciledRefs = new Set(
        state.ledger
          .filter((l) => l.circleId === params.circleId && l.status === 'Sample Reconciled')
          .map((l) => normalizeRef(l.referenceCode))
      );

      const nowIso = new Date().toISOString();
      const skippedDuplicates: string[] = [];
      const committedRowByLedgerId = new Map<string, StatementMatchRow>();
      const committedRowIds = new Set<string>();

      for (const row of targetRows) {
        const refNorm = normalizeRef(row.parsedRefCode);
        if (alreadyReconciledRefs.has(refNorm) || !row.suggestedLedgerId) {
          skippedDuplicates.push(row.parsedRefCode);
          continue;
        }
        const ledgerItem = state.ledger.find(
          (l) => l.id === row.suggestedLedgerId && l.circleId === params.circleId
        );
        if (!ledgerItem || ledgerItem.status === 'Sample Reconciled') {
          skippedDuplicates.push(row.parsedRefCode);
          continue;
        }
        alreadyReconciledRefs.add(refNorm);
        committedRowByLedgerId.set(ledgerItem.id, row);
        committedRowIds.add(row.id);
      }

      if (committedRowIds.size === 0) {
        return fail(
          'DUPLICATE_OPERATION',
          'Duplicate Receipt Reconciliation Blocked',
          `All selected receipt reference(s) (${skippedDuplicates.join(', ')}) are already reconciled and cannot be committed twice.`
        );
      }

      let addedKES = 0;
      const updatedLedger = state.ledger.map((entry) => {
        const matchedRow = committedRowByLedgerId.get(entry.id);
        if (!matchedRow) return entry;
        addedKES += entry.amountKES;
        // Preserve original member declaration fields intact; attach statementEvidence alongside
        return {
          ...entry,
          status: 'Sample Reconciled' as const,
          statementEvidence: {
            batchId: matchedRow.batchId,
            parsedRefCode: matchedRow.parsedRefCode,
            parsedAmountKES: matchedRow.parsedAmountKES,
            parsedDate: matchedRow.parsedDate,
            rawLine: matchedRow.rawLine,
            reviewedBy: matchedRow.reviewedBy ?? actor.name,
            reconciledBy: actor.name,
            reconciledAt: nowIso,
          },
        };
      });

      const updatedRows = state.statementMatchRows.map((row) => {
        if (committedRowIds.has(row.id)) {
          return {
            ...row,
            stage: 'Reconciled Demo' as const,
            reconciledBy: actor.name,
            reconciledAt: nowIso,
          };
        }
        if (skippedDuplicates.includes(row.parsedRefCode)) {
          return {
            ...row,
            confidence: 'Duplicate Already Reconciled' as const,
            stage: 'Suggested' as const,
          };
        }
        return row;
      });

      const updatedCircles = state.circles.map((c) =>
        c.id === params.circleId
          ? {
              ...c,
              treasurySampleKES: c.treasurySampleKES + addedKES,
              pendingContributionsKES: Math.max(0, c.pendingContributionsKES - addedKES),
            }
          : c
      );

      const refsCommitted = Array.from(committedRowByLedgerId.values()).map((r) => r.parsedRefCode);
      const audit = createLocalAuditEntry({
        circleId: params.circleId,
        actor,
        action: 'STATEMENT_RECONCILIATION_COMMITTED',
        summary: `Promoted ${committedRowIds.size} Treasurer-reviewed match(es) [${refsCommitted.join(', ')}] totaling KES ${addedKES.toLocaleString('en-KE')} to Sample Reconciled while preserving original member declarations.`,
        ruleVersion: state.ruleSets[params.circleId]?.version ?? circle.ruleVersion,
      });

      const opId = makeOpId('stmt-commit', meta);
      const nextState: AppState = {
        ...state,
        circles: updatedCircles,
        ledger: updatedLedger,
        statementMatchRows: updatedRows,
        governanceAuditLog: [audit, ...state.governanceAuditLog],
        processedOperationIds: stampIdempotency(state, meta),
      };

      return {
        ok: true,
        data: { reconciledCount: committedRowIds.size, skippedDuplicates },
        nextState,
        operationId: opId,
      };
    },
  },

  // =========================================================================
  // 3. CLAUSE-BY-CLAUSE CONSTITUTION & CONFIGURABLE NOTICE REPOSITORY
  // =========================================================================
  constitution: {
    async applyTemplateToDraft(state, params, meta) {
      const dup = checkIdempotency(state, meta);
      if (dup) return { ok: false, error: dup };

      const actor = PERSONAS[state.activePersonaId];
      const rbac = checkPersonaPermission(actor, 'canEditGovRules');
      if (!rbac.allowed) {
        return fail('UNAUTHORIZED', rbac.title ?? 'Chair / Admin Required', rbac.reason ?? 'Only Chair or Governance Admin may edit constitutional drafts.');
      }

      const circle = state.circles.find((c) => c.id === params.circleId);
      const writeBlock = getWriteBlockReason(state.systemState, circle);
      if (writeBlock) return fail('WRITE_BLOCKED', 'Action Blocked', writeBlock);

      const current = ensureCircleConstitution(state, params.circleId);
      const pack = KENYAN_CONSTITUTION_TEMPLATES[params.templateKey];
      const nowIso = new Date().toISOString();

      // Modifies WORKING DRAFT ONLY — never mutates formally adoptedHistory!
      const updated: CircleConstitutionState = {
        ...current,
        templateName: pack.name,
        draftClauses: pack.clauses.map((c) => ({ ...c })),
        draftNoticeDays: pack.defaultNoticeDays,
        draftFrameworkLabel: pack.frameworkLabel,
        hasUnadoptedDraft: true,
        lastDraftUpdatedAt: nowIso,
        lastDraftUpdatedBy: actor.name,
      };

      const opId = makeOpId('const-tpl', meta);
      const nextState: AppState = {
        ...state,
        constitutions: {
          ...state.constitutions,
          [params.circleId]: updated,
        },
        processedOperationIds: stampIdempotency(state, meta),
      };
      return { ok: true, data: updated, nextState, operationId: opId };
    },

    async saveDraftClause(state, params, meta) {
      const dup = checkIdempotency(state, meta);
      if (dup) return { ok: false, error: dup };

      const actor = PERSONAS[state.activePersonaId];
      const rbac = checkPersonaPermission(actor, 'canEditGovRules');
      if (!rbac.allowed) {
        return fail('UNAUTHORIZED', rbac.title ?? 'Chair / Admin Required', rbac.reason ?? 'Only Chair or Governance Admin may edit constitutional drafts.');
      }

      const circle = state.circles.find((c) => c.id === params.circleId);
      const writeBlock = getWriteBlockReason(state.systemState, circle);
      if (writeBlock) return fail('WRITE_BLOCKED', 'Action Blocked', writeBlock);

      if (!params.clause.title.trim() || params.clause.body.trim().length < 15) {
        return fail(
          'VALIDATION_ERROR',
          'Clause Details Incomplete',
          'Provide a clear clause title and substantive constitutional wording (at least 15 characters).'
        );
      }

      const current = ensureCircleConstitution(state, params.circleId);
      const exists = current.draftClauses.some((c) => c.id === params.clause.id);
      const nextDraftClauses: ConstitutionClause[] = exists
        ? current.draftClauses.map((c) => (c.id === params.clause.id ? { ...params.clause } : c))
        : [...current.draftClauses, { ...params.clause }];

      const updated: CircleConstitutionState = {
        ...current,
        draftClauses: nextDraftClauses,
        hasUnadoptedDraft: true,
        lastDraftUpdatedAt: new Date().toISOString(),
        lastDraftUpdatedBy: actor.name,
      };

      const opId = makeOpId('const-clause', meta);
      const nextState: AppState = {
        ...state,
        constitutions: {
          ...state.constitutions,
          [params.circleId]: updated,
        },
        processedOperationIds: stampIdempotency(state, meta),
      };
      return { ok: true, data: updated, nextState, operationId: opId };
    },

    async updateDraftNoticePolicy(state, params, meta) {
      const dup = checkIdempotency(state, meta);
      if (dup) return { ok: false, error: dup };

      const actor = PERSONAS[state.activePersonaId];
      const rbac = checkPersonaPermission(actor, 'canEditGovRules');
      if (!rbac.allowed) {
        return fail('UNAUTHORIZED', rbac.title ?? 'Chair / Admin Required', rbac.reason ?? 'Only Chair or Governance Admin may change statutory notice rules.');
      }

      const circle = state.circles.find((c) => c.id === params.circleId);
      const writeBlock = getWriteBlockReason(state.systemState, circle);
      if (writeBlock) return fail('WRITE_BLOCKED', 'Action Blocked', writeBlock);

      if (!Number.isFinite(params.noticeDays) || params.noticeDays < 2 || params.noticeDays > 60) {
        return fail(
          'VALIDATION_ERROR',
          'Invalid Notice Window',
          'Constitutional sitting notice days must be between 2 and 60 days.'
        );
      }

      const current = ensureCircleConstitution(state, params.circleId);
      const updated: CircleConstitutionState = {
        ...current,
        draftNoticeDays: Math.round(params.noticeDays),
        draftFrameworkLabel: params.frameworkLabel.trim() || current.draftFrameworkLabel,
        hasUnadoptedDraft: true,
        lastDraftUpdatedAt: new Date().toISOString(),
        lastDraftUpdatedBy: actor.name,
      };

      const opId = makeOpId('const-notice', meta);
      const nextState: AppState = {
        ...state,
        constitutions: {
          ...state.constitutions,
          [params.circleId]: updated,
        },
        processedOperationIds: stampIdempotency(state, meta),
      };
      return { ok: true, data: updated, nextState, operationId: opId };
    },

    async adoptConstitutionVersion(state, params, meta) {
      const dup = checkIdempotency(state, meta);
      if (dup) return { ok: false, error: dup };

      const actor = PERSONAS[state.activePersonaId];
      const rbac = checkPersonaPermission(actor, 'canEditGovRules');
      if (!rbac.allowed) {
        return fail('UNAUTHORIZED', rbac.title ?? 'Chair / Admin Required', rbac.reason ?? 'Only Chair or Governance Admin can formally adopt a new constitutional version.');
      }

      const circle = state.circles.find((c) => c.id === params.circleId);
      const writeBlock = getWriteBlockReason(state.systemState, circle);
      if (writeBlock) return fail('WRITE_BLOCKED', 'Action Blocked', writeBlock);
      if (!circle) return fail('NOT_FOUND', 'Circle Not Found', 'Target circle does not exist.');

      const current = ensureCircleConstitution(state, params.circleId);
      if (!current.hasUnadoptedDraft) {
        return fail(
          'INVALID_TRANSITION',
          'No Unadopted Draft Changes',
          'Edit at least one draft clause or notice window before formally adopting a new version.'
        );
      }
      if (params.adoptionSummary.trim().length < 8) {
        return fail(
          'VALIDATION_ERROR',
          'Adoption Rationale Required',
          'Enter a clear ratification summary (at least 8 characters) to record in the immutable version trail.'
        );
      }

      const nextVersion = bumpRuleVersion(current.activeVersion);
      const today = new Date().toISOString().slice(0, 10);
      const snapshot: ConstitutionVersionSnapshot = {
        version: nextVersion,
        adoptedAt: today,
        adoptedBy: actor.name,
        frameworkLabel: current.draftFrameworkLabel,
        noticeDays: current.draftNoticeDays,
        summary: params.adoptionSummary.trim(),
        clauses: current.draftClauses.map((c) => ({ ...c })),
      };

      // Append-only: ALL previous adopted versions remain immutable in adoptedHistory
      const updatedConstitution: CircleConstitutionState = {
        ...current,
        activeVersion: nextVersion,
        adoptedHistory: [snapshot, ...current.adoptedHistory],
        hasUnadoptedDraft: false,
      };

      const existingRuleSet = state.ruleSets[params.circleId];
      const updatedRuleSets = existingRuleSet
        ? {
            ...state.ruleSets,
            [params.circleId]: {
              ...existingRuleSet,
              version: nextVersion,
              effectiveDate: today,
              noticeDays: current.draftNoticeDays,
              auditTrail: [
                {
                  version: nextVersion,
                  date: today,
                  summary: `${params.adoptionSummary.trim()} (Notice window: ${current.draftNoticeDays} days · ${current.draftFrameworkLabel})`,
                  approvedBy: actor.name,
                },
                ...existingRuleSet.auditTrail,
              ],
            },
          }
        : state.ruleSets;

      const updatedCircles = state.circles.map((c) =>
        c.id === params.circleId ? { ...c, ruleVersion: nextVersion } : c
      );

      const audit = createLocalAuditEntry({
        circleId: params.circleId,
        actor,
        action: 'CONSTITUTION_VERSION_ADOPTED',
        summary: `Formally adopted ${nextVersion} (${current.draftClauses.length} articles, ${current.draftNoticeDays}-day notice policy): ${params.adoptionSummary.trim()}. Prior versions preserved immutably.`,
        ruleVersion: nextVersion,
      });

      const opId = makeOpId('const-adopt', meta);
      const nextState: AppState = {
        ...state,
        circles: updatedCircles,
        ruleSets: updatedRuleSets,
        constitutions: {
          ...state.constitutions,
          [params.circleId]: updatedConstitution,
        },
        governanceAuditLog: [audit, ...state.governanceAuditLog],
        processedOperationIds: stampIdempotency(state, meta),
      };

      return { ok: true, data: updatedConstitution, nextState, operationId: opId };
    },
  },

  // =========================================================================
  // 4. AGM ARCHIVE PACK & CONFIGURABLE SITTING NOTICES REPOSITORY
  // =========================================================================
  archiveNotice: {
    async assembleAgmArchivePack(state, params) {
      const circle = state.circles.find((c) => c.id === params.circleId);
      if (!circle) return fail('NOT_FOUND', 'Circle Not Found', 'Target circle does not exist.');

      const actor = PERSONAS[state.activePersonaId];
      const meeting = params.meetingId
        ? state.meetings.find((m) => m.id === params.meetingId && m.circleId === params.circleId)
        : state.meetings.find((m) => m.circleId === params.circleId);

      const lockedMinutes = state.minutes.filter(
        (m) => m.circleId === params.circleId && m.status === 'Finalised & Locked'
      );
      const reconciledLedger = state.ledger.filter(
        (l) => l.circleId === params.circleId && l.status === 'Sample Reconciled'
      );
      const resolutions = state.resolutions.filter((r) => r.circleId === params.circleId);
      const constitution = ensureCircleConstitution(state, params.circleId);
      const activeAdopted = constitution.adoptedHistory[0];

      const exhibitsIncluded: string[] = [];
      const payload: Record<string, unknown> = {
        disclaimer: 'NON-AUTHORITATIVE DEMONSTRATION DOCUMENT — NOT AN OFFICIAL FILING',
        circle: {
          id: circle.id,
          name: circle.name,
          location: circle.location,
          ruleVersion: circle.ruleVersion,
          quorumPercent: circle.quorumPercent,
        },
      };

      if (params.exhibits.includeLockedMinutes) {
        exhibitsIncluded.push(`13-Section Locked Minutes (${lockedMinutes.length})`);
        payload.lockedMinutes = lockedMinutes;
      }
      if (params.exhibits.includeAttendanceRoll && meeting) {
        const presentCount = meeting.attendeesCheckedIn.length;
        exhibitsIncluded.push(`Sitting Roll Call & Quorum (${presentCount}/${meeting.quorumRequired})`);
        payload.attendanceRoll = {
          meetingTitle: meeting.title,
          date: meeting.date,
          timeEAT: meeting.timeEAT,
          quorumPresent: presentCount,
          quorumRequired: meeting.quorumRequired,
          attendees: meeting.attendeesCheckedIn,
        };
      }
      if (params.exhibits.includeReconciledLedger) {
        exhibitsIncluded.push(`Non-Custodial Reconciled Ledger (${reconciledLedger.length} entries)`);
        payload.reconciledLedger = reconciledLedger;
      }
      if (params.exhibits.includeResolutionsEvidence) {
        exhibitsIncluded.push(`Passed Resolutions & Evidence (${resolutions.length})`);
        payload.resolutions = resolutions;
      }
      if (params.exhibits.includeAdoptedConstitution && activeAdopted) {
        exhibitsIncluded.push(`Adopted Constitution ${activeAdopted.version} (${activeAdopted.clauses.length} articles)`);
        payload.adoptedConstitution = activeAdopted;
      }

      if (exhibitsIncluded.length === 0) {
        return fail(
          'VALIDATION_ERROR',
          'Select At Least One Exhibit',
          'Choose at least one statutory exhibit to assemble the demonstration AGM Archive Pack.'
        );
      }

      const reconciledTotalKES = reconciledLedger.reduce((sum, l) => sum + l.amountKES, 0);
      const rawJson = JSON.stringify(payload);
      const doc: AgmArchivePackDocument = {
        packId: `AGM-DEMO-${circle.id.toUpperCase()}-${Date.now().toString(36).toUpperCase()}`,
        generatedAt: new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC',
        generatedBy: actor.name,
        circleId: circle.id,
        circleName: circle.name,
        ruleVersion: circle.ruleVersion,
        sittingLabel: meeting ? `${meeting.title} (${meeting.date})` : 'Annual Circle Archive Snapshot',
        watermark: 'NON-AUTHORITATIVE DEMONSTRATION DOCUMENT — NOT AN OFFICIAL FILING',
        integrityChecksumPreview: computeDemoChecksum(rawJson),
        exhibitsIncluded,
        summary: {
          lockedMinutesCount: lockedMinutes.length,
          reconciledEntriesCount: reconciledLedger.length,
          reconciledTotalKES,
          resolutionsCount: resolutions.length,
          adoptedClauseCount: activeAdopted?.clauses.length ?? 0,
        },
        payload,
      };

      const opId = makeOpId('agm-pack');
      return { ok: true, data: doc, nextState: state, operationId: opId };
    },

    async dispatchSittingNotice(state, params, meta) {
      const dup = checkIdempotency(state, meta);
      if (dup) return { ok: false, error: dup };

      const actor = PERSONAS[state.activePersonaId];
      const rbac = checkPersonaPermission(actor, 'canScheduleMeetings');
      if (!rbac.allowed) {
        return fail('UNAUTHORIZED', rbac.title ?? 'Officer Authority Required', rbac.reason ?? 'Switch to Secretary, Chair, or Committee Member to issue sitting notices.');
      }

      const circle = state.circles.find((c) => c.id === params.circleId);
      const writeBlock = getWriteBlockReason(state.systemState, circle);
      if (writeBlock) return fail('WRITE_BLOCKED', 'Action Blocked', writeBlock);
      if (!circle) return fail('NOT_FOUND', 'Circle Not Found', 'Target circle does not exist.');

      const meeting = state.meetings.find((m) => m.id === params.meetingId && m.circleId === params.circleId);
      if (!meeting) {
        return fail('NOT_FOUND', 'Sitting Not Found', 'Select a valid circle sitting before logging a notice dispatch.');
      }

      if (params.previewText.trim().length < 15) {
        return fail('VALIDATION_ERROR', 'Notice Body Too Short', 'Enter the full notice copy before logging dispatch.');
      }

      // Read configurable constitutional notice window from Circle RuleSet / Constitution
      const configuredNoticeDays =
        state.constitutions?.[params.circleId]?.adoptedHistory?.[0]?.noticeDays ??
        state.ruleSets[params.circleId]?.noticeDays ??
        14;

      const meetsConstitutionalWindow =
        params.noticeType === 'Statutory Sitting Notice'
          ? params.daysBeforeSitting >= configuredNoticeDays
          : true;

      const notice: DispatchedSittingNotice = {
        id: `ntc-${Date.now().toString(36)}`,
        circleId: params.circleId,
        meetingId: meeting.id,
        meetingTitle: meeting.title,
        noticeType: params.noticeType,
        channel: params.channel,
        language: params.language,
        configuredNoticeDays,
        daysBeforeSitting: params.daysBeforeSitting,
        meetsConstitutionalWindow,
        dispatchedBy: actor.name,
        dispatchedAt: new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC',
        recipientCount: circle.memberCount,
        previewText: params.previewText.trim(),
      };

      const audit = createLocalAuditEntry({
        circleId: params.circleId,
        actor,
        action: 'SITTING_NOTICE_LOGGED',
        summary: `Logged ${params.noticeType} via ${params.channel} (${params.language.toUpperCase()}) for "${meeting.title}" (${params.daysBeforeSitting}d lead vs ${configuredNoticeDays}d constitutional rule).`,
        ruleVersion: state.ruleSets[params.circleId]?.version ?? circle.ruleVersion,
      });

      const opId = makeOpId('notice', meta);
      const nextState: AppState = {
        ...state,
        dispatchedNotices: [notice, ...state.dispatchedNotices],
        governanceAuditLog: [audit, ...state.governanceAuditLog],
        processedOperationIds: stampIdempotency(state, meta),
      };

      return { ok: true, data: notice, nextState, operationId: opId };
    },
  },

  // =========================================================================
  // 5. ANONYMIZED SIMULATED NEUTRAL MEDIATION REPOSITORY
  // =========================================================================
  mediation: {
    async updateMediationStage(state, params, meta) {
      const dup = checkIdempotency(state, meta);
      if (dup) return { ok: false, error: dup };

      const actor = PERSONAS[state.activePersonaId];
      const canMediate =
        actor.permissions.canReviewProposals ||
        actor.permissions.canReviewWelfare ||
        actor.permissions.canEditGovRules;
      if (!canMediate) {
        return fail(
          'UNAUTHORIZED',
          'Officer / Neutral Panel Demo Role Required',
          `${actor.shortName} cannot advance mediation dossier stages. Switch to Secretary (Grace M.), Chairperson (David N.), or Committee Member (Sarah W.).`
        );
      }

      const dossier = state.mediationDossiers.find((d) => d.id === params.dossierId);
      if (!dossier) return fail('NOT_FOUND', 'Mediation Dossier Not Found', 'Target dossier does not exist.');

      const circle = state.circles.find((c) => c.id === dossier.circleId);
      const writeBlock = getWriteBlockReason(state.systemState, circle);
      if (writeBlock) return fail('WRITE_BLOCKED', 'Action Blocked', writeBlock);

      const allowed = ALLOWED_MEDIATION_NEXT[dossier.stage] ?? [];
      if (!allowed.includes(params.nextStage)) {
        return fail(
          'INVALID_TRANSITION',
          'Invalid Mediation Stage Transition',
          `Dossier ${dossier.caseCode} cannot move directly from "${dossier.stage}" to "${params.nextStage}".`
        );
      }

      const nowStr = new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC';
      const extraNote = params.note?.trim()
        ? [
            {
              id: `mn-${Date.now().toString(36)}`,
              author: `${actor.name} (Simulated Neutral View)`,
              timestamp: nowStr,
              body: params.note.trim(),
            },
          ]
        : [];

      const updated: MediationDossier = {
        ...dossier,
        stage: params.nextStage,
        neutralNotes: [...extraNote, ...dossier.neutralNotes],
      };

      const audit = createLocalAuditEntry({
        circleId: dossier.circleId,
        actor,
        action: 'SIMULATED_MEDIATION_STAGE_UPDATED',
        summary: `Advanced anonymized dossier ${dossier.caseCode} (${dossier.partyAAlias} / ${dossier.partyBAlias}) to "${params.nextStage}" (non-binding demonstration).`,
        ruleVersion: state.ruleSets[dossier.circleId]?.version ?? 'GOV-RULE-v1.0',
      });

      const opId = makeOpId('med-stage', meta);
      const nextState: AppState = {
        ...state,
        mediationDossiers: state.mediationDossiers.map((d) => (d.id === dossier.id ? updated : d)),
        governanceAuditLog: [audit, ...state.governanceAuditLog],
        processedOperationIds: stampIdempotency(state, meta),
      };

      return { ok: true, data: updated, nextState, operationId: opId };
    },

    async toggleMediationChecklistItem(state, params, meta) {
      const dup = checkIdempotency(state, meta);
      if (dup) return { ok: false, error: dup };

      const dossier = state.mediationDossiers.find((d) => d.id === params.dossierId);
      if (!dossier) return fail('NOT_FOUND', 'Mediation Dossier Not Found', 'Target dossier does not exist.');

      const circle = state.circles.find((c) => c.id === dossier.circleId);
      const writeBlock = getWriteBlockReason(state.systemState, circle);
      if (writeBlock) return fail('WRITE_BLOCKED', 'Action Blocked', writeBlock);

      const updated: MediationDossier = {
        ...dossier,
        evidenceChecklist: dossier.evidenceChecklist.map((item) =>
          item.id === params.itemId ? { ...item, verified: !item.verified } : item
        ),
      };

      const opId = makeOpId('med-chk', meta);
      const nextState: AppState = {
        ...state,
        mediationDossiers: state.mediationDossiers.map((d) => (d.id === dossier.id ? updated : d)),
        processedOperationIds: stampIdempotency(state, meta),
      };
      return { ok: true, data: updated, nextState, operationId: opId };
    },

    async addNeutralMediationNote(state, params, meta) {
      const dup = checkIdempotency(state, meta);
      if (dup) return { ok: false, error: dup };

      const dossier = state.mediationDossiers.find((d) => d.id === params.dossierId);
      if (!dossier) return fail('NOT_FOUND', 'Mediation Dossier Not Found', 'Target dossier does not exist.');

      const circle = state.circles.find((c) => c.id === dossier.circleId);
      const writeBlock = getWriteBlockReason(state.systemState, circle);
      if (writeBlock) return fail('WRITE_BLOCKED', 'Action Blocked', writeBlock);

      if (params.body.trim().length < 5) {
        return fail('VALIDATION_ERROR', 'Note Too Short', 'Enter a clear voluntary mediation observation.');
      }

      const actor = PERSONAS[state.activePersonaId];
      const updated: MediationDossier = {
        ...dossier,
        neutralNotes: [
          {
            id: `mn-${Date.now().toString(36)}`,
            author: `${actor.name} (Simulated Neutral View)`,
            timestamp: new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC',
            body: params.body.trim(),
          },
          ...dossier.neutralNotes,
        ],
      };

      const opId = makeOpId('med-note', meta);
      const nextState: AppState = {
        ...state,
        mediationDossiers: state.mediationDossiers.map((d) => (d.id === dossier.id ? updated : d)),
        processedOperationIds: stampIdempotency(state, meta),
      };
      return { ok: true, data: updated, nextState, operationId: opId };
    },
  },
};
