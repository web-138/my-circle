import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { AuditService } from '../../core/audit.service';
import { PrismaService } from '../../core/prisma.service';

const MEDIATION_STAGES = ['intake', 'screening', 'mediation', 'agreement', 'closed'] as const;

@Injectable()
export class DisputeResolutionService {
  constructor(private readonly prisma: PrismaService, private readonly audit: AuditService) {}

  async listDisputes(circleId: string) {
    return this.prisma.dispute.findMany({ where: { circleId }, orderBy: { createdAt: 'desc' } });
  }

  async listDossiers(circleId: string) {
    return this.prisma.mediationDossier.findMany({ where: { circleId }, orderBy: { createdAt: 'desc' } });
  }

  async fileDispute(actorUserId: string, circleId: string, dto: { againstUserId?: string; summary: string }) {
    const dispute = await this.prisma.dispute.create({
      data: { circleId, filedByUserId: actorUserId, againstUserId: dto.againstUserId ?? null, summary: dto.summary, status: 'intake' },
    });
    await this.audit.logAndEmit({
      actorUserId, circleId, action: 'dispute.filed', resourceType: 'dispute', resourceId: dispute.id, eventName: 'dispute.filed',
    });
    return dispute;
  }

  async assignReviewer(actorUserId: string, circleId: string, disputeId: string, reviewerUserId: string) {
    const dispute = await this.prisma.dispute.findUnique({ where: { id: disputeId } });
    if (!dispute || dispute.circleId !== circleId) throw new NotFoundException('Dispute not found');

    if (reviewerUserId === dispute.filedByUserId || reviewerUserId === dispute.againstUserId) {
      throw new ForbiddenException('Dispute recusal enforced: involved party cannot serve as reviewer');
    }

    const updated = await this.prisma.dispute.update({
      where: { id: disputeId },
      data: { reviewerUserId, status: 'mediation' },
    });
    await this.audit.logAndEmit({
      actorUserId, circleId, action: 'dispute.reviewer_assigned', resourceType: 'dispute', resourceId: updated.id, eventName: 'dispute.reviewer_assigned',
    });
    return updated;
  }

  // --- Neutral Mediation Dossiers (`MediationRepository`) ---

  async createDossier(circleId: string, disputeId: string) {
    return this.prisma.mediationDossier.create({
      data: { circleId, disputeId, stage: 'intake', checklistJson: [], notesJson: [] },
    });
  }

  async advanceMediationStage(circleId: string, dossierId: string, nextStage: (typeof MEDIATION_STAGES)[number]) {
    const dossier = await this.prisma.mediationDossier.findUnique({ where: { id: dossierId } });
    if (!dossier || dossier.circleId !== circleId) throw new NotFoundException('Mediation dossier not found');

    const currentIdx = MEDIATION_STAGES.indexOf(dossier.stage as any);
    const nextIdx = MEDIATION_STAGES.indexOf(nextStage);
    if (nextIdx !== currentIdx + 1) {
      throw new BadRequestException(`Invalid mediation stage transition: ${dossier.stage} -> ${nextStage}`);
    }

    return this.prisma.mediationDossier.update({
      where: { id: dossierId },
      data: { stage: nextStage },
    });
  }

  async addNeutralNote(circleId: string, dossierId: string, body: string) {
    const dossier = await this.prisma.mediationDossier.findUnique({ where: { id: dossierId } });
    if (!dossier || dossier.circleId !== circleId) throw new NotFoundException('Mediation dossier not found');
    const notes = Array.isArray(dossier.notesJson) ? [...(dossier.notesJson as any[])] : [];
    notes.push({ id: `note-${notes.length + 1}`, body, createdAt: new Date().toISOString() });
    return this.prisma.mediationDossier.update({
      where: { id: dossierId },
      data: { notesJson: notes as object },
    });
  }
}
