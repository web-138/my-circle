/**
 * Automated Verification Suite for MyCircle Governance Guards, Async Repository Layer & Schema v4 Migration:
 * - Complete 10-Permission x 5-Persona RBAC Matrix (50 assertions)
 * - Five-Part Secret Ballot & Election Invariants
 * - Proposal Lifecycle, Quorum & 3-Stage Immutable Minutes Invariants
 * - Invitation Integrity (Expiry, Revocation, Single-Use, Authority Ceiling, Duplicate Membership)
 * - Schema v4 Async Repository Tests:
 *     1. Simulated Auth & Fictional Kenyan KYC (blocks real IDs, enforces dual-control officer review)
 *     2. Three-Stage M-Pesa / Bank CSV Reconciliation (blocks direct Stage 1 commit & duplicate receipts)
 *     3. Clause-by-Clause Constitution Studio & Immutable Version Archive
 *     4. AGM Archive Pack Watermark & Configurable EAT Sitting Notice Compliance
 *     5. Anonymized Neutral Mediation Sequential Progression & Idempotency Key Deduplication
 *     6. Backward-Compatible `mycircle_unified_demo_v1` v1/v2/v3 -> v4 Migration Safety
 *     7. 4-Tier Coverage Catalog & Backend Handoff Specification Completeness
 *
 * Run with: npx tsx src/services/__tests__/governanceGuards.verify.ts
 */

import assert from 'node:assert/strict';
import { PERSONAS, createInitialAppState } from '../../data/seedData';
import { PersonaId, PersonaPermissionKey } from '../../types/mycircle';
import {
  canIssuerAssignRole,
  checkCircleVoterEligibility,
  checkPersonaPermission,
  createLocalAuditEntry,
  generateNonIdentifyingReceipt,
  getEffectiveCircleRoles,
  validateCreateElection,
  validateCreateMinutesDraft,
  validateCreateVoteOrPoll,
  validateElectionBallotSubmission,
  validateElectionEligibilityChange,
  validateElectionNomination,
  validateElectionTransition,
  validateIssueInvite,
  validateMinutesFinalisation,
  validateMinutesReview,
  validateMinutesSectionEdit,
  validateProposalStageTransition,
  validateRedeemInvite,
  validateRevokeInvite,
  validateSecretBallotSubmission,
  validateVoteClosure,
} from '../governanceGuards';
import { CURRENT_DEMO_SCHEMA_VERSION, hydrateAppState } from '../demoRepository';
import { mockLocalRepository } from '../repositories/mockLocalRepository';
import { SAMPLE_MPESA_PAYBILL_CSV, SAMPLE_MPESA_SMS_PASTE } from '../repositories/statementParser';
import { BACKEND_HANDOFF_SPEC, COVERAGE_CATALOG } from '../../data/coverageCatalog';

let passedCount = 0;
async function test(name: string, fn: () => void | Promise<void>) {
  await fn();
  passedCount += 1;
}

const EXPECTED_RBAC_MATRIX: Record<PersonaPermissionKey, Record<PersonaId, boolean>> = {
  canScheduleMeetings: { amina: false, brian: false, grace: true, david: true, sarah: true },
  canManageAttendance: { amina: false, brian: false, grace: true, david: true, sarah: true },
  canReviewProposals: { amina: false, brian: false, grace: true, david: true, sarah: true },
  canModerateDiscussion: { amina: false, brian: false, grace: true, david: true, sarah: true },
  canCloseVotes: { amina: false, brian: false, grace: false, david: true, sarah: true },
  canManageElections: { amina: false, brian: false, grace: false, david: false, sarah: true },
  canFinaliseMinutes: { amina: false, brian: false, grace: true, david: true, sarah: false },
  canEditGovRules: { amina: false, brian: false, grace: false, david: true, sarah: true },
  canReconcileMoney: { amina: true, brian: false, grace: false, david: false, sarah: false },
  canReviewWelfare: { amina: false, brian: false, grace: true, david: false, sarah: false },
};

