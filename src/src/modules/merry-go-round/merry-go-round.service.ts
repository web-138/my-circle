import * as crypto from 'crypto';
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from '../../core/prisma.service';
import { AuditService } from '../../core/audit.service';
import { MgrLedgerService } from './mgr-ledger.service';
import { PaymentProviderService } from './payment-provider.service';

export interface PayoutEligibilityResult {
  targetAmountMinor: number;
  thresholdPercentage: number;
  thresholdAmountMinor: number;
  confirmedEligibleMinor: number;
  eligible: boolean;
  grossPayoutBasisMinor: number;
  shortfallMinor: number;
}

export interface GeneratedCyclePlan {
  cycleNumber: number;
  scheduledRecipientMemberId: string;
  targetAmountMinor: number;
  thresholdAmountMinor: number;
  obligations: {
    memberId: string;
    cycleNumber: number;
    requiredAmountMinor: number;
  }[];
}

/**
 * Rule MGR-FIN-001 (Actual Funds Collected):
 * Computes eligibility and gross payout basis strictly from confirmed,
 * reconciled, allocated cycle funds in integer KES minor units.
 */
export function calculateCyclePayoutEligibility(
  targetAmountMinor: number,
  thresholdPercentage: number,
  confirmedAllocatedMinor: number,
): PayoutEligibilityResult {
  if (!Number.isInteger(targetAmountMinor) || targetAmountMinor <= 0) {
    throw new BadRequestException('Target amount must be a positive integer in minor units.');
  }
  if (!Number.isInteger(confirmedAllocatedMinor) || confirmedAllocatedMinor < 0) {
    throw new BadRequestException('Confirmed funds must be a non-negative integer in minor units.');
  }
  const thresholdAmountMinor = Math.ceil((targetAmountMinor * thresholdPercentage) / 100);
  const eligible = confirmedAllocatedMinor >= thresholdAmountMinor;
  const grossPayoutBasisMinor = eligible ? confirmedAllocatedMinor : 0;
  const shortfallMinor = Math.max(0, targetAmountMinor - confirmedAllocatedMinor);

  return {
    targetAmountMinor,
    thresholdPercentage,
    thresholdAmountMinor,
    confirmedEligibleMinor: confirmedAllocatedMinor,
    eligible,
    grossPayoutBasisMinor,
    shortfallMinor,
  };
}

/**
 * Generates an N-cycle rotation schedule with N x N member-cycle obligations.
 * Prevents duplicate positions and preserves future obligations for early recipients.
 */
export function buildRotationSchedule(
  orderedMemberIds: string[],
  contributionAmountMinor: number,
  thresholdPercentage: number,
): GeneratedCyclePlan[] {
  if (orderedMemberIds.length < 2) {
    throw new BadRequestException('A Merry-Go-Round rotation requires at least 2 members.');
  }
  const uniqueMembers = new Set(orderedMemberIds);
  if (uniqueMembers.size !== orderedMemberIds.length) {
    throw new BadRequestException('Duplicate member positions are not allowed in a rotation.');
  }

  const targetAmountMinor = orderedMemberIds.length * contributionAmountMinor;
  const thresholdAmountMinor = Math.ceil((targetAmountMinor * thresholdPercentage) / 100);

  return orderedMemberIds.map((recipientMemberId, idx) => {
    const cycleNumber = idx + 1;
    return {
      cycleNumber,
      scheduledRecipientMemberId: recipientMemberId,
      targetAmountMinor,
      thresholdAmountMinor,
      obligations: orderedMemberIds.map((memberId) => ({
        memberId,
        cycleNumber,
        requiredAmountMinor: contributionAmountMinor,
      })),
    };
  });
}

/**
 * Computes partial/full obligation allocation without allowing over-allocation.
 */
