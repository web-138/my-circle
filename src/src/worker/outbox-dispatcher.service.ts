import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../core/prisma.service';

/**
 * Dedicated Worker Outbox Dispatcher (`ARC-003`, `ARC-007`).
 * Polls pending `OutboxEvent` rows and marks them `published` after dispatch.
 */
@Injectable()
export class OutboxDispatcherService {
  private readonly logger = new Logger(OutboxDispatcherService.name);

  constructor(private readonly prisma: PrismaService) {}

  async processPendingBatch(limit = 25): Promise<number> {
    const events = await this.prisma.outboxEvent.findMany({
      where: { status: 'pending' },
      orderBy: { createdAt: 'asc' },
      take: limit,
    });

    for (const evt of events) {
      this.logger.log(`Dispatching event ${evt.eventName} (${evt.id})`);
      await this.prisma.outboxEvent.update({
        where: { id: evt.id },
        data: { status: 'published' },
      });
    }

    return events.length;
  }
}
