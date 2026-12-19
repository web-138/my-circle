import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const ESTABLISHED_TEST_EMAILS = [
  'amina.ochieng@mycircle.ke',
  'brian.kamau@mycircle.ke',
  'grace.mwangi@mycircle.ke',
  'david.njoroge@mycircle.ke',
  'sarah.wanjiku@mycircle.ke',
];

const FIXTURE_THREAD_ID = 'fixture-thread-david-grace-01';

async function main() {
  const beforeUsers = await prisma.user.findMany({
    where: { email: { in: [...ESTABLISHED_TEST_EMAILS, 'david@mycircle.ke', 'admin@mycircle.ke'] } },
    select: { id: true, email: true, onboardingCompleted: true },
    orderBy: { email: 'asc' },
  });
  console.log('PRE-CHECK Users:', beforeUsers);

  await prisma.$transaction(async (tx) => {
    await tx.user.updateMany({
      where: {
        email: { in: ESTABLISHED_TEST_EMAILS },
        onboardingCompleted: false,
      },
      data: { onboardingCompleted: true },
    });

    const david = await tx.user.findUniqueOrThrow({ where: { email: 'david.njoroge@mycircle.ke' } });
    const grace = await tx.user.findUniqueOrThrow({ where: { email: 'grace.mwangi@mycircle.ke' } });

    const existingThread = await tx.messagingThread.findUnique({ where: { id: FIXTURE_THREAD_ID } });
    if (!existingThread) {
      await tx.messagingThread.create({
        data: {
          id: FIXTURE_THREAD_ID,
          category: 'Personal',
          title: '[TEST FIXTURE] Kilimani Sitting Follow-up',
          participantIds: [david.id, grace.id],
          confidential: false,
          requestStatus: 'accepted',
        },
      });
    }

    const messages = [
      {
        idempotencyKey: 'fixture-msg-david-grace-01',
        senderUserId: david.id,
        body: 'Hi Grace, could you confirm the Kilimani Builders agenda items are locked before Saturday?',
        readByUserIds: [david.id, grace.id],
        createdAt: new Date('2026-12-18T09:00:00.000Z'),
      },
      {
        idempotencyKey: 'fixture-msg-david-grace-02',
        senderUserId: grace.id,
        body: 'Yes David — minutes and the parcel II proposal are both ready for review.',
        readByUserIds: [grace.id, david.id],
        createdAt: new Date('2026-12-18T09:15:00.000Z'),
      },
      {
        idempotencyKey: 'fixture-msg-david-grace-03',
        senderUserId: david.id,
        body: 'Great, thank you. Let us review quorum at 10:00 EAT.',
        readByUserIds: [david.id],
        createdAt: new Date('2026-12-18T09:20:00.000Z'),
      },
    ];

    for (const msg of messages) {
      await tx.messagingMessage.upsert({
        where: { idempotencyKey: msg.idempotencyKey },
        update: {},
        create: {
          threadId: FIXTURE_THREAD_ID,
          senderUserId: msg.senderUserId,
          body: msg.body,
          idempotencyKey: msg.idempotencyKey,
          readByUserIds: msg.readByUserIds,
          createdAt: msg.createdAt,
        },
      });
    }
  });

  const afterUsers = await prisma.user.findMany({
    where: { email: { in: [...ESTABLISHED_TEST_EMAILS, 'david@mycircle.ke', 'admin@mycircle.ke'] } },
    select: { id: true, email: true, onboardingCompleted: true },
    orderBy: { email: 'asc' },
  });
  const afterThread = await prisma.messagingThread.findUnique({
    where: { id: FIXTURE_THREAD_ID },
    include: { messages: { orderBy: { createdAt: 'asc' } } },
  });
  console.log('POST-CHECK Users:', afterUsers);
  console.log('POST-CHECK Thread:', afterThread);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