export function computeObligationAllocation(
  requiredAmountMinor: number,
  alreadyAllocatedMinor: number,
  incomingPaymentMinor: number,
): {
  allocatedNowMinor: number;
  newTotalAllocatedMinor: number;
  outstandingMinor: number;
  status: 'unpaid' | 'partially_paid' | 'paid';
} {
  if (!Number.isInteger(incomingPaymentMinor) || incomingPaymentMinor <= 0) {
    throw new BadRequestException('Incoming payment must be a positive integer in minor units.');
  }
  const remaining = Math.max(0, requiredAmountMinor - alreadyAllocatedMinor);
  if (remaining === 0) {
    throw new ConflictException('Obligation is already fully settled.');
  }
  const allocatedNowMinor = Math.min(remaining, incomingPaymentMinor);
  const newTotalAllocatedMinor = alreadyAllocatedMinor + allocatedNowMinor;
  const outstandingMinor = Math.max(0, requiredAmountMinor - newTotalAllocatedMinor);
  const status =
    outstandingMinor === 0
      ? 'paid'
      : newTotalAllocatedMinor > 0
        ? 'partially_paid'
        : 'unpaid';

  return { allocatedNowMinor, newTotalAllocatedMinor, outstandingMinor, status };
}

/**
 * Dual-control approval invariant: initiator cannot approve their own payout request.
 */
export function assertDualControlApproval(initiatedBy: string, approverUserId: string): void {
  if (!initiatedBy || !approverUserId || initiatedBy === approverUserId) {
    throw new ForbiddenException(
      'Dual-control violation: payout initiator cannot approve their own payout request.',
    );
  }
}

