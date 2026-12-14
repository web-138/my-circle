import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { AuditService } from '../../core/audit.service';
import { PrismaService } from '../../core/prisma.service';

@Injectable()
export class FinancialManagementService {
  constructor(private readonly prisma: PrismaService, private readonly audit: AuditService) {}

  async createPaymentIntent(actorUserId: string, circleId: string, dto: { provider: string; amountKes: number; idempotencyKey: string }) {
    if (dto.amountKes <= 0) throw new BadRequestException('Amount must be positive');
    const intent = await this.prisma.paymentIntent.create({
      data: { circleId, userId: actorUserId, provider: dto.provider, amountKes: dto.amountKes, idempotencyKey: dto.idempotencyKey },
    });
    await this.audit.logAndEmit({
      actorUserId, circleId, action: 'finance.payment_intent_created',
      resourceType: 'payment_intent', resourceId: intent.id, eventName: 'finance.payment_intent_created',
    });
    return intent;
  }

  async recordContribution(actorUserId: string, circleId: string, dto: { ledgerId: string; userId: string; amountKes: number; reconciliationType: 'provider_verified' | 'manual'; proofType?: string }) {
    if (dto.proofType === 'screenshot_only') {
      throw new BadRequestException('Screenshots alone are insufficient proof; provider verification or manual reconciliation required');
    }
    const row = await this.prisma.contribution.create({
      data: {
        circleId, ledgerId: dto.ledgerId, userId: dto.userId, amountKes: dto.amountKes,
        reconciliationType: dto.reconciliationType,
        reconciledByUserId: dto.reconciliationType === 'manual' ? actorUserId : null,
      },
    });
    await this.audit.logAndEmit({
      actorUserId, circleId, action: 'finance.contribution_recorded',
      resourceType: 'contribution', resourceId: row.id, eventName: 'finance.contribution_recorded',
    });
    return row;
  }

  // --- 3-Stage Statement Reconciliation (`ReconciliationRepository`) ---

  async ingestStatementBatch(actorUserId: string, circleId: string, dto: { sourceLabel: string; rows: Array<{ refCode: string; amountKes: number }> }) {
    if (!dto.rows?.length) throw new BadRequestException('At least one statement row is required');
    const batch = await this.prisma.statementBatch.create({
      data: {
        circleId,
        sourceLabel: dto.sourceLabel,
        createdBy: actorUserId,
        rows: {
          create: dto.rows.map((r) => ({
            circleId,
            refCode: r.refCode.trim().toUpperCase(),
            amountKes: r.amountKes,
            stage: 'staged',
          })),
        },
      },
      include: { rows: true },
    });
    return batch;
  }

  async reviewStatementMatch(circleId: string, rowId: string, dto: { approve: boolean; treasurerNote?: string }) {
    const row = await this.prisma.statementMatchRow.findUnique({ where: { id: rowId } });
    if (!row || row.circleId !== circleId) throw new NotFoundException('Statement row not found');
    return this.prisma.statementMatchRow.update({
      where: { id: rowId },
      data: { stage: 'reviewed', approved: dto.approve, treasurerNote: dto.treasurerNote ?? null },
    });
  }

  async commitReviewedMatches(actorUserId: string, circleId: string, rowIds: string[]) {
    let reconciledCount = 0;
    const skippedDuplicates: string[] = [];

    for (const id of rowIds) {
      const row = await this.prisma.statementMatchRow.findUnique({ where: { id } });
      if (!row || row.circleId !== circleId) throw new NotFoundException(`Row ${id} not found`);
      if (row.stage !== 'reviewed' || !row.approved) {
        throw new BadRequestException(`Row ${id} must be reviewed and approved before commit`);
      }

      const existing = await this.prisma.reconciledReceipt.findUnique({
        where: { circleId_refCode: { circleId, refCode: row.refCode } },
      });
      if (existing) {
        skippedDuplicates.push(row.refCode);
        continue;
      }

      await this.prisma.$transaction([
        this.prisma.reconciledReceipt.create({
          data: { circleId, refCode: row.refCode, amountKes: row.amountKes, committedBy: actorUserId },
        }),
        this.prisma.statementMatchRow.update({
          where: { id: row.id },
          data: { stage: 'committed' },
        }),
      ]);
      reconciledCount += 1;
    }

    if (reconciledCount === 0 && skippedDuplicates.length > 0) {
      throw new ConflictException(`All receipts already reconciled: ${skippedDuplicates.join(', ')}`);
    }

    await this.audit.logAndEmit({
      actorUserId, circleId, action: 'finance.reconciliation_committed',
      resourceType: 'statement_batch', resourceId: rowIds[0] ?? circleId, eventName: 'finance.reconciliation_logged',
      metadata: { reconciledCount, skippedDuplicates },
    });

    return { reconciledCount, skippedDuplicates };
  }
}
