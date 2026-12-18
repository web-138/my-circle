import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { MessagingService } from './messaging.service';

describe('MessagingService Authorization & Idempotency', () => {
  it('rejects non-participants from sending messages', async () => {
    const prismaMock: any = {
      messagingMessage: { findUnique: jest.fn().mockResolvedValue(null) },
      messagingThread: {
        findUnique: jest.fn().mockResolvedValue({
          id: 't1',
          participantIds: ['u1', 'u2'],
          blockedByUserIds: [],
          requestStatus: 'accepted',
        }),
      },
    };
    const service = new MessagingService(prismaMock);
    await expect(
      service.sendMessage('t1', 'u3', { body: 'Hello', idempotencyKey: 'k1' }),
    ).rejects.toThrow(ForbiddenException);
  });

  it('deduplicates repeated message sends by idempotencyKey', async () => {
    const prismaMock: any = {
      messagingMessage: {
        findUnique: jest.fn().mockResolvedValue({ id: 'm1', idempotencyKey: 'k-dup' }),
        create: jest.fn(),
      },
    };
    const service = new MessagingService(prismaMock);
    const res = await service.sendMessage('t1', 'u1', { body: 'Hello', idempotencyKey: 'k-dup' });
    expect(res.deduplicated).toBe(true);
    expect(prismaMock.messagingMessage.create).not.toHaveBeenCalled();
  });

  it('rejects sending to a blocked thread', async () => {
    const prismaMock: any = {
      messagingMessage: { findUnique: jest.fn().mockResolvedValue(null) },
      messagingThread: {
        findUnique: jest.fn().mockResolvedValue({
          id: 't1',
          participantIds: ['u1', 'u2'],
          blockedByUserIds: ['u2'],
          requestStatus: 'accepted',
        }),
      },
    };
    const service = new MessagingService(prismaMock);
    await expect(
      service.sendMessage('t1', 'u1', { body: 'Hello', idempotencyKey: 'k2' }),
    ).rejects.toThrow(ForbiddenException);
  });

  it('rejects empty message without attachments', async () => {
    const service = new MessagingService({} as any);
    await expect(
      service.sendMessage('t1', 'u1', { body: '   ', idempotencyKey: 'k3' }),
    ).rejects.toThrow(BadRequestException);
  });

  it('enforces participant access on attachments', async () => {
    const prismaMock: any = {
      messagingAttachment: {
        findUnique: jest.fn().mockResolvedValue({
          id: 'att1',
          message: { thread: { participantIds: ['u1', 'u2'] } },
        }),
      },
    };
    const service = new MessagingService(prismaMock);
    await expect(service.getAttachment('att1', 'u3')).rejects.toThrow(ForbiddenException);
  });
});
