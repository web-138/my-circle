import { Injectable, NotFoundException } from '@nestjs/common';
import { AuditService } from '../../core/audit.service';
import { PrismaService } from '../../core/prisma.service';
import { SafeguardService } from '../../core/safeguard.service';

@Injectable()
export class FinancialGovernanceService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly safeguards: SafeguardService,
    private readonly audit: AuditService,
  ) {}

  async requestDisbursement(actorUserId: string, circleId: string, dto: { amountKes: number; purpose: string }) {
    const req = await this.prisma.disbursementApproval.create({
      data: { circleId, requestedByUserId: actorUserId, amountKes: dto.amountKes, purpose: dto.purpose, status: 'pending', approversJson: [] },
    });
    await this.audit.logAndEmit({
      actorUserId, circleId, action: 'finance.disbursement_requested',
      resourceType: 'disbursement_approval', resourceId: req.id, eventName: 'finance.disbursement_requested',
    });
    return req;
  }

  async approveDisbursement(actorUserId: string, circleId: string, approvalId: string) {
    const row = await this.prisma.disbursementApproval.findUnique({ where: { id: approvalId } });
    if (!row || row.circleId !== circleId) throw new NotFoundException('Disbursement approval not found');

    // BR-005 / DEC-15: Block self-approval; enforce 2-approver minimum (OQ-003).
    this.safeguards.assertNoSelfApproval(actorUserId, row.requestedByUserId, 'disbursement_approval');

    const existingApprovers = Array.isArray(row.approversJson) ? (row.approversJson as string[]) : [];
    const nextApprovers = Array.from(new Set([...existingApprovers, actorUserId]));
    const nextStatus = nextApprovers.length >= 2 ? 'approved' : 'pending';

    const updated = await this.prisma.disbursementApproval.update({
      where: { id: approvalId },
      data: { approversJson: nextApprovers, status: nextStatus },
    });
    await this.audit.logAndEmit({
      actorUserId, circleId, action: 'finance.disbursement_approved',
      resourceType: 'disbursement_approval', resourceId: updated.id, eventName: 'finance.disbursement_approved',
      metadata: { status: nextStatus, approverCount: nextApprovers.length },
    });
    return updated;
  }
}
