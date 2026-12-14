import { OutboxDispatcherService } from './outbox-dispatcher.service';

describe('OutboxDispatcherService', () => {
  it('dispatches pending outbox events and marks them published', async () => {
    const mockPrisma = {
      outboxEvent: {
        findMany: jest.fn().mockResolvedValue([
          { id: 'e1', eventName: 'circle.created' },
          { id: 'e2', eventName: 'membership.approved' },
        ]),
        update: jest.fn().mockResolvedValue({}),
      },
    } as any;

    const dispatcher = new OutboxDispatcherService(mockPrisma);
    const count = await dispatcher.processPendingBatch();
    expect(count).toBe(2);
    expect(mockPrisma.outboxEvent.update).toHaveBeenCalledTimes(2);
  });
});
