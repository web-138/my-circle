import * as crypto from 'crypto';
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { assertBalancedLedgerEntries, MgrLedgerService } from './mgr-ledger.service';
import {
  assertDualControlApproval,
  buildRotationSchedule,
  calculateCyclePayoutEligibility,
  computeObligationAllocation,
  MerryGoRoundService,
} from './merry-go-round.service';

describe('MYCIRCLE-MGR-PRD-001 Financial Invariants', () => {
  describe('Double-Entry Ledger (§14)', () => {
    it('accepts balanced integer minor-unit entries (KES 1,000 = 100,000)', () => {
      const res = assertBalancedLedgerEntries([
        { accountId: 'acc-provider', debitMinor: 100000, creditMinor: 0 },
        { accountId: 'acc-mgr-pool', debitMinor: 0, creditMinor: 100000 },
      ]);
      expect(res.totalDebitMinor).toBe(100000);
      expect(res.totalCreditMinor).toBe(100000);
    });

    it('rejects unbalanced debit/credit entries', () => {
      expect(() =>
        assertBalancedLedgerEntries([
          { accountId: 'acc-provider', debitMinor: 100000, creditMinor: 0 },
          { accountId: 'acc-mgr-pool', debitMinor: 0, creditMinor: 90000 },
        ]),
      ).toThrow(BadRequestException);
    });

    it('rejects floating-point monetary amounts', () => {
      expect(() =>
        assertBalancedLedgerEntries([
          { accountId: 'acc-provider', debitMinor: 1000.5, creditMinor: 0 },
          { accountId: 'acc-mgr-pool', debitMinor: 0, creditMinor: 1000.5 },
        ]),
      ).toThrow(BadRequestException);
    });
  });

  describe('Payout Eligibility — Actual Funds Collected MGR-FIN-001 (§10)', () => {
    const TARGET = 1_000_000; // KES 10,000 in minor units

    it('marks KES 10,000 confirmed funds eligible with KES 10,000 gross payout basis', () => {
      const res = calculateCyclePayoutEligibility(TARGET, 90, 1_000_000);
      expect(res.eligible).toBe(true);
      expect(res.grossPayoutBasisMinor).toBe(1_000_000);
      expect(res.shortfallMinor).toBe(0);
    });

    it('marks KES 9,500 confirmed funds eligible with actual KES 9,500 gross payout basis (never KES 10,000)', () => {
      const res = calculateCyclePayoutEligibility(TARGET, 90, 950_000);
      expect(res.eligible).toBe(true);
      expect(res.grossPayoutBasisMinor).toBe(950_000);
      expect(res.shortfallMinor).toBe(50_000);
    });

    it('marks exact 90% threshold (KES 9,000 = 900,000 minor) eligible', () => {
      const res = calculateCyclePayoutEligibility(TARGET, 90, 900_000);
      expect(res.eligible).toBe(true);
      expect(res.thresholdAmountMinor).toBe(900_000);
      expect(res.grossPayoutBasisMinor).toBe(900_000);
    });

    it('marks KES 8,999 (899,900 minor) NOT eligible with 0 gross payout', () => {
      const res = calculateCyclePayoutEligibility(TARGET, 90, 899_900);
      expect(res.eligible).toBe(false);
      expect(res.grossPayoutBasisMinor).toBe(0);
    });

    it('marks KES 8,500 (850,000 minor) NOT eligible', () => {
      const res = calculateCyclePayoutEligibility(TARGET, 90, 850_000);
      expect(res.eligible).toBe(false);
      expect(res.grossPayoutBasisMinor).toBe(0);
    });
  });

  describe('Rotation Schedule & Obligation Generation (§4 & §8)', () => {
    it('generates 10 cycles and 100 total obligations for 10 members, keeping early recipient obligated for cycles 2..10', () => {
      const members = Array.from({ length: 10 }, (_, i) => `member-${i + 1}`);
      const schedule = buildRotationSchedule(members, 100_000, 90);

      expect(schedule).toHaveLength(10);
      const totalObligations = schedule.reduce((sum, c) => sum + c.obligations.length, 0);
      expect(totalObligations).toBe(100);

      // Cycle 1 recipient (member-1) still has obligations in cycles 2 through 10
      const member1Obligations = schedule.filter((c) =>
        c.obligations.some((o) => o.memberId === 'member-1'),
      );
      expect(member1Obligations).toHaveLength(10);
    });

    it('rejects duplicate member positions in a rotation', () => {
      expect(() =>
        buildRotationSchedule(['m1', 'm2', 'm1'], 100_000, 90),
      ).toThrow(BadRequestException);
    });
  });

  describe('Partial Contributions & Obligation Allocation (§9.3)', () => {
    it('records KES 600 partial payment leaving KES 400 outstanding', () => {
      const res = computeObligationAllocation(100_000, 0, 60_000);
      expect(res.allocatedNowMinor).toBe(60_000);
      expect(res.outstandingMinor).toBe(40_000);
      expect(res.status).toBe('partially_paid');
    });

    it('settles obligation when remaining KES 400 arrives and rejects overpayment on settled obligation', () => {
      const settled = computeObligationAllocation(100_000, 60_000, 40_000);
      expect(settled.outstandingMinor).toBe(0);
      expect(settled.status).toBe('paid');

      expect(() => computeObligationAllocation(100_000, 100_000, 10_000)).toThrow(
        ConflictException,
      );
    });
  });

  describe('Dual-Control Payout Approval (§5 & §10.6)', () => {
    it('rejects self-approval by payout initiator', () => {
      expect(() => assertDualControlApproval('user-treasurer', 'user-treasurer')).toThrow(
        ForbiddenException,
      );
    });

    it('permits independent approver', () => {
      expect(() => assertDualControlApproval('user-treasurer', 'user-chairperson')).not.toThrow();
    });
  });

  describe('Service Security, Authorization, Ledger & Atomicity', () => {
    const makeService = (txMock: any) => {
      const prismaMock: any = {
        $transaction: jest.fn(async (cb: any) => cb(txMock)),
        mgrCycle: txMock.mgrCycle,
        mgrMember: txMock.mgrMember,
      };
      const ledgerMock = new MgrLedgerService(prismaMock);
      const auditMock: any = { log: jest.fn() };
      return new MerryGoRoundService(prismaMock, ledgerMock, auditMock);
    };

    it('rejects M-Pesa callback with missing or invalid HMAC signature', () => {
      const service = makeService({});
      const payload = { providerReference: 'MP1', obligationId: 'ob1', payerUserId: 'u1', amountMinor: 1000, resultCode: 0 };
      expect(() => service.verifyMpesaCallbackSignature(undefined, payload)).toThrow(UnauthorizedException);
      expect(() => service.verifyMpesaCallbackSignature('bad-sig', payload)).toThrow(UnauthorizedException);

      const validSig = crypto
        .createHmac('sha256', 'dev-mpesa-secret')
        .update(JSON.stringify(payload))
        .digest('hex');
      expect(() => service.verifyMpesaCallbackSignature(validSig, payload)).not.toThrow();
    });

    it('deduplicates repeated M-Pesa callbacks without double-crediting', async () => {
      const txMock = {
        paymentTransaction: {
          findUnique: jest.fn().mockResolvedValue({ id: 'pt-1', providerReference: 'MP-DUP' }),
          create: jest.fn(),
        },
      };
      const service = makeService(txMock);
      const res = await service.processMpesaCallback({
        providerReference: 'MP-DUP',
        internalReference: 'int-1',
        obligationId: 'ob-1',
        payerUserId: 'u-1',
        amountMinor: 100000,
        resultCode: 0,
      });
      expect(res.deduplicated).toBe(true);
      expect(txMock.paymentTransaction.create).not.toHaveBeenCalled();
    });

    it('propagates NotFoundException inside $transaction when obligation is missing (rollback)', async () => {
      const txMock = {
        paymentTransaction: {
          findUnique: jest.fn().mockResolvedValue(null),
          create: jest.fn().mockResolvedValue({ id: 'pt-2' }),
        },
        mgrObligation: {
          findUnique: jest.fn().mockResolvedValue(null),
        },
      };
      const service = makeService(txMock);
      await expect(
        service.processMpesaCallback({
          providerReference: 'MP-MISSING-OB',
          internalReference: 'int-2',
          obligationId: 'ob-missing',
          payerUserId: 'u-1',
          amountMinor: 100000,
          resultCode: 0,
        }),
      ).rejects.toThrow(NotFoundException);
    });

    it('rejects payout request from non-member or non-officer', async () => {
      const txMock = {
        mgrPayout: { findUnique: jest.fn().mockResolvedValue(null) },
        mgrCycle: {
          findUnique: jest.fn().mockResolvedValue({
            id: 'c1',
            payouts: [],
            rotation: { groupId: 'g1' },
          }),
        },
        mgrMember: { findFirst: jest.fn().mockResolvedValue(null) },
      };
      const service = makeService(txMock);
      await expect(service.requestPayout('c1', 'outsider-user', 'idem-1')).rejects.toThrow(
        ForbiddenException,
      );
    });

    it('rejects payout approval from non-officer', async () => {
      const txMock = {
        mgrPayout: {
          findUnique: jest.fn().mockResolvedValue({
            id: 'p1',
            status: 'awaiting_approval',
            initiatedBy: 'treasurer-1',
            cycle: { rotation: { groupId: 'g1' } },
          }),
        },
        mgrMember: {
          findFirst: jest.fn().mockResolvedValue({ id: 'm2', role: 'member', membershipStatus: 'active' }),
        },
      };
      const service = makeService(txMock);
      await expect(service.approvePayout('p1', 'member-2')).rejects.toThrow(ForbiddenException);
    });

    it('deduplicates repeated contribution initiation by idempotencyKey without creating a second intent', async () => {
      const existingIntent = { id: 'intent-1', idempotencyKey: 'idem-contrib-1', status: 'pending' };
      const svc = makeService({
        paymentIntent: {
          findUnique: jest.fn().mockResolvedValue(existingIntent),
          create: jest.fn(),
        },
      });

      const res = await svc.initiateContribution('cycle-1', 'user-1', {
        amountMinor: 100000,
        idempotencyKey: 'idem-contrib-1',
      });
      expect(res.deduplicated).toBe(true);
      expect(res.intent.id).toBe('intent-1');
    });

    it('rejects contribution initiation exceeding outstanding obligation', async () => {
      const svc = makeService({
        paymentIntent: { findUnique: jest.fn().mockResolvedValue(null) },
        mgrCycle: {
          findUnique: jest.fn().mockResolvedValue({
            id: 'cycle-1',
            status: 'active',
            rotation: { groupId: 'grp-1' },
          }),
        },
        mgrMember: {
          findFirst: jest.fn().mockResolvedValue({ id: 'mem-1', role: 'member', membershipStatus: 'active' }),
        },
        mgrObligation: {
          findFirst: jest.fn().mockResolvedValue({
            id: 'ob-1',
            status: 'partially_paid',
            requiredAmountMinor: 100000,
            allocations: [{ allocatedAmountMinor: 60000 }],
          }),
        },
      });

      await expect(
        svc.initiateContribution('cycle-1', 'user-1', {
          amountMinor: 50000,
          idempotencyKey: 'idem-over-1',
        }),
      ).rejects.toThrow('exceeds outstanding obligation');
    });

    it('blocks cycle advancement if no payout is approved or settled', async () => {
      const svc = makeService({
        mgrCycle: {
          findUnique: jest.fn().mockResolvedValue({
            id: 'cycle-1',
            cycleNumber: 1,
            status: 'active',
            rotationId: 'rot-1',
            rotation: { groupId: 'grp-1' },
            payouts: [{ id: 'pay-1', status: 'awaiting_approval' }],
          }),
        },
        mgrMember: {
          findFirst: jest.fn().mockResolvedValue({ id: 'mem-officer', role: 'treasurer', membershipStatus: 'active' }),
        },
      });

      await expect(svc.advanceCycle('cycle-1', 'user-officer')).rejects.toThrow(
        'Cannot advance cycle before a cycle payout is approved or settled.',
      );
    });
  });
});
