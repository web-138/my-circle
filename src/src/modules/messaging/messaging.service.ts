import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../core/prisma.service';

@Injectable()
export class MessagingService {
  constructor(private readonly prisma: PrismaService) {}

  private assertParticipant(thread: { participantIds: string[] }, userId: string) {
    if (!thread.participantIds.includes(userId)) {
      throw new ForbiddenException('You are not a participant in this conversation.');
    }
  }

  async listThreads(userId: string, category?: string, search?: string) {
    const where: any = {
      participantIds: { has: userId },
    };
    if (category && category !== 'All') {
      where.category = category;
    }
    if (search && search.trim()) {
      where.OR = [
        { title: { contains: search.trim(), mode: 'insensitive' } },
        {
          messages: {
            some: { body: { contains: search.trim(), mode: 'insensitive' } },
          },
        },
      ];
    }

    return this.prisma.messagingThread.findMany({
      where,
      include: {
        messages: {
          orderBy: { createdAt: 'asc' },
          include: { attachments: true },
        },
      },
      orderBy: { updatedAt: 'desc' },
    });
  }

  async sendMessage(
    threadId: string,
    senderUserId: string,
    dto: {
      body: string;
      idempotencyKey: string;
      attachments?: Array<{ fileName: string; mimeType: string; sizeBytes: number; storageKey: string }>;
      sharedItem?: Record<string, unknown>;
    },
  ) {
    if (!dto?.body?.trim() && (!dto?.attachments || dto.attachments.length === 0)) {
      throw new BadRequestException('Message body or attachment is required.');
    }
    if (!dto?.idempotencyKey) {
      throw new BadRequestException('idempotencyKey is required.');
    }

    const existing = await this.prisma.messagingMessage.findUnique({
      where: { idempotencyKey: dto.idempotencyKey },
      include: { attachments: true },
    });
    if (existing) {
      return { deduplicated: true, message: existing };
    }

    const thread = await this.prisma.messagingThread.findUnique({
      where: { id: threadId },
    });
    if (!thread) throw new NotFoundException('Conversation not found.');
    this.assertParticipant(thread, senderUserId);

    if (thread.blockedByUserIds.length > 0) {
      throw new ForbiddenException('Cannot send messages to a blocked conversation.');
    }
    if (thread.requestStatus === 'declined') {
      throw new ForbiddenException('Cannot send messages to a declined request.');
    }

    const message = await this.prisma.messagingMessage.create({
      data: {
        threadId,
        senderUserId,
        body: dto.body?.trim() ?? '',
        idempotencyKey: dto.idempotencyKey,
        sharedItemJson: dto.sharedItem ? (dto.sharedItem as any) : undefined,
        readByUserIds: [senderUserId],
        attachments: dto.attachments?.length
          ? {
              create: dto.attachments.map((a) => ({
                fileName: a.fileName,
                mimeType: a.mimeType,
                sizeBytes: a.sizeBytes,
                storageKey: a.storageKey,
                uploadedById: senderUserId,
              })),
            }
          : undefined,
      },
      include: { attachments: true },
    });

    await this.prisma.messagingThread.update({
      where: { id: threadId },
      data: { updatedAt: new Date() },
    });

    return { deduplicated: false, message };
  }

  async markThreadRead(threadId: string, userId: string) {
    const thread = await this.prisma.messagingThread.findUnique({
      where: { id: threadId },
      include: { messages: true },
    });
    if (!thread) throw new NotFoundException('Conversation not found.');
    this.assertParticipant(thread, userId);

    const unreadIds = thread.messages
      .filter((m) => !m.readByUserIds.includes(userId))
      .map((m) => m.id);

    for (const id of unreadIds) {
      await this.prisma.messagingMessage.update({
        where: { id },
        data: { readByUserIds: { push: userId } },
      });
    }

    return { updatedCount: unreadIds.length };
  }

  async decideRequest(threadId: string, userId: string, decision: 'accept' | 'decline') {
    if (decision !== 'accept' && decision !== 'decline') {
      throw new BadRequestException('Decision must be accept or decline.');
    }
    const thread = await this.prisma.messagingThread.findUnique({ where: { id: threadId } });
    if (!thread) throw new NotFoundException('Conversation not found.');
    this.assertParticipant(thread, userId);

    return this.prisma.messagingThread.update({
      where: { id: threadId },
      data: { requestStatus: decision === 'accept' ? 'accepted' : 'declined' },
    });
  }

  async toggleBlock(threadId: string, userId: string, blocked: boolean) {
    const thread = await this.prisma.messagingThread.findUnique({ where: { id: threadId } });
    if (!thread) throw new NotFoundException('Conversation not found.');
    this.assertParticipant(thread, userId);

    const nextBlocked = blocked
      ? Array.from(new Set([...thread.blockedByUserIds, userId]))
      : thread.blockedByUserIds.filter((id) => id !== userId);

    return this.prisma.messagingThread.update({
      where: { id: threadId },
      data: { blockedByUserIds: nextBlocked },
    });
  }

  async reportThread(threadId: string, userId: string, reason: string) {
    if (!reason?.trim()) {
      throw new BadRequestException('Report reason is required.');
    }
    const thread = await this.prisma.messagingThread.findUnique({ where: { id: threadId } });
    if (!thread) throw new NotFoundException('Conversation not found.');
    this.assertParticipant(thread, userId);

    return this.prisma.messagingReport.create({
      data: {
        threadId,
        reporterUserId: userId,
        reason: reason.trim(),
      },
    });
  }

  async getAttachment(attachmentId: string, userId: string) {
    const attachment = await this.prisma.messagingAttachment.findUnique({
      where: { id: attachmentId },
      include: { message: { include: { thread: true } } },
    });
    if (!attachment) throw new NotFoundException('Attachment not found.');
    this.assertParticipant(attachment.message.thread, userId);
    return attachment;
  }
}