@Injectable()
export class MerryGoRoundService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly ledger: MgrLedgerService,
    private readonly audit: AuditService,
    private readonly paymentProvider: PaymentProviderService = new PaymentProviderService(),
  ) {}

  async createGroup(
    creatorUserId: string,
    dto: {
      name: string;
      description: string;
      memberLimit?: number;
      contributionAmountMinor?: number;
      frequency?: string;
      thresholdPercentage?: number;
    },
  ) {
    const memberLimit = dto.memberLimit ?? 10;
    const contributionAmountMinor = dto.contributionAmountMinor ?? 100000;
    const thresholdPercentage = dto.thresholdPercentage ?? 90;

    if (memberLimit < 2 || memberLimit > 100) {
      throw new BadRequestException('Member limit must be between 2 and 100.');
    }
    if (!Number.isInteger(contributionAmountMinor) || contributionAmountMinor <= 0) {
      throw new BadRequestException('Contribution amount must be a positive integer in minor units.');
    }
    if (thresholdPercentage < 50 || thresholdPercentage > 100) {
      throw new BadRequestException('Threshold percentage must be between 50% and 100%.');
    }

    const group = await this.prisma.mgrGroup.create({
      data: {
        name: dto.name,
        description: dto.description,
        creatorUserId,
        memberLimit,
        contributionAmountMinor,
        frequency: dto.frequency ?? 'monthly',
        thresholdPercentage,
        status: 'recruiting',
        members: {
          create: {
            userId: creatorUserId,
            displayName: 'Group Creator',
            role: 'creator',
            membershipStatus: 'active',
            acceptedRulesVersion: 'v1.0',
            acceptedAt: new Date(),
          },
        },
      },
      include: { members: true },
    });

    // Provision ring-fenced MGR ledger account for this group
    await this.prisma.ledgerAccount.create({
      data: {
        code: `MGR-POOL-${group.id}`,
        name: `${group.name} Merry-Go-Round Pool`,
        category: 'merry_go_round',
        mgrGroupId: group.id,
        currency: 'KES',
      },
    });

    return group;
  }

  async listGroupsForUser(userId: string) {
    return this.prisma.mgrGroup.findMany({
      where: {
        members: { some: { userId } },
      },
      include: {
        members: true,
        rotations: {
          include: {
            cycles: {
              orderBy: { cycleNumber: 'asc' },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  private async assertGroupMember(
    db: any,
    groupId: string,
    userId: string,
    requiredRoles?: string[],
  ) {
    const member = await db.mgrMember.findFirst({
      where: { groupId, userId, membershipStatus: 'active' },
    });
    if (!member) {
      throw new ForbiddenException('You are not an active member of this Merry-Go-Round group.');
    }
    if (requiredRoles && !requiredRoles.includes(member.role)) {
      throw new ForbiddenException(
        `Insufficient group role (${member.role}). Required: ${requiredRoles.join(', ')}.`,
      );
    }
    return member;
  }

  private async ensureSystemLedgerAccount(db: any, code: string, name: string) {
    const existing = await db.ledgerAccount.findUnique({ where: { code } });
    if (existing) return existing;
    return db.ledgerAccount.create({
      data: { code, name, category: 'system', currency: 'KES' },
    });
  }

  verifyMpesaCallbackSignature(signature: string | undefined, body: unknown): void {
    const secret = process.env.MPESA_CALLBACK_SECRET || (process.env.NODE_ENV === 'production' ? '' : 'dev-mpesa-secret');
    if (!secret) {
      throw new UnauthorizedException('M-Pesa callback secret is not configured.');
    }
    if (!signature || typeof signature !== 'string') {
      throw new UnauthorizedException('Missing M-Pesa callback signature.');
    }
    const expected = crypto
      .createHmac('sha256', secret)
      .update(JSON.stringify(body ?? {}))
      .digest('hex');
    const sigBuf = Buffer.from(signature, 'utf8');
    const expBuf = Buffer.from(expected, 'utf8');
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      throw new UnauthorizedException('Invalid M-Pesa callback signature.');
    }
  }

  async getCyclePayoutEligibility(cycleId: string, userId?: string): Promise<PayoutEligibilityResult> {
    const cycle = await this.prisma.mgrCycle.findUnique({
      where: { id: cycleId },
      include: {
        rotation: { include: { group: true } },
        obligations: {
          include: {
            allocations: {
              include: { paymentTransaction: true },
            },
          },
        },
      },
    });
    if (!cycle) throw new NotFoundException('Cycle not found.');
    if (userId) {
      await this.assertGroupMember(this.prisma, cycle.rotation.groupId, userId);
    }

    // Count ONLY confirmed & reconciled payments allocated to this cycle
    let confirmedAllocatedMinor = 0;
    for (const ob of cycle.obligations) {
      for (const alloc of ob.allocations) {
        if (
          alloc.paymentTransaction.status === 'confirmed' &&
          alloc.paymentTransaction.reconciliationStatus === 'reconciled'
        ) {
          confirmedAllocatedMinor += alloc.allocatedAmountMinor;
        }
      }
    }

    return calculateCyclePayoutEligibility(
      cycle.targetAmountMinor,
      cycle.rotation.group.thresholdPercentage,
      confirmedAllocatedMinor,
    );
  }

  /**
   * Idempotent M-Pesa callback processor: duplicate providerReference never double-credits.
   * Wrapped in a database transaction with double-entry ledger posting.
   */
  async processMpesaCallback(dto: {
    providerReference: string;
    internalReference: string;
    obligationId: string;
    payerUserId: string;
    amountMinor: number;
    resultCode: number;
  }) {
    if (!dto?.providerReference || !dto?.obligationId || !dto?.payerUserId) {
      throw new BadRequestException('Missing required M-Pesa callback fields.');
    }
    if (!Number.isInteger(dto.amountMinor) || dto.amountMinor <= 0) {
      throw new BadRequestException('amountMinor must be a positive integer in minor units.');
    }

    return this.prisma.$transaction(async (tx) => {
      const existingTx = await tx.paymentTransaction.findUnique({
        where: {
          provider_providerReference: {
            provider: 'mpesa',
            providerReference: dto.providerReference,
          },
        },
      });
      if (existingTx) {
        return { deduplicated: true, transaction: existingTx };
      }

      const confirmed = dto.resultCode === 0;
      const paymentTx = await tx.paymentTransaction.create({
        data: {
          provider: 'mpesa',
          providerReference: dto.providerReference,
          internalReference: dto.internalReference,
          payerUserId: dto.payerUserId,
          amountMinor: dto.amountMinor,
          status: confirmed ? 'confirmed' : 'failed',
          reconciliationStatus: confirmed ? 'reconciled' : 'pending',
          confirmedAt: confirmed ? new Date() : null,
        },
      });

      if (!confirmed) {
        return { deduplicated: false, transaction: paymentTx, allocated: false };
      }

      const obligation = await tx.mgrObligation.findUnique({
        where: { id: dto.obligationId },
        include: {
          allocations: true,
          cycle: { include: { rotation: true } },
        },
      });
      if (!obligation) {
        throw new NotFoundException('Obligation not found for allocation.');
      }

      const alreadyAllocated = obligation.allocations.reduce(
        (sum, a) => sum + a.allocatedAmountMinor,
        0,
      );
      const allocResult = computeObligationAllocation(
        obligation.requiredAmountMinor,
        alreadyAllocated,
        dto.amountMinor,
      );

      await tx.mgrContributionAllocation.create({
        data: {
          paymentTransactionId: paymentTx.id,
          obligationId: obligation.id,
          allocatedAmountMinor: allocResult.allocatedNowMinor,
        },
      });

      await tx.mgrObligation.update({
        where: { id: obligation.id },
        data: { status: allocResult.status },
      });

      const clearingAcc = await this.ensureSystemLedgerAccount(tx, 'MPESA-CLEARING', 'M-Pesa Clearing Account');
      const poolAcc = await tx.ledgerAccount.findUnique({
        where: { code: `MGR-POOL-${obligation.cycle.rotation.groupId}` },
      });
      if (!poolAcc) {
        throw new NotFoundException('MGR pool ledger account not found for group.');
      }

      await this.ledger.postTransaction(
        {
          transactionType: 'contribution_allocation',
          referenceType: 'payment_transaction',
          referenceId: paymentTx.id,
          idempotencyKey: `mgr-contrib-${dto.providerReference}`,
          entries: [
            { accountId: clearingAcc.id, debitMinor: allocResult.allocatedNowMinor, creditMinor: 0 },
            { accountId: poolAcc.id, debitMinor: 0, creditMinor: allocResult.allocatedNowMinor },
          ],
        },
        tx,
      );

      return {
        deduplicated: false,
        transaction: paymentTx,
        allocated: true,
        allocation: allocResult,
      };
    });
  }

  async requestPayout(
    cycleId: string,
    initiatedBy: string,
    idempotencyKey: string,
  ) {
    if (!idempotencyKey || typeof idempotencyKey !== 'string') {
      throw new BadRequestException('idempotencyKey is required.');
    }

    return this.prisma.$transaction(async (tx) => {
      const existingByKey = await tx.mgrPayout.findUnique({
        where: { idempotencyKey },
      });
      if (existingByKey) {
        return { deduplicated: true, payout: existingByKey };
      }

      const cycle = await tx.mgrCycle.findUnique({
        where: { id: cycleId },
        include: { payouts: true, rotation: true },
      });
      if (!cycle) throw new NotFoundException('Cycle not found.');

      await this.assertGroupMember(tx, cycle.rotation.groupId, initiatedBy, [
        'creator',
        'treasurer',
        'chairperson',
        'admin',
      ]);

      const alreadyPaidOrActive = cycle.payouts.some((p) =>
        ['awaiting_approval', 'approved', 'processing', 'completed'].includes(p.status),
      );
      if (alreadyPaidOrActive) {
        throw new ConflictException('A payout request is already active or completed for this cycle.');
      }

      const eligibility = await this.getCyclePayoutEligibility(cycleId, initiatedBy);
      if (!eligibility.eligible) {
        throw new BadRequestException(
          `Cycle has not reached ${eligibility.thresholdPercentage}% threshold (${eligibility.confirmedEligibleMinor} < ${eligibility.thresholdAmountMinor}).`,
        );
      }

      // Server-authoritative fee calculation (0 for v1)
      const feeAmountMinor = 0;
      const netAmountMinor = eligibility.grossPayoutBasisMinor - feeAmountMinor;
      const payout = await tx.mgrPayout.create({
        data: {
          cycleId,
          recipientMemberId: cycle.scheduledRecipientMemberId,
          grossAmountMinor: eligibility.grossPayoutBasisMinor,
          feeAmountMinor,
          netAmountMinor,
          idempotencyKey,
          status: 'awaiting_approval',
          initiatedBy,
        },
      });

      return { deduplicated: false, payout };
    });
  }

  async approvePayout(payoutId: string, approverUserId: string, reason?: string) {
    return this.prisma.$transaction(async (tx) => {
      const payout = await tx.mgrPayout.findUnique({
        where: { id: payoutId },
        include: { cycle: { include: { rotation: true } } },
      });
      if (!payout) throw new NotFoundException('Payout request not found.');
      if (payout.status !== 'awaiting_approval') {
        throw new ConflictException(`Payout is not awaiting approval (status: ${payout.status}).`);
      }

      await this.assertGroupMember(tx, payout.cycle.rotation.groupId, approverUserId, [
        'creator',
        'treasurer',
        'chairperson',
        'admin',
      ]);
      assertDualControlApproval(payout.initiatedBy, approverUserId);

      const updated = await tx.mgrPayout.update({
        where: { id: payoutId },
        data: { status: 'approved', approvedAt: new Date() },
      });

      await tx.mgrPayoutApproval.create({
        data: {
          payoutId,
          approverUserId,
          decision: 'approved',
          reason,
        },
      });

      const poolAcc = await tx.ledgerAccount.findUnique({
        where: { code: `MGR-POOL-${payout.cycle.rotation.groupId}` },
      });
      const disbursementAcc = await this.ensureSystemLedgerAccount(
        tx,
        'MPESA-DISBURSEMENT',
        'M-Pesa Disbursement Account',
      );
      if (poolAcc) {
        await this.ledger.postTransaction(
          {
            transactionType: 'payout_approval',
            referenceType: 'mgr_payout',
            referenceId: payout.id,
            idempotencyKey: `mgr-payout-${payout.id}`,
            entries: [
              { accountId: poolAcc.id, debitMinor: payout.netAmountMinor, creditMinor: 0 },
              { accountId: disbursementAcc.id, debitMinor: 0, creditMinor: payout.netAmountMinor },
            ],
          },
          tx,
        );
      }

      return updated;
    });
  }

  async initiateContribution(
    cycleId: string,
    userId: string,
    dto: {
      obligationId?: string;
      amountMinor: number;
      phoneNumber?: string;
      idempotencyKey: string;
    },
  ) {
    if (!dto?.idempotencyKey?.trim()) {
      throw new BadRequestException('idempotencyKey is required.');
    }
    if (!Number.isInteger(dto.amountMinor) || dto.amountMinor <= 0) {
      throw new BadRequestException('amountMinor must be a positive integer in minor units.');
    }

    return this.prisma.$transaction(async (tx) => {
      const existingIntent = await tx.paymentIntent.findUnique({
        where: { idempotencyKey: dto.idempotencyKey },
      });
      if (existingIntent) {
        return { deduplicated: true, intent: existingIntent };
      }

      const cycle = await tx.mgrCycle.findUnique({
        where: { id: cycleId },
        include: { rotation: true },
      });
      if (!cycle) {
        throw new NotFoundException('Cycle not found.');
      }
      if (cycle.status === 'completed') {
        throw new ConflictException('Cannot initiate contribution for a completed cycle.');
      }

      const member = await this.assertGroupMember(tx, cycle.rotation.groupId, userId);

      const obligation = await tx.mgrObligation.findFirst({
        where: dto.obligationId
          ? { id: dto.obligationId, cycleId, memberId: member.id }
          : { cycleId, memberId: member.id },
        include: { allocations: true },
      });
      if (!obligation) {
        throw new NotFoundException('Member obligation not found for this cycle.');
      }
      if (obligation.status === 'paid') {
        throw new ConflictException('Obligation is already fully paid.');
      }

      const allocatedMinor = (obligation.allocations ?? []).reduce(
        (sum: number, a: { allocatedAmountMinor: number }) => sum + a.allocatedAmountMinor,
        0,
      );
      const outstandingMinor = obligation.requiredAmountMinor - allocatedMinor;
      if (dto.amountMinor > outstandingMinor) {
        throw new BadRequestException(
          `Contribution amount (${dto.amountMinor}) exceeds outstanding obligation (${outstandingMinor}).`,
        );
      }

      const providerRes = await this.paymentProvider.initiateStkPush({
        amountMinor: dto.amountMinor,
        phoneNumber: dto.phoneNumber,
        accountReference: obligation.id,
        idempotencyKey: dto.idempotencyKey,
      });

      const intent = await tx.paymentIntent.create({
        data: {
          circleId: cycle.rotation.groupId,
          userId,
          provider: providerRes.provider,
          idempotencyKey: dto.idempotencyKey,
          amountKes: Math.round(dto.amountMinor / 100),
          status: providerRes.status,
          providerRef: providerRes.providerRef,
        },
      });

      await this.audit.logAndEmit({
        actorUserId: userId,
        circleId: cycle.rotation.groupId,
        action: 'mgr.contribution.initiated',
        resourceType: 'payment_intent',
        resourceId: intent.id,
        eventName: 'mgr.contribution.initiated',
        metadata: {
          cycleId,
          obligationId: obligation.id,
          amountMinor: dto.amountMinor,
          providerMode: providerRes.mode,
        },
      });

      return { deduplicated: false, intent, obligationId: obligation.id };
    });
  }

  async getCycleObligations(cycleId: string, userId: string) {
    const cycle = await this.prisma.mgrCycle.findUnique({
      where: { id: cycleId },
      include: { rotation: true },
    });
    if (!cycle) {
      throw new NotFoundException('Cycle not found.');
    }
    await this.assertGroupMember(this.prisma, cycle.rotation.groupId, userId);

    return this.prisma.mgrObligation.findMany({
      where: { cycleId },
      include: {
        allocations: true,
      },
      orderBy: { createdAt: 'asc' },
    });
  }

  async listGroupPayouts(groupId: string, userId: string) {
    await this.assertGroupMember(this.prisma, groupId, userId);
    return this.prisma.mgrPayout.findMany({
      where: {
        cycle: {
          rotation: { groupId },
        },
      },
      include: {
        approvals: true,
        cycle: { select: { id: true, cycleNumber: true, status: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async advanceCycle(cycleId: string, userId: string) {
    return this.prisma.$transaction(async (tx) => {
      const cycle = await tx.mgrCycle.findUnique({
        where: { id: cycleId },
        include: {
          rotation: true,
          payouts: true,
        },
      });
      if (!cycle) {
        throw new NotFoundException('Cycle not found.');
      }
      if (cycle.status === 'completed') {
        throw new ConflictException('Cycle is already completed.');
      }

      await this.assertGroupMember(tx, cycle.rotation.groupId, userId, [
        'creator',
        'treasurer',
        'chairperson',
        'admin',
      ]);

      const settledPayout = cycle.payouts.find(
        (p) => p.status === 'approved' || p.status === 'settled' || p.status === 'disbursed',
      );
      if (!settledPayout) {
        throw new ConflictException(
          'Cannot advance cycle before a cycle payout is approved or settled.',
        );
      }

      const completedCycle = await tx.mgrCycle.update({
        where: { id: cycleId },
        data: { status: 'completed' },
      });

      const nextCycle = await tx.mgrCycle.findFirst({
        where: {
          rotationId: cycle.rotationId,
          cycleNumber: cycle.cycleNumber + 1,
        },
      });

      let activatedNextCycle = null;
      if (nextCycle && (nextCycle.status === 'scheduled' || nextCycle.status === 'pending')) {
        activatedNextCycle = await tx.mgrCycle.update({
          where: { id: nextCycle.id },
          data: { status: 'active' },
        });
      }

      await this.audit.logAndEmit({
        actorUserId: userId,
        circleId: cycle.rotation.groupId,
        action: 'mgr.cycle.advanced',
        resourceType: 'mgr_cycle',
        resourceId: cycleId,
        eventName: 'mgr.cycle.advanced',
        metadata: {
          completedCycleNumber: cycle.cycleNumber,
          nextCycleId: activatedNextCycle?.id ?? null,
        },
      });

      return { completedCycle, nextCycle: activatedNextCycle };
    });
  }
}
