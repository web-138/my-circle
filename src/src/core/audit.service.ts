import { Injectable } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Injectable()
export class AuditService {
  constructor(private readonly prisma: PrismaService) {}

  async logAndEmit(params: {
    actorUserId: string;
    circleId?: string;
    action: string;
    resourceType: string;
    resourceId: string;
    eventName: string;
    metadata?: Record<string, unknown>;
  }) {
    const metadataJson = (params.metadata ?? {}) as object;
    const [audit, outbox] = await this.prisma.$transaction([
      this.prisma.auditLog.create({
        data: {
          actorUserId: params.actorUserId,
          circleId: params.circleId ?? null,
          action: params.action,
          resourceType: params.resourceType,
          resourceId: params.resourceId,
          metadataJson,
        },
      }),
      this.prisma.outboxEvent.create({
        data: {
          eventName: params.eventName,
          payload: {
            actorUserId: params.actorUserId,
            circleId: params.circleId ?? null,
            resourceId: params.resourceId,
            ...metadataJson,
          },
        },
      }),
    ]);
    return { audit, outbox };
  }
}
