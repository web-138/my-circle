import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../core/prisma.service';
import { AuditService } from '../../core/audit.service';
import { MgrLedgerService } from './mgr-ledger.service';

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

  async getCyclePayoutEligibility(cycleId: string): Promise<PayoutEligibilityResult> {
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
   */
  async processMpesaCallback(dto: {
    providerReference: string;
    internalReference: string;
    obligationId: string;
    payerUserId: string;
    amountMinor: number;
    resultCode: number;
  }) {
    const existingTx = await this.prisma.paymentTransaction.findUnique({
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
    const tx = await this.prisma.paymentTransaction.create({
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
      return { deduplicated: false, transaction: tx, allocated: false };
    }

    const obligation = await this.prisma.mgrObligation.findUnique({
      where: { id: dto.obligationId },
      include: { allocations: true },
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

    await this.prisma.mgrContributionAllocation.create({
      data: {
        paymentTransactionId: tx.id,
        obligationId: obligation.id,
        allocatedAmountMinor: allocResult.allocatedNowMinor,
      },
    });

    await this.prisma.mgrObligation.update({
      where: { id: obligation.id },
      data: { status: allocResult.status },
    });

    return {
      deduplicated: false,
      transaction: tx,
      allocated: true,
      allocation: allocResult,
    };
  }

  async requestPayout(
    cycleId: string,
    initiatedBy: string,
    idempotencyKey: string,
    feeAmountMinor = 0,
  ) {
    const existingByKey = await this.prisma.mgrPayout.findUnique({
      where: { idempotencyKey },
    });
    if (existingByKey) {
      return { deduplicated: true, payout: existingByKey };
    }

    const cycle = await this.prisma.mgrCycle.findUnique({
      where: { id: cycleId },
      include: { payouts: true },
    });
    if (!cycle) throw new NotFoundException('Cycle not found.');

    const alreadyPaidOrActive = cycle.payouts.some((p) =>
      ['awaiting_approval', 'approved', 'processing', 'completed'].includes(p.status),
    );
    if (alreadyPaidOrActive) {
      throw new ConflictException('A payout request is already active or completed for this cycle.');
    }

    const eligibility = await this.getCyclePayoutEligibility(cycleId);
    if (!eligibility.eligible) {
      throw new BadRequestException(
        `Cycle has not reached ${eligibility.thresholdPercentage}% threshold (${eligibility.confirmedEligibleMinor} < ${eligibility.thresholdAmountMinor}).`,
      );
    }

    const netAmountMinor = Math.max(0, eligibility.grossPayoutBasisMinor - feeAmountMinor);
    const payout = await this.prisma.mgrPayout.create({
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
  }

  async approvePayout(payoutId: string, approverUserId: string, reason?: string) {
    const payout = await this.prisma.mgrPayout.findUnique({
      where: { id: payoutId },
    });
    if (!payout) throw new NotFoundException('Payout request not found.');
    if (payout.status !== 'awaiting_approval') {
      throw new ConflictException(`Payout is not awaiting approval (status: ${payout.status}).`);
    }

    assertDualControlApproval(payout.initiatedBy, approverUserId);

    const [updated] = await this.prisma.$transaction([
      this.prisma.mgrPayout.update({
        where: { id: payoutId },
        data: { status: 'approved', approvedAt: new Date() },
      }),
      this.prisma.mgrPayoutApproval.create({
        data: {
          payoutId,
          approverUserId,
          decision: 'approved',
          reason,
        },
      }),
    ]);

    return updated;
  }
}
