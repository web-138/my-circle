import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { MeetingsAndEventsService } from './meetings-and-events.service';

describe('MeetingsAndEventsService', () => {
  const mockPrisma = {
    meetingMinutes: { findUnique: jest.fn(), update: jest.fn() },
    constitutionVersion: { findFirst: jest.fn() },
  } as any;
  const mockAudit = { logAndEmit: jest.fn() } as any;
  const service = new MeetingsAndEventsService(mockPrisma, mockAudit);

  beforeEach(() => jest.clearAllMocks());

  it('blocks edits on locked minutes', async () => {
    mockPrisma.meetingMinutes.findUnique.mockResolvedValue({ id: 'm1', circleId: 'c1', stage: 'locked' });
    await expect(service.updateMinutesSections('c1', 'm1', [])).rejects.toThrow(ForbiddenException);
  });

  it('enforces active constitution noticeDays window on sitting notices', async () => {
    mockPrisma.constitutionVersion.findFirst.mockResolvedValue({ noticeDays: 21 });
    await expect(
      service.dispatchSittingNotice('u1', 'c1', {
        meetingId: 'mtg1',
        noticeType: 'agm',
        channel: 'whatsapp',
        language: 'en',
        daysBeforeSitting: 7,
        previewText: 'AGM Notice',
      }),
    ).rejects.toThrow(BadRequestException);
  });
});