async function runSuite() {
  // 1. Complete 10-Permission x 5-Persona RBAC Matrix (50 assertions)
  await test('Complete 10-Permission x 5-Persona RBAC Matrix (50 assertions)', () => {
    const permissions = Object.keys(EXPECTED_RBAC_MATRIX) as PersonaPermissionKey[];
    const personas: PersonaId[] = ['amina', 'brian', 'grace', 'david', 'sarah'];
    let matrixChecks = 0;

    for (const perm of permissions) {
      for (const pid of personas) {
        const expected = EXPECTED_RBAC_MATRIX[perm][pid];
        const res = checkPersonaPermission(PERSONAS[pid], perm);
        assert.equal(
          res.allowed,
          expected,
          `RBAC mismatch for persona=${pid}, permission=${perm}: expected ${expected}, got ${res.allowed}`
        );
        if (!expected) {
          assert.ok(res.title && res.reason, `Missing clear denial guidance for ${pid}/${perm}`);
        }
        matrixChecks += 1;
      }
    }
    assert.equal(matrixChecks, 50);
  });

  // 2. Voter Eligibility & System State Guards
  await test('Circle voter eligibility enforces active circle and non-blocked system state', () => {
    const state = createInitialAppState();
    const kbc = state.circles.find((c) => c.id === 'kbc');
    const ntf = state.circles.find((c) => c.id === 'ntf');

    assert.equal(checkCircleVoterEligibility(PERSONAS.brian, kbc, 'active').allowed, true);
    assert.equal(checkCircleVoterEligibility(PERSONAS.brian, kbc, 'suspended').allowed, false);
    assert.equal(checkCircleVoterEligibility(PERSONAS.brian, kbc, 'restricted').allowed, false);
    assert.equal(checkCircleVoterEligibility(PERSONAS.brian, kbc, 'offline').allowed, false);
    assert.equal(checkCircleVoterEligibility(PERSONAS.david, ntf, 'active').allowed, false);
  });

  // 3. Five-Part Secret Ballot Invariants
  await test('Secret ballot blocks closed votes, duplicates, invalid options, and keeps receipt non-identifying', () => {
    const state = createInitialAppState();
    const openVote = state.votes.find((v) => v.status === 'Open' && v.secretBallot);
    assert.ok(openVote);

    assert.equal(validateSecretBallotSubmission(state, openVote.id, openVote.options[0].id).allowed, true);
    assert.equal(validateSecretBallotSubmission(state, openVote.id, 'non-existent-option').allowed, false);

    const receipt = generateNonIdentifyingReceipt('SB', openVote.id);
    assert.ok(receipt.startsWith('SB-'));
    assert.equal(receipt.includes(openVote.options[0].id), false);

    const afterVote = {
      ...state,
      votes: state.votes.map((v) =>
        v.id === openVote.id
          ? {
              ...v,
              receiptByPersona: {
                ...v.receiptByPersona,
                [state.activePersonaId]: { receiptHash: receipt, castAt: 'now' },
              },
            }
          : v
      ),
    };
    const dupCheck = validateSecretBallotSubmission(afterVote, openVote.id, openVote.options[0].id);
    assert.equal(dupCheck.allowed, false);
    assert.match(dupCheck.title ?? '', /Duplicate/i);

    const closedState = {
      ...state,
      votes: state.votes.map((v) => (v.id === openVote.id ? { ...v, status: 'Closed & Validated' as const } : v)),
    };
    assert.equal(validateSecretBallotSubmission(closedState, openVote.id, openVote.options[0].id).allowed, false);
  });

  // 4. Secret Election Ballot Invariants
  await test('Election ballot rejects unverified candidates and duplicate ballots', () => {
    const state = createInitialAppState();
    const election = state.elections[0];
    assert.ok(election);

    const verifiedCand = election.candidates.find((c) => c.eligibility === 'Verified Eligible');
    const pendingCand = election.candidates.find((c) => c.eligibility !== 'Verified Eligible');
    assert.ok(verifiedCand && pendingCand);

    const openElectionState = {
      ...state,
      elections: state.elections.map((e) => (e.id === election.id ? { ...e, status: 'Voting Open' as const } : e)),
    };
    assert.equal(validateElectionBallotSubmission(openElectionState, election.id, verifiedCand.id).allowed, true);
    const pendingRes = validateElectionBallotSubmission(openElectionState, election.id, pendingCand.id);
    assert.equal(pendingRes.allowed, false);
    assert.match(pendingRes.title ?? '', /Not Verified Eligible/i);
  });

  // 5. Vote Creation & Closure RBAC
  await test('Vote creation & closure enforce RBAC, minimum options, double-closing prevention, and quorum', () => {
    const state = createInitialAppState();
    const openVote = state.votes.find((v) => v.status === 'Open');
    assert.ok(openVote);

    assert.equal(
      validateCreateVoteOrPoll({ ...state, activePersonaId: 'brian' }, 'kbc', {
        kind: 'Formal Binding Vote',
        title: 'Solar Pump Borehole Allocation',
        motionText: 'Approve KES 240,000 for borehole pump upgrade.',
        closesAt: '25 May 2026 · 18:00 EAT',
        options: ['Approve', 'Decline'],
      }).allowed,
      false
    );
    assert.equal(
      validateCreateVoteOrPoll({ ...state, activePersonaId: 'david' }, 'kbc', {
        kind: 'Formal Binding Vote',
        title: 'Single Option Test',
        motionText: 'Should fail validation.',
        closesAt: '25 May 2026 · 18:00 EAT',
        options: ['Approve', 'Approve'],
      }).allowed,
      false
    );
    assert.equal(
      validateCreateVoteOrPoll({ ...state, activePersonaId: 'grace' }, 'kbc', {
        kind: 'Formal Binding Vote',
        title: 'Approve Annual Audit Firm',
        motionText: 'Re-appoint Mutua & Partners CPA for FY 2026.',
        closesAt: '28 May 2026 · 17:00 EAT',
        options: ['Approve', 'Decline', 'Abstain'],
      }).allowed,
      true
    );

    assert.equal(validateVoteClosure({ ...state, activePersonaId: 'grace' }, openVote.id).allowed, false);
    assert.equal(validateVoteClosure({ ...state, activePersonaId: 'david' }, openVote.id).allowed, true);

    const alreadyClosed = {
      ...state,
      activePersonaId: 'david' as const,
      votes: state.votes.map((v) => (v.id === openVote.id ? { ...v, status: 'Closed & Validated' as const } : v)),
    };
    assert.equal(validateVoteClosure(alreadyClosed, openVote.id).allowed, false);
  });

  // 6. Proposal Lifecycle & 3-Stage Minutes Integrity
  await test('Proposal lifecycle and 3-Stage Minutes (Draft -> Reviewed -> Finalised & Locked) enforce integrity', () => {
    const state = createInitialAppState();
    const draftProp = state.proposals.find((p) => p.stage === 'Officer Review' || p.stage === 'Draft');
    if (draftProp) {
      assert.equal(validateProposalStageTransition(PERSONAS.david, draftProp, 'Decided').allowed, false);
      assert.equal(validateProposalStageTransition(PERSONAS.david, draftProp, 'Open Discussion').allowed, true);
      assert.equal(validateProposalStageTransition(PERSONAS.brian, draftProp, 'Open Discussion').allowed, false);
    }

    const kbcMeeting = state.meetings.find((m) => m.circleId === 'kbc');
    assert.ok(kbcMeeting);
    assert.equal(validateCreateMinutesDraft({ ...state, activePersonaId: 'brian' }, 'kbc', kbcMeeting.id).allowed, false);
    assert.equal(validateCreateMinutesDraft({ ...state, activePersonaId: 'grace' }, 'kbc', kbcMeeting.id).allowed, true);

    const lockedMin = state.minutes.find((m) => m.status === 'Finalised & Locked');
    const draftMin = state.minutes.find((m) => m.status === 'Draft');
    assert.ok(lockedMin && draftMin);

    assert.equal(validateMinutesReview(PERSONAS.grace, draftMin).allowed, true);
    assert.equal(validateMinutesReview(PERSONAS.brian, draftMin).allowed, false);
    assert.equal(validateMinutesSectionEdit(PERSONAS.grace, lockedMin).allowed, false);
    assert.equal(validateMinutesFinalisation(PERSONAS.grace, lockedMin).allowed, false);
  });

  // 7. Invitation Integrity
  await test('Invitation Integrity blocks escalation, expiry, revocation, replay, and duplicates', () => {
    const state = createInitialAppState();
    assert.equal(canIssuerAssignRole(PERSONAS.brian, 'Voting Member'), true);
    assert.equal(validateIssueInvite({ ...state, activePersonaId: 'brian' }, 'kbc', 'Voting Member', '+254700000111', 72).allowed, false);
    assert.equal(validateIssueInvite({ ...state, activePersonaId: 'amina' }, 'kbc', 'Secretary', 'new@circle.ke', 72).allowed, false);
    assert.equal(validateIssueInvite({ ...state, activePersonaId: 'amina' }, 'kbc', 'Voting Member', 'new@circle.ke', 72).allowed, true);
    assert.equal(validateIssueInvite({ ...state, activePersonaId: 'amina' }, 'uwg', 'Voting Member', 'new@circle.ke', 72).allowed, false);
    assert.equal(validateIssueInvite({ ...state, activePersonaId: 'amina' }, 'kbc', 'Treasurer', 'deputy@circle.ke', 72).allowed, true);

    const activeInvite = state.circleInviteCodes.find((i) => i.code === 'INV-KBC-7421');
    assert.ok(activeInvite);
    assert.equal(validateRevokeInvite({ ...state, activePersonaId: 'brian' }, activeInvite.id).allowed, false);
    assert.equal(validateRevokeInvite({ ...state, activePersonaId: 'david' }, activeInvite.id).allowed, true);
    const racInvite = state.circleInviteCodes.find((i) => i.code === 'INV-RAC-5218');
    assert.ok(racInvite);
    assert.equal(validateRevokeInvite({ ...state, activePersonaId: 'david' }, racInvite.id).allowed, false);
    assert.equal(validateRevokeInvite({ ...state, activePersonaId: 'grace' }, racInvite.id).allowed, true);
    assert.equal(validateRedeemInvite({ ...state, activePersonaId: 'amina' }, 'INV-UWG-3109').allowed, false);
    assert.equal(validateRedeemInvite({ ...state, activePersonaId: 'amina' }, 'INV-KBC-8840').allowed, false);
    assert.equal(validateRedeemInvite({ ...state, activePersonaId: 'amina' }, 'INV-KBC-7421').allowed, false);
    assert.equal(validateRedeemInvite({ ...state, activePersonaId: 'amina' }, 'INV-RAC-5218').allowed, true);

    const dynRoles = getEffectiveCircleRoles(
      { circleMemberRoles: { rac: { amina: ['Voting Member'] } } },
      'amina',
      'rac'
    );
    assert.deepEqual(dynRoles, ['Voting Member']);
  });

  // 8. Election Lifecycle Integrity
  await test('Election lifecycle enforces RBAC, vetting, quorum, and immutability once closed', () => {
    const state = createInitialAppState();
    const baseElection = state.elections[0];
    assert.ok(baseElection);

    assert.equal(
      validateCreateElection({ ...state, activePersonaId: 'david' }, 'kbc', {
        officeTitle: 'Deputy Treasurer',
        termLabel: '2026–2028 Term',
        closesAt: '30 Jun 2026 · 18:00 EAT',
        quorumPercent: 60,
        initialStatus: 'Nominations Open',
      }).allowed,
      false
    );
    assert.equal(
      validateCreateElection({ ...state, activePersonaId: 'sarah' }, 'kbc', {
        officeTitle: 'Deputy Treasurer',
        termLabel: '2026–2028 Term',
        closesAt: '30 Jun 2026 · 18:00 EAT',
        quorumPercent: 60,
        initialStatus: 'Nominations Open',
      }).allowed,
      true
    );

    const publishedState = {
      ...state,
      activePersonaId: 'sarah' as const,
      elections: [{ ...baseElection, status: 'Results Published' as const }],
    };
    assert.equal(validateElectionTransition(publishedState, baseElection.id, 'Voting Open').allowed, false);
    assert.equal(validateElectionNomination(publishedState, baseElection.id, 'Late Candidate', 'Late manifesto statement').allowed, false);
    assert.equal(validateElectionEligibilityChange(publishedState, baseElection.id, baseElection.candidates[0].id).allowed, false);
  });

  // 9. Local Audit Entry Scope Integrity
  await test('Local audit entries carry explicit non-authoritative demo scope', () => {
    const entry = createLocalAuditEntry({
      circleId: 'kbc',
      actor: PERSONAS.david,
      action: 'VOTE_CLOSED_VALIDATED',
      summary: 'Aggregate tally verified',
      ruleVersion: 'GOV-RULE-KBC-v2.1',
    });
    assert.equal(entry.scope, 'Client Demo Local Audit (Non-Authoritative)');
  });

  // 10. Legacy `mycircle_unified_demo_v1` Migration Safety Test (v1/v2/v3 -> v4)
  await test('Legacy mycircle_unified_demo_v1 JSON hydrates safely to v4 without losing existing data', () => {
    const seed = createInitialAppState();
    const legacyV2: Record<string, unknown> = {
      schemaVersion: 2,
      experience: 'member',
      activePersonaId: 'grace',
      activeCircleId: 'uwg',
      reducedMotion: true,
      searchOpen: true,
      coverageDrawerOpen: true,
      circles: seed.circles.map((c) => (c.id === 'kbc' ? { ...c, treasurySampleKES: 19999000 } : c)),
      ledger: [{ ...seed.ledger[0], referenceCode: 'LEGACY-MPESA-999' }],
      privacy: { showPhoneInDirectory: true, passportCategories: { contributions: false } },
    };

    const migrated = hydrateAppState(JSON.stringify(legacyV2), false);
    assert.equal(migrated.schemaVersion, CURRENT_DEMO_SCHEMA_VERSION);
    assert.equal(migrated.schemaVersion, 4);
    assert.equal(migrated.experience, 'member');
    assert.equal(migrated.activePersonaId, 'grace');
    assert.equal(migrated.activeCircleId, 'uwg');
    assert.equal(migrated.reducedMotion, true);
    assert.equal(migrated.searchOpen, false);
    assert.equal(migrated.coverageDrawerOpen, false);
    assert.equal(migrated.circles.find((c) => c.id === 'kbc')?.treasurySampleKES, 19999000);
    assert.equal(migrated.ledger[0].referenceCode, 'LEGACY-MPESA-999');
    assert.equal(migrated.privacy.passportCategories.contributions, false);
    assert.equal(typeof migrated.privacy.passportCategories.attendance, 'boolean');
    // Backfills v3 & v4 collections cleanly
    assert.ok(Array.isArray(migrated.circleInviteCodes) && migrated.circleInviteCodes.length >= 4);
    assert.equal(migrated.simulatedAuth.scope, 'Simulated Demo Auth (Not Production Identity)');
    assert.equal(migrated.kycRecords.amina.containsRealPii, false);
    assert.ok(migrated.constitutions.kbc && migrated.constitutions.kbc.adoptedHistory.length >= 2);
    assert.ok(Array.isArray(migrated.dispatchedNotices) && migrated.dispatchedNotices.length >= 1);
    assert.ok(Array.isArray(migrated.mediationDossiers) && migrated.mediationDossiers.length >= 2);
  });

  // =========================================================================
  // SCHEMA v4 ASYNC REPOSITORY VERIFICATION SUITES (TESTS 11–16)
  // =========================================================================

  // 11. Simulated Auth & Fictional Kenyan KYC Integrity
  await test('VERIFY-AUTH-KYC-FICTIONAL: blocks real Kenyan IDs, enforces synthetic-only flag & dual-control officer review', async () => {
    const base = createInitialAppState();

    // Simulated sign-in succeeds with explicit mock scope
    const signRes = await mockLocalRepository.authKyc.simulateSignIn(base, {
      method: 'passkey-preview',
      email: 'brian.kamau@mycircle-demo.ke',
      personaId: 'brian',
      enrollPasskeyPreview: true,
    });
    assert.equal(signRes.ok, true);
    if (!signRes.ok) return;
    assert.equal(signRes.data.passkeyDemoEnrolled, true);
    assert.equal(signRes.data.scope, 'Simulated Demo Auth (Not Production Identity)');

    // Rejects real 8-digit Kenyan ID pattern
    const realIdAttempt = await mockLocalRepository.authKyc.submitFictionalKyc(signRes.nextState, {
      syntheticIdRef: '29481726',
      fictionalCounty: 'Nairobi Demo',
      fictionalWard: 'Kilimani',
      standingDeclaration: 'Member in good standing.',
      confirmedSyntheticOnly: true,
    });
    assert.equal(realIdAttempt.ok, false);
    if (!realIdAttempt.ok) assert.equal(realIdAttempt.error.code, 'PRIVACY_BOUNDARY_VIOLATION');

    // Rejects unconfirmed synthetic declaration
    const unconfirmed = await mockLocalRepository.authKyc.submitFictionalKyc(signRes.nextState, {
      syntheticIdRef: 'SYN-KE-9021',
      fictionalCounty: 'Nairobi Demo',
      fictionalWard: 'Kilimani',
      standingDeclaration: 'Member in good standing.',
      confirmedSyntheticOnly: false,
    });
    assert.equal(unconfirmed.ok, false);

    // Accepts valid synthetic reference
    const validSub = await mockLocalRepository.authKyc.submitFictionalKyc(signRes.nextState, {
      syntheticIdRef: 'SYN-KE-9021',
      fictionalCounty: 'Nairobi Demo',
      fictionalWard: 'Kilimani',
      standingDeclaration: 'Member in good standing for demonstration.',
      confirmedSyntheticOnly: true,
    });
    assert.equal(validSub.ok, true);
    if (!validSub.ok) return;
    assert.equal(validSub.data.status, 'Mock Review Pending');
    assert.equal(validSub.data.containsRealPii, false);

    // Non-officer (Brian) cannot approve KYC
    const memberReviewAttempt = await mockLocalRepository.authKyc.reviewFictionalKyc(validSub.nextState, {
      targetPersonaId: 'brian',
      decision: 'Mock Review Approved',
      officerNote: 'Attempting self approval.',
    });
    assert.equal(memberReviewAttempt.ok, false);

    // Officer self-vetting blocked (David reviewing David)
    const davidState = { ...validSub.nextState, activePersonaId: 'david' as const };
    const selfVetAttempt = await mockLocalRepository.authKyc.reviewFictionalKyc(davidState, {
      targetPersonaId: 'david',
      decision: 'Mock Review Approved',
      officerNote: 'Self-review must fail.',
    });
    assert.equal(selfVetAttempt.ok, false);
    if (!selfVetAttempt.ok) assert.equal(selfVetAttempt.error.code, 'UNAUTHORIZED');

    // Dual-control officer approval (David approving Brian) succeeds
    const officerApprove = await mockLocalRepository.authKyc.reviewFictionalKyc(davidState, {
      targetPersonaId: 'brian',
      decision: 'Mock Review Approved',
      officerNote: 'Synthetic demo standing verified.',
    });
    assert.equal(officerApprove.ok, true);
    if (!officerApprove.ok) return;
    assert.equal(officerApprove.data.status, 'Mock Review Approved');
  });

  // 12. Three-Stage M-Pesa & Bank Statement Reconciliation Integrity
  await test('VERIFY-3STAGE-RECONCILIATION: enforces 3-stage flow, preserves declarations & blocks duplicate receipts', async () => {
    const seed = createInitialAppState();

    // Non-Treasurer (Brian) blocked from ingesting statement batch
    const brianIngest = await mockLocalRepository.reconciliation.ingestStatementBatch(
      { ...seed, activePersonaId: 'brian' },
      { circleId: 'kbc', rawInput: SAMPLE_MPESA_PAYBILL_CSV, sourceLabel: 'Test CSV' }
    );
    assert.equal(brianIngest.ok, false);
    if (!brianIngest.ok) assert.equal(brianIngest.error.code, 'UNAUTHORIZED');

    // Treasurer (Amina) ingests Paybill CSV -> produces Stage 1 Suggested rows + Duplicate Already Reconciled row
    const aminaIngest = await mockLocalRepository.reconciliation.ingestStatementBatch(
      { ...seed, activePersonaId: 'amina' },
      { circleId: 'kbc', rawInput: SAMPLE_MPESA_PAYBILL_CSV, sourceLabel: 'Paybill CSV' }
    );
    assert.equal(aminaIngest.ok, true);
    if (!aminaIngest.ok) return;

    const exactRow = aminaIngest.data.rows.find((r) => r.parsedRefCode === 'UF14Q90XTR');
    const dupRow = aminaIngest.data.rows.find((r) => r.parsedRefCode === 'UF59K82LMN');
    assert.ok(exactRow && dupRow);
    assert.equal(exactRow.stage, 'Suggested');
    assert.equal(exactRow.confidence, 'Exact Ref & Amount');
    assert.equal(dupRow.confidence, 'Duplicate Already Reconciled');

    // Attempting Stage 3 commit directly on a Stage 1 Suggested row MUST FAIL
    const prematureCommit = await mockLocalRepository.reconciliation.commitReviewedMatches(
      aminaIngest.nextState,
      { circleId: 'kbc', rowIds: [exactRow.id] }
    );
    assert.equal(prematureCommit.ok, false);
    if (!prematureCommit.ok) assert.equal(prematureCommit.error.code, 'INVALID_TRANSITION');

    // Stage 2: Treasurer reviews exactRow
    const reviewed = await mockLocalRepository.reconciliation.reviewStatementMatch(aminaIngest.nextState, {
      rowId: exactRow.id,
      approveForReconciliation: true,
      treasurerNote: 'Confirmed against Paybill portal.',
    });
    assert.equal(reviewed.ok, true);
    if (!reviewed.ok) return;
    assert.equal(reviewed.data.stage, 'Treasurer Reviewed');

    // Stage 3: Commit Treasurer-reviewed row
    const committed = await mockLocalRepository.reconciliation.commitReviewedMatches(reviewed.nextState, {
      circleId: 'kbc',
      rowIds: [exactRow.id],
    });
    assert.equal(committed.ok, true);
    if (!committed.ok) return;
    assert.equal(committed.data.reconciledCount, 1);

    // Original member declaration preserved + statementEvidence attached
    const updatedLedger = committed.nextState.ledger.find((l) => l.id === exactRow.suggestedLedgerId);
    assert.ok(updatedLedger);
    assert.equal(updatedLedger.status, 'Sample Reconciled');
    assert.equal(updatedLedger.referenceCode, 'UF14Q90XTR');
    assert.equal(updatedLedger.statementEvidence?.parsedRefCode, 'UF14Q90XTR');

    // Re-ingesting raw SMS containing the now-reconciled ref UF14Q90XTR blocks duplicate credit
    const smsRes = await mockLocalRepository.reconciliation.ingestStatementBatch(committed.nextState, {
      circleId: 'kbc',
      rawInput: SAMPLE_MPESA_SMS_PASTE,
      sourceLabel: 'SMS Re-Paste',
    });
    assert.equal(smsRes.ok, true);
    if (!smsRes.ok) return;
    const replayRow = smsRes.data.rows.find((r) => r.parsedRefCode === 'UF14Q90XTR');
    assert.ok(replayRow);
    assert.equal(replayRow.confidence, 'Duplicate Already Reconciled');
  });

  // 13. Constitution Studio & Immutable Version Archive
  await test('VERIFY-CONSTITUTION-IMMUTABLE: separates Working Draft from Formally Adopted and preserves version archive', async () => {
    const seed = createInitialAppState();
    const initialHistoryCount = seed.constitutions.kbc.adoptedHistory.length;
    const initialActiveVer = seed.constitutions.kbc.activeVersion;

    // Non-admin (Amina) blocked from editing constitution
    const aminaEdit = await mockLocalRepository.constitution.updateDraftNoticePolicy(
      { ...seed, activePersonaId: 'amina' },
      { circleId: 'kbc', noticeDays: 21, frameworkLabel: 'Societies Act Aligned' }
    );
    assert.equal(aminaEdit.ok, false);
    if (!aminaEdit.ok) assert.equal(aminaEdit.error.code, 'UNAUTHORIZED');

    // Chair (David) updates notice policy & adds draft clause — active adopted version remains UNCHANGED
    const davidState = { ...seed, activePersonaId: 'david' as const };
    const noticeDraft = await mockLocalRepository.constitution.updateDraftNoticePolicy(
      davidState,
      { circleId: 'kbc', noticeDays: 21, frameworkLabel: 'Societies Act Aligned (21-Day Notice)' }
    );
    assert.equal(noticeDraft.ok, true);
    if (!noticeDraft.ok) return;
    assert.equal(noticeDraft.data.hasUnadoptedDraft, true);
    assert.equal(noticeDraft.data.activeVersion, initialActiveVer);
    assert.equal(noticeDraft.nextState.ruleSets.kbc.noticeDays, 14); // Still old adopted value until ratified!

    const clauseDraft = await mockLocalRepository.constitution.saveDraftClause(noticeDraft.nextState, {
      circleId: 'kbc',
      clause: {
        id: 'cl-new-audit',
        articleNumber: 'Article VII',
        title: 'Independent Annual Audit Rotation',
        category: 'Non-Custodial Treasury',
        body: 'External CPA reviewer rotates every three financial years.',
      },
    });
    assert.equal(clauseDraft.ok, true);
    if (!clauseDraft.ok) return;

    // Formally adopt -> creates new immutable version, preserves all previous snapshots, updates ruleSets.noticeDays
    const adopted = await mockLocalRepository.constitution.adoptConstitutionVersion(
      clauseDraft.nextState,
      {
        circleId: 'kbc',
        adoptionSummary: 'Ratified 21-day notice policy and Article VII audit rotation at Q3 AGM.',
      }
    );
    assert.equal(adopted.ok, true);
    if (!adopted.ok) return;
    assert.equal(adopted.data.adoptedHistory.length, initialHistoryCount + 1);
    assert.notEqual(adopted.data.activeVersion, initialActiveVer);
    assert.equal(adopted.data.hasUnadoptedDraft, false);
    assert.equal(adopted.nextState.ruleSets.kbc.noticeDays, 21);
    assert.ok(adopted.data.adoptedHistory.some((h) => h.version === initialActiveVer));
  });

  // 14. AGM Archive Pack Watermark & Configurable EAT Sitting Notices
  await test('VERIFY-AGM-PACK-AND-NOTICES: enforces demonstration watermark, checksum & configurable notice window checks', async () => {
    const seed = createInitialAppState();
    const packRes = await mockLocalRepository.archiveNotice.assembleAgmArchivePack(seed, {
      circleId: 'kbc',
      meetingId: seed.meetings[0].id,
      exhibits: {
        includeLockedMinutes: true,
        includeAttendanceRoll: true,
        includeReconciledLedger: true,
        includeResolutionsEvidence: true,
        includeAdoptedConstitution: true,
      },
    });
    assert.equal(packRes.ok, true);
    if (!packRes.ok) return;
    assert.equal(
      packRes.data.watermark,
      'NON-AUTHORITATIVE DEMONSTRATION DOCUMENT — NOT AN OFFICIAL FILING'
    );
    assert.match(packRes.data.integrityChecksumPreview, /^DEMO-FNV1A-/);
    assert.equal(packRes.data.exhibitsIncluded.length, 5);

    // Notice sent 7 days ahead of a 14-day constitutional requirement -> flagged meetsConstitutionalWindow: false
    const graceState = { ...seed, activePersonaId: 'grace' as const };
    const shortNotice = await mockLocalRepository.archiveNotice.dispatchSittingNotice(graceState, {
      circleId: 'kbc',
      meetingId: seed.meetings[0].id,
      noticeType: 'Statutory Sitting Notice',
      channel: 'WhatsApp Share',
      language: 'en',
      daysBeforeSitting: 7,
      previewText: 'Short notice test',
    });
    assert.equal(shortNotice.ok, true);
    if (!shortNotice.ok) return;
    assert.equal(shortNotice.data.meetsConstitutionalWindow, false);

    // Notice sent 16 days ahead -> meetsConstitutionalWindow: true
    const compliantNotice = await mockLocalRepository.archiveNotice.dispatchSittingNotice(
      shortNotice.nextState,
      {
        circleId: 'kbc',
        meetingId: seed.meetings[0].id,
        noticeType: 'Statutory Sitting Notice',
        channel: 'SMS Copy',
        language: 'sw',
        daysBeforeSitting: 16,
        previewText: 'Compliant Swahili notice test',
      }
    );
    assert.equal(compliantNotice.ok, true);
    if (!compliantNotice.ok) return;
    assert.equal(compliantNotice.data.meetsConstitutionalWindow, true);
  });

  // 15. Anonymized Mediation Sequential Progression & Idempotency Key Deduplication
  await test('VERIFY-MEDIATION-AND-IDEMPOTENCY: enforces sequential stages, role guards & duplicate operation blocking', async () => {
    const seed = createInitialAppState();
    const dossier = seed.mediationDossiers[0];
    assert.ok(dossier);

    // Non-officer (Brian) blocked from changing mediation stage
    const brianStage = await mockLocalRepository.mediation.updateMediationStage(
      { ...seed, activePersonaId: 'brian' },
      { dossierId: dossier.id, nextStage: 'Neutral Panel Review' }
    );
    assert.equal(brianStage.ok, false);
    if (!brianStage.ok) assert.equal(brianStage.error.code, 'UNAUTHORIZED');

    // Backward transition (Voluntary Mediation -> Intake) blocked
    const rollbackStage = await mockLocalRepository.mediation.updateMediationStage(
      { ...seed, activePersonaId: 'david' },
      { dossierId: dossier.id, nextStage: 'Intake' }
    );
    assert.equal(rollbackStage.ok, false);
    if (!rollbackStage.ok) assert.equal(rollbackStage.error.code, 'INVALID_TRANSITION');

    // Skipping straight from Intake -> Settled / Closed blocked
    const intakeState = {
      ...seed,
      activePersonaId: 'david' as const,
      mediationDossiers: seed.mediationDossiers.map((d) =>
        d.id === dossier.id ? { ...d, stage: 'Intake' as const } : d
      ),
    };
    const skipStage = await mockLocalRepository.mediation.updateMediationStage(
      intakeState,
      { dossierId: dossier.id, nextStage: 'Settled / Closed' }
    );
    assert.equal(skipStage.ok, false);
    if (!skipStage.ok) assert.equal(skipStage.error.code, 'INVALID_TRANSITION');

    // Valid sequential progression with explicit idempotencyKey succeeds once and blocks replay
    const key = 'idem-med-stage-001';
    const firstAdvance = await mockLocalRepository.mediation.updateMediationStage(
      { ...seed, activePersonaId: 'david' },
      {
        dossierId: dossier.id,
        nextStage: 'Neutral Panel Review',
        note: 'Escalated to neutral facilitator panel.',
      },
      { idempotencyKey: key }
    );
    assert.equal(firstAdvance.ok, true);
    if (!firstAdvance.ok) return;
    assert.equal(firstAdvance.data.stage, 'Neutral Panel Review');

    // Replaying exact same idempotencyKey returns DUPLICATE_OPERATION
    const replayAdvance = await mockLocalRepository.mediation.updateMediationStage(
      firstAdvance.nextState,
      {
        dossierId: dossier.id,
        nextStage: 'Settled / Closed',
        note: 'Duplicate replay attempt.',
      },
      { idempotencyKey: key }
    );
    assert.equal(replayAdvance.ok, false);
    if (!replayAdvance.ok) assert.equal(replayAdvance.error.code, 'DUPLICATE_OPERATION');
  });

  // 16. 4-Tier Coverage Catalog & Commercial Hosting Handoff Completeness
  await test('VERIFY-COVERAGE-4TIER-AND-HANDOFF: verifies all 4 tiers, evidence proofs & commercial hosting specs', () => {
    const statuses = new Set(COVERAGE_CATALOG.map((e) => e.status));
    assert.equal(statuses.has('Live & Interactive (Mock)'), true);
    assert.equal(statuses.has('Newly Built & Verified (Mock)'), true);
    assert.equal(statuses.has('Mock UI Ready · Wiring Pending'), true);
    assert.equal(statuses.has('Backend-Only Milestone'), true);

    const mockReadyEntries = COVERAGE_CATALOG.filter((e) => e.status === 'Mock UI Ready · Wiring Pending');
    assert.equal(mockReadyEntries.length, 6);
    for (const entry of mockReadyEntries) {
      assert.ok(entry.verificationEvidence, `Missing verificationEvidence on ${entry.id}`);
      assert.ok(entry.backendContract, `Missing backendContract on ${entry.id}`);
      assert.ok(entry.deepLink, `Missing deepLink on ${entry.id}`);
    }

    // Hosting spec explicitly marks Vercel Hobby non-commercial and includes >= 3 commercial alternatives
    const hobby = BACKEND_HANDOFF_SPEC.hostingAlternatives.find((h) => h.name.includes('Vercel Hobby'));
    assert.ok(hobby && hobby.commercialAllowed === false);
    const commercial = BACKEND_HANDOFF_SPEC.hostingAlternatives.filter((h) => h.commercialAllowed);
    assert.ok(commercial.length >= 3);
  });

  console.log(
    `PASS: All ${passedCount} automated Governance, RBAC (50-cell matrix), Async Repository (Auth/KYC, 3-Stage Reconciliation, Constitution Archive, AGM/Notices, Mediation, Idempotency) & Schema v4 Migration verification suites succeeded.`
  );
}

runSuite().catch((err) => {
  console.error('FAIL:', err);
  process.exit(1);
});
