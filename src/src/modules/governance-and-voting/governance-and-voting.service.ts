import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { createHash, randomUUID } from 'node:crypto';
import { AuditService } from '../../core/audit.service';
import { PrismaService } from '../../core/prisma.service';

@Injectable()
export class GovernanceAndVotingService {
  constructor(private readonly prisma: PrismaService, private readonly audit: AuditService) {}

  // --- Constitution Studio (`ConstitutionRepository`) ---

  async saveDraftConstitution(
    circleId: string,
    dto: { noticeDays?: number; frameworkLabel?: string; clauses?: unknown[] },
  ) {
    const existing = await this.prisma.constitutionVersion.findFirst({
      where: { circleId, status: 'draft' },
      orderBy: { version: 'desc' },
    });

    if (existing) {
      return this.prisma.constitutionVersion.update({
        where: { id: existing.id },
        data: {
          noticeDays: dto.noticeDays ?? existing.noticeDays,
          frameworkLabel: dto.frameworkLabel ?? existing.frameworkLabel,
          clausesJson: (dto.clauses ?? existing.clausesJson) as object,
        },
      });
    }

    const latest = await this.prisma.constitutionVersion.findFirst({
      where: { circleId },
      orderBy: { version: 'desc' },
    });
    return this.prisma.constitutionVersion.create({
      data: {
        circleId,
        version: (latest?.version ?? 0) + 1,
        status: 'draft',
        noticeDays: dto.noticeDays ?? 14,
        frameworkLabel: dto.frameworkLabel ?? 'Kenyan Chama Standard',
        clausesJson: (dto.clauses ?? []) as object,
      },
    });
  }

  async adoptConstitutionVersion(actorUserId: string, circleId: string, adoptionSummary: string) {
    const draft = await this.prisma.constitutionVersion.findFirst({
      where: { circleId, status: 'draft' },
      orderBy: { version: 'desc' },
    });
    if (!draft) throw new NotFoundException('No draft constitution found to adopt');

    const adopted = await this.prisma.constitutionVersion.update({
      where: { id: draft.id },
      data: { status: 'adopted', adoptionSummary, adoptedAt: new Date() },
    });

    await this.audit.logAndEmit({
      actorUserId, circleId, action: 'governance.constitution_adopted',
      resourceType: 'constitution_version', resourceId: adopted.id, eventName: 'governance.resolution_adopted',
      metadata: { version: adopted.version },
    });
    return adopted;
  }

  // --- 4-Stage Elections & Secret Ballots ---

  async createElection(actorUserId: string, circleId: string, dto: { title: string; candidates: Array<{ id: string; name: string }>; quorumPct?: number }) {
    const election = await this.prisma.election.create({
      data: {
        circleId,
        title: dto.title,
        stage: 'nominations',
        candidatesJson: dto.candidates as object,
        quorumPct: dto.quorumPct ?? 51,
      },
    });
    await this.audit.logAndEmit({
      actorUserId, circleId, action: 'governance.election_created',
      resourceType: 'election', resourceId: election.id, eventName: 'governance.vote_opened',
    });
    return election;
  }

  async transitionElection(circleId: string, electionId: string, nextStage: 'vetting' | 'open' | 'closed') {
    const election = await this.prisma.election.findUnique({ where: { id: electionId } });
    if (!election || election.circleId !== circleId) throw new NotFoundException('Election not found');
    if (election.stage === 'closed') throw new ForbiddenException('Closed election is immutable');

    const candidates = Array.isArray(election.candidatesJson) ? election.candidatesJson : [];
    if (nextStage === 'open' && candidates.length < 2) {
      throw new BadRequestException('At least 2 verified candidates are required before opening election');
    }

    return this.prisma.election.update({
      where: { id: electionId },
      data: { stage: nextStage },
    });
  }

  async castSecretBallot(actorUserId: string, circleId: string, electionId: string, candidateId: string) {
    const election = await this.prisma.election.findUnique({ where: { id: electionId } });
    if (!election || election.circleId !== circleId) throw new NotFoundException('Election not found');
    if (election.stage !== 'open') throw new BadRequestException('Election is not open for voting');

    const voterHash = createHash('sha256').update(`${electionId}:${actorUserId}`).digest('hex');
    const receiptCode = `RCPT-${randomUUID().slice(0, 8).toUpperCase()}`;

    await this.prisma.electionBallot.create({
      data: { electionId, voterHash, candidateId, receiptCode },
    });

    // Non-identifying receipt: never exposes candidateId or voter identity.
    return { electionId, receiptCode, recordedAt: new Date().toISOString() };
  }
}
