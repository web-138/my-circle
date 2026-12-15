import fs from 'node:fs';
import path from 'node:path';
import { PrismaClient } from '@prisma/client';
import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

const prisma = new PrismaClient();

function initFirebaseAdminIfAvailable() {
  const candidates = [
    path.resolve(process.cwd(), '../serviceAccountKey.json'),
    path.resolve(process.cwd(), 'serviceAccountKey.json'),
  ];
  for (const file of candidates) {
    if (fs.existsSync(file)) {
      const sa = JSON.parse(fs.readFileSync(file, 'utf8'));
      if (getApps().length === 0) {
        initializeApp({ credential: cert(sa), projectId: sa.project_id });
      }
      return getAuth();
    }
  }
  return null;
}

const SEED_USERS = [
  {
    key: 'amina',
    firebaseUid: 'seed:amina-ochieng',
    password: 'MyCircle@Amina2026!',
    displayName: 'Amina Ochieng',
    email: 'amina.ochieng@mycircle.ke',
    phone: '+254 712 448 920',
    locale: 'en',
    discoverable: false,
  },
  {
    key: 'brian',
    firebaseUid: 'seed:brian-kamau',
    password: 'MyCircle@Brian2026!',
    displayName: 'Brian Kamau',
    email: 'brian.kamau@mycircle.ke',
    phone: '+254 722 891 304',
    locale: 'en',
    discoverable: false,
  },
  {
    key: 'grace',
    firebaseUid: 'seed:grace-mwangi',
    password: 'MyCircle@Grace2026!',
    displayName: 'Grace Mwangi',
    email: 'grace.mwangi@mycircle.ke',
    phone: '+254 701 332 718',
    locale: 'en',
    discoverable: false,
  },
  {
    key: 'david',
    firebaseUid: 'seed:david-njoroge',
    password: 'MyCircle@David2026!',
    displayName: 'David Njoroge',
    email: 'david.njoroge@mycircle.ke',
    phone: '+254 733 514 009',
    locale: 'en',
    discoverable: false,
  },
  {
    key: 'sarah',
    firebaseUid: 'seed:sarah-wanjiku',
    password: 'MyCircle@Sarah2026!',
    displayName: 'Sarah Wanjiku',
    email: 'sarah.wanjiku@mycircle.ke',
    phone: '+254 790 612 441',
    locale: 'en',
    discoverable: false,
  },
  {
    key: 'platform_admin',
    firebaseUid: 'seed:platform-admin',
    password: 'MyCircle@Admin2026!',
    displayName: 'Platform Operations Lead',
    email: 'admin@mycircle.ke',
    phone: '+254 709 440 200',
    locale: 'en',
    discoverable: false,
    platformRole: 'super_admin',
    staffPermissions: ['*'],
  },
];

const ROLE_DEFINITIONS = [
  { name: 'Chairperson', isCore: true, permissionsJson: ['canScheduleMeetings', 'canManageAttendance', 'canReviewProposals', 'canModerateDiscussion', 'canCloseVotes', 'canFinaliseMinutes', 'canEditGovRules'] },
  { name: 'Treasurer', isCore: true, permissionsJson: ['canReconcileMoney', 'finance.reconcile'] },
  { name: 'Secretary', isCore: true, permissionsJson: ['canScheduleMeetings', 'canManageAttendance', 'canReviewProposals', 'canModerateDiscussion', 'canFinaliseMinutes', 'meetings.manage', 'minutes.finalise'] },
  { name: 'Welfare Officer', isCore: true, permissionsJson: ['canReviewWelfare'] },
  { name: 'Election Admin', isCore: true, permissionsJson: ['canManageElections', 'canCloseVotes', 'canEditGovRules'] },
  { name: 'Committee Member', isCore: true, permissionsJson: ['canScheduleMeetings', 'canManageAttendance', 'canReviewProposals', 'canModerateDiscussion'] },
  { name: 'Advisory Elder', isCore: true, permissionsJson: ['canReviewProposals'] },
  { name: 'Voting Member', isCore: true, permissionsJson: ['circle.view', 'vote.cast'] },
  { name: 'Former Member (Archived)', isCore: false, permissionsJson: ['archive.read'] },
];

const SEED_CIRCLES = [
  {
    slug: 'kilimani-builders-collective',
    name: 'Kilimani Builders Collective',
    type: 'investment',
    visibility: 'discoverable',
    status: 'active',
    configJson: {
      workspaceId: 'kbc',
      category: 'Investment Club',
      region: 'Kilimani, Nairobi',
      memberCount: 28,
      foundedYear: 2021,
      privacy: 'Public Profile',
      monthlyContributionKES: 25000,
      meetingCadence: '1st Saturday monthly · 10:00 EAT',
      tagline: 'Co-developing mid-rise urban housing with structured governance and verified member contributions.',
      description:
        'Kilimani Builders Collective unites 28 Kenyan architects, engineers, finance specialists, and diaspora professionals pooling disciplined monthly equity toward residential infill projects in Nairobi and Kiambu.',
      governanceSummary:
        'GOV-RULE-KBC-v2.1 · 60% quorum · Mandatory secret ballot above KES 500,000 · Immutable 13-section minutes.',
      highlights: ['Rule Set GOV-RULE-KBC-v2.1', '60% Quorum Threshold', '2 Active Land Parcels'],
      rulesSummary: [
        'Non-custodial external Paybill & Bank EFT recording with Treasurer reconciliation.',
        'Secret ballot mandatory for capital expenditure above KES 500,000.',
        'Minutes lock upon Secretary & Chair finalisation; corrections require a Formal Amendment.',
      ],
      liveWorkspaceCircleId: 'kbc',
      accentHue: 'forest',
      classification: 'Live Backend Data',
    },
  },
  {
    slug: 'umoja-welfare-group',
    name: 'Umoja Welfare Group',
    type: 'welfare',
    visibility: 'discoverable',
    status: 'active',
    configJson: {
      workspaceId: 'uwg',
      category: 'Welfare Group',
      region: 'Umoja II & Eastlands, Nairobi',
      memberCount: 42,
      foundedYear: 2020,
      privacy: 'Public Profile',
      monthlyContributionKES: 3500,
      meetingCadence: '2nd Sunday monthly · 14:00 EAT',
      tagline: 'Dignified family bereavement, medical solidarity, and predictable monthly welfare support.',
      description:
        'A neighbourly welfare circle safeguarding confidential family support requests alongside transparent monthly contribution tracking.',
      governanceSummary: 'GOV-RULE-UWG-v1.5 · 55% quorum · Confidential Welfare Committee intake.',
      highlights: ['42 Active Members', 'Confidential Welfare Intake', 'KES 3,500/mo'],
      rulesSummary: [
        'Medical and bereavement details remain strictly isolated to the Welfare Officer.',
        'All contributions reconciled against external M-Pesa Paybill statements.',
      ],
      liveWorkspaceCircleId: 'uwg',
      accentHue: 'amber',
      classification: 'Live Backend Data',
    },
  },
  {
    slug: 'nairobi-tech-founders',
    name: 'Nairobi Tech Founders (Archived)',
    type: 'professional',
    visibility: 'private',
    status: 'archived',
    configJson: {
      workspaceId: 'ntf',
      category: 'Association',
      region: 'Westlands, Nairobi',
      memberCount: 18,
      foundedYear: 2019,
      privacy: 'Private / Invite-Only',
      monthlyContributionKES: 0,
      meetingCadence: 'Archived Term (Read-Only)',
      tagline: 'Archived founder peer circle preserved in read-only institutional memory.',
      description: 'Archived circle preserving historical AGM minutes and member participation records.',
      governanceSummary: 'Archived · Read-Only Institutional Memory.',
      highlights: ['Archived Record', 'Read-Only Minutes'],
      rulesSummary: ['Circle closed cleanly with zero outstanding liabilities.'],
      liveWorkspaceCircleId: 'ntf',
      accentHue: 'sage',
      classification: 'Live Backend Data',
    },
  },
  {
    slug: 'rift-valley-agri-cooperative',
    name: 'Rift Valley Agri Cooperative',
    type: 'professional',
    visibility: 'discoverable',
    status: 'active',
    configJson: {
      category: 'Agribusiness Cooperative',
      region: 'Nakuru & Naivasha',
      memberCount: 48,
      foundedYear: 2019,
      privacy: 'Public Profile',
      monthlyContributionKES: 8500,
      meetingCadence: '3rd Saturday monthly · 09:30 EAT',
      tagline: 'Cold-chain logistics, collective greenhouse inputs, and transparent seasonal equity.',
      description:
        'Connecting Rift Valley producers and diaspora co-investors around shared solar cold storage, vetted buyer contracts, and disciplined harvest-cycle savings.',
      governanceSummary: 'GOV-RULE-RVA-v1.8 · 55% quorum · Seasonal input procurement requires open proposal review.',
      highlights: ['Solar Cold-Room Phase I', '48 Verified Members', 'Bulk Input Pool'],
      rulesSummary: [
        'External cooperative bank account reconciled monthly before input procurement.',
        'Annual committee election managed by an independent Election Admin.',
      ],
      accentHue: 'sage',
      classification: 'Live Backend Data',
    },
  },
  {
    slug: 'mombasa-coastal-mentors',
    name: 'Mombasa Coastal Mentors',
    type: 'professional',
    visibility: 'discoverable',
    status: 'active',
    configJson: {
      category: 'Association',
      region: 'Nyali & Mombasa',
      memberCount: 64,
      foundedYear: 2020,
      privacy: 'Public Profile',
      monthlyContributionKES: 4000,
      meetingCadence: 'Last Thursday monthly · 18:00 EAT',
      tagline: 'Structured career mentorship, maritime & hospitality advisory, and alumni solidarity.',
      description:
        'A cross-generational coastal association pairing experienced founders and civil servants with young professionals through structured mentorship tracks and transparent annual dues.',
      governanceSummary: 'GOV-RULE-MCM-v1.3 · 50% AGM quorum · Independent annual officer elections.',
      highlights: ['64 Active Practitioners', 'Structured Skills Exchange', 'Annual Coastal Forum'],
      rulesSummary: [
        'Annual dues reconciled via association bank reference; zero cash handling.',
        'Mentorship pairings logged with clear 90-day learning goals.',
      ],
      accentHue: 'earth',
      classification: 'Live Backend Data',
    },
  },
  {
    slug: 'karen-equity-partners',
    name: 'Karen Equity Partners',
    type: 'investment',
    visibility: 'private',
    status: 'active',
    configJson: {
      category: 'Investment Club',
      region: 'Karen, Nairobi',
      memberCount: 16,
      foundedYear: 2018,
      privacy: 'Private / Invite-Only',
      monthlyContributionKES: 75000,
      meetingCadence: 'Quarterly Board & Monthly Review',
      tagline: 'Private long-horizon commercial real estate & private credit syndicate.',
      description: 'Invite-only syndicate operating behind a Privacy Gate.',
      governanceSummary: 'Private Charter · 70% special majority.',
      highlights: ['Private Privacy Gate', 'Invite-Only Admission'],
      rulesSummary: ['Admission requires sponsorship by two existing partners.'],
      accentHue: 'forest',
      classification: 'Live Backend Data',
    },
  },
];

// Exact per-user, per-circle roles matching web/src/data/seedData.ts PERSONAS
const MEMBERSHIP_MATRIX = [
  { userKey: 'amina', slug: 'kilimani-builders-collective', status: 'active', roles: ['Voting Member', 'Treasurer'] },
  { userKey: 'amina', slug: 'umoja-welfare-group', status: 'active', roles: ['Voting Member'] },
  { userKey: 'amina', slug: 'nairobi-tech-founders', status: 'archived', roles: ['Former Member (Archived)'] },

  { userKey: 'brian', slug: 'kilimani-builders-collective', status: 'active', roles: ['Voting Member'] },
  { userKey: 'brian', slug: 'umoja-welfare-group', status: 'active', roles: ['Voting Member'] },
  { userKey: 'brian', slug: 'nairobi-tech-founders', status: 'archived', roles: ['Former Member (Archived)'] },

  { userKey: 'grace', slug: 'kilimani-builders-collective', status: 'active', roles: ['Secretary', 'Voting Member'] },
  { userKey: 'grace', slug: 'umoja-welfare-group', status: 'active', roles: ['Welfare Officer', 'Secretary'] },
  { userKey: 'grace', slug: 'nairobi-tech-founders', status: 'archived', roles: ['Former Member (Archived)'] },

  { userKey: 'david', slug: 'kilimani-builders-collective', status: 'active', roles: ['Chairperson', 'Voting Member'] },
  { userKey: 'david', slug: 'umoja-welfare-group', status: 'active', roles: ['Advisory Elder', 'Voting Member'] },
  { userKey: 'david', slug: 'nairobi-tech-founders', status: 'archived', roles: ['Former Member (Archived)'] },

  { userKey: 'sarah', slug: 'kilimani-builders-collective', status: 'active', roles: ['Committee Member', 'Election Admin'] },
  { userKey: 'sarah', slug: 'umoja-welfare-group', status: 'active', roles: ['Election Admin', 'Voting Member'] },
  { userKey: 'sarah', slug: 'nairobi-tech-founders', status: 'archived', roles: ['Former Member (Archived)'] },
];

async function main() {
  const fbAuth = initFirebaseAdminIfAvailable();
  const userByKey = {};
  for (const u of SEED_USERS) {
    let resolvedUid = u.firebaseUid;
    if (fbAuth) {
      try {
        const existingFb = await fbAuth.getUserByEmail(u.email);
        await fbAuth.updateUser(existingFb.uid, {
          password: u.password,
          displayName: u.displayName,
          emailVerified: true,
        });
        resolvedUid = existingFb.uid;
        console.log(`Firebase Auth updated: ${u.email} (${resolvedUid})`);
      } catch (err) {
        if (err && err.code === 'auth/user-not-found') {
          try {
            const createdFb = await fbAuth.createUser({
              email: u.email,
              password: u.password,
              displayName: u.displayName,
              emailVerified: true,
            });
            resolvedUid = createdFb.uid;
            console.log(`Firebase Auth created: ${u.email} (${resolvedUid})`);
          } catch (createErr) {
            console.warn(`Firebase Auth skipped for ${u.email}: ${createErr.message}`);
          }
        } else {
          console.warn(`Firebase Auth lookup skipped for ${u.email}: ${err.message}`);
        }
      }
    }

    const existingDb =
      (await prisma.user.findUnique({ where: { email: u.email } })) ||
      (await prisma.user.findUnique({ where: { firebaseUid: resolvedUid } })) ||
      (await prisma.user.findUnique({ where: { firebaseUid: u.firebaseUid } }));

    const user = existingDb
      ? await prisma.user.update({
          where: { id: existingDb.id },
          data: {
            firebaseUid: resolvedUid,
            displayName: u.displayName,
            email: u.email,
            phone: u.phone,
            platformRole: u.platformRole ?? null,
            staffPermissions: u.staffPermissions ?? [],
          },
        })
      : await prisma.user.create({
          data: {
            firebaseUid: resolvedUid,
            displayName: u.displayName,
            email: u.email,
            phone: u.phone,
            locale: u.locale,
            discoverable: u.discoverable,
            platformRole: u.platformRole ?? null,
            staffPermissions: u.staffPermissions ?? [],
          },
        });
    userByKey[u.key] = user;
  }

  const circleBySlug = {};
  for (const c of SEED_CIRCLES) {
    const circle = await prisma.circle.upsert({
      where: { slug: c.slug },
      update: {
        name: c.name,
        type: c.type,
        visibility: c.visibility,
        status: c.status,
        configJson: c.configJson,
      },
      create: {
        name: c.name,
        slug: c.slug,
        type: c.type,
        visibility: c.visibility,
        status: c.status,
        configJson: c.configJson,
        subscription: { create: { tier: 'free', memberLimit: 60, status: 'active' } },
      },
    });
    circleBySlug[c.slug] = circle;

    for (const r of ROLE_DEFINITIONS) {
      await prisma.role.upsert({
        where: { circleId_name: { circleId: circle.id, name: r.name } },
        update: { permissionsJson: r.permissionsJson, isCore: r.isCore },
        create: {
          circleId: circle.id,
          name: r.name,
          isCore: r.isCore,
          permissionsJson: r.permissionsJson,
        },
      });
    }
  }

  for (const entry of MEMBERSHIP_MATRIX) {
    const user = userByKey[entry.userKey];
    const circle = circleBySlug[entry.slug];
    if (!user || !circle) continue;

    const membership = await prisma.circleMembership.upsert({
      where: { circleId_userId: { circleId: circle.id, userId: user.id } },
      update: { status: entry.status, profileName: user.displayName },
      create: {
        circleId: circle.id,
        userId: user.id,
        profileName: user.displayName,
        status: entry.status,
      },
    });

    for (const roleName of entry.roles) {
      const role = await prisma.role.findUnique({
        where: { circleId_name: { circleId: circle.id, name: roleName } },
      });
      if (role) {
        await prisma.membershipRole.upsert({
          where: { membershipId_roleId: { membershipId: membership.id, roleId: role.id } },
          update: {},
          create: { membershipId: membership.id, roleId: role.id },
        });
      }
    }
  }

  // Seed initial announcements for kbc & uwg if none exist
  const kbc = circleBySlug['kilimani-builders-collective'];
  const uwg = circleBySlug['umoja-welfare-group'];
  if (kbc && (await prisma.announcement.count({ where: { circleId: kbc.id } })) === 0) {
    await prisma.announcement.createMany({
      data: [
        {
          circleId: kbc.id,
          authorUserId: userByKey.david.id,
          title: 'Q4 Land Parcel Title Deed & Survey Verification Complete',
          body: 'Our appointed surveyor has uploaded the beacons verification report for Parcel B. All 28 members can inspect the summary ahead of Saturday’s sitting.',
        },
        {
          circleId: kbc.id,
          authorUserId: userByKey.amina.id,
          title: 'Monthly Equity Contribution Window Open (KES 25,000)',
          body: 'Please include your KBC member reference on Paybill transfers so automated reconciliation matches your ledger row cleanly.',
        },
      ],
    });
  }
  if (uwg && (await prisma.announcement.count({ where: { circleId: uwg.id } })) === 0) {
    await prisma.announcement.create({
      data: {
        circleId: uwg.id,
        authorUserId: userByKey.grace.id,
        title: 'Monthly Welfare Standing & Confidential Support Desk',
        body: 'Members needing confidential medical or bereavement assistance may submit an intake request directly to the Welfare Officer.',
      },
    });
  }

  // Seed Ledgers & Contributions for kbc & uwg
  if (kbc && (await prisma.contribution.count({ where: { circleId: kbc.id } })) === 0) {
    const ledger = await prisma.financialLedger.create({
      data: { circleId: kbc.id, name: 'General Contributions' },
    });
    await prisma.contribution.createMany({
      data: [
        { circleId: kbc.id, ledgerId: ledger.id, userId: userByKey.amina.id, amountKes: 25000, reconciliationType: 'provider_verified' },
        { circleId: kbc.id, ledgerId: ledger.id, userId: userByKey.brian.id, amountKes: 25000, reconciliationType: 'provider_verified' },
        { circleId: kbc.id, ledgerId: ledger.id, userId: userByKey.david.id, amountKes: 25000, reconciliationType: 'manual', reconciledByUserId: userByKey.amina.id },
        { circleId: kbc.id, ledgerId: ledger.id, userId: userByKey.grace.id, amountKes: 25000, reconciliationType: 'provider_verified' },
        { circleId: kbc.id, ledgerId: ledger.id, userId: userByKey.sarah.id, amountKes: 25000, reconciliationType: 'provider_verified' },
      ],
    });
  }
  if (uwg && (await prisma.contribution.count({ where: { circleId: uwg.id } })) === 0) {
    const ledger = await prisma.financialLedger.create({
      data: { circleId: uwg.id, name: 'Welfare Monthly Pool' },
    });
    await prisma.contribution.createMany({
      data: [
        { circleId: uwg.id, ledgerId: ledger.id, userId: userByKey.amina.id, amountKes: 3500, reconciliationType: 'provider_verified' },
        { circleId: uwg.id, ledgerId: ledger.id, userId: userByKey.grace.id, amountKes: 3500, reconciliationType: 'provider_verified' },
        { circleId: uwg.id, ledgerId: ledger.id, userId: userByKey.brian.id, amountKes: 3500, reconciliationType: 'manual', reconciledByUserId: userByKey.grace.id },
      ],
    });
  }

  // Seed Meetings & Votes for kbc & uwg
  if (kbc && (await prisma.meeting.count({ where: { circleId: kbc.id } })) === 0) {
    await prisma.meeting.createMany({
      data: [
        { circleId: kbc.id, title: 'KBC Monthly Syndicate Sitting — Parcel B Survey Review', scheduledAt: new Date(Date.now() + 5 * 86400000), status: 'scheduled' },
        { circleId: kbc.id, title: 'KBC Q3 Capital Audit & AGM', scheduledAt: new Date(Date.now() - 25 * 86400000), status: 'completed' },
      ],
    });
  }
  if (uwg && (await prisma.meeting.count({ where: { circleId: uwg.id } })) === 0) {
    await prisma.meeting.create({
      data: { circleId: uwg.id, title: 'Umoja Welfare Monthly Standing Review', scheduledAt: new Date(Date.now() + 9 * 86400000), status: 'scheduled' },
    });
  }
  if (kbc && (await prisma.vote.count({ where: { circleId: kbc.id } })) === 0) {
    await prisma.vote.createMany({
      data: [
        { circleId: kbc.id, title: 'Approve KES 1.4M Perimeter Wall & Borehole Contract (Parcel B)', ballotType: 'secret', quorumPct: 60, status: 'open' },
        { circleId: kbc.id, title: 'Adopt GOV-RULE-KBC-v2.1 Constitution Amendment', ballotType: 'secret', quorumPct: 60, status: 'closed' },
      ],
    });
  }

  // Seed Loans, Welfare, Disputes/Dossiers, Elections, Minutes, Constitution, Projects, Goals, Invites
  if (kbc && (await prisma.loanRecord.count({ where: { circleId: kbc.id } })) === 0) {
    await prisma.loanRecord.createMany({
      data: [
        {
          circleId: kbc.id,
          borrowerUserId: userByKey.brian.id,
          principalKes: 150000,
          guarantorUserIds: [userByKey.david.id, userByKey.amina.id],
          status: 'active',
        },
        {
          circleId: kbc.id,
          borrowerUserId: userByKey.grace.id,
          principalKes: 80000,
          guarantorUserIds: [userByKey.sarah.id],
          status: 'repaid',
        },
      ],
    });
  }

  if (uwg && (await prisma.welfareCase.count({ where: { circleId: uwg.id } })) === 0) {
    await prisma.welfareCase.createMany({
      data: [
        {
          circleId: uwg.id,
          subjectUserId: userByKey.brian.id,
          title: 'Medical Support — Inpatient Hospitalisation Assistance (KES 45,000)',
          confidentialityTier: 'restricted',
          status: 'open',
        },
        {
          circleId: uwg.id,
          subjectUserId: userByKey.amina.id,
          title: 'Bereavement Solidarity — Family Support Grant (KES 35,000)',
          confidentialityTier: 'restricted',
          status: 'approved',
        },
      ],
    });
  }

  if (kbc && (await prisma.dispute.count({ where: { circleId: kbc.id } })) === 0) {
    const disp = await prisma.dispute.create({
      data: {
        circleId: kbc.id,
        filedByUserId: userByKey.brian.id,
        reviewerUserId: userByKey.sarah.id,
        summary: 'Clarification on Parcel B fencing milestone retention release schedule',
        status: 'mediation',
      },
    });
    await prisma.mediationDossier.create({
      data: {
        circleId: kbc.id,
        disputeId: disp.id,
        stage: 'mediation',
        checklistJson: [
          { id: 'chk-1', label: 'Confirm neutral reviewer recusal check', completed: true },
          { id: 'chk-2', label: 'Inspect signed contractor milestone certificate', completed: true },
          { id: 'chk-3', label: 'Record mutual settlement addendum', completed: false },
        ],
        notesJson: [
          {
            id: 'note-1',
            body: 'Both parties confirmed surveyor certificate date; retention release aligned to final beacon sign-off.',
            createdAt: new Date().toISOString(),
          },
        ],
      },
    });
  }

  if (kbc && (await prisma.election.count({ where: { circleId: kbc.id } })) === 0) {
    await prisma.election.create({
      data: {
        circleId: kbc.id,
        title: '2027 Term Office Bearer Election — Treasurer & Secretary',
        stage: 'open',
        quorumPct: 60,
        candidatesJson: [
          { id: 'cand-amina', name: 'Amina Ochieng', role: 'Treasurer', eligible: true, votes: 16 },
          { id: 'cand-grace', name: 'Grace Mwangi', role: 'Secretary', eligible: true, votes: 18 },
        ],
      },
    });
  }

  if (kbc && (await prisma.constitutionVersion.count({ where: { circleId: kbc.id } })) === 0) {
    await prisma.constitutionVersion.create({
      data: {
        circleId: kbc.id,
        version: 2,
        status: 'adopted',
        noticeDays: 14,
        frameworkLabel: 'Kenyan Investment Syndicate Standard (GOV-RULE-KBC-v2.1)',
        adoptionSummary: 'Adopted 60% quorum and mandatory secret ballot above KES 500,000.',
        adoptedAt: new Date(Date.now() - 60 * 86400000),
        clausesJson: [
          { id: 'cl-1', number: '1.1', title: 'Non-Custodial Fund Sovereignty', body: 'All funds remain in the Circle external Paybill and Bank account.' },
          { id: 'cl-2', number: '2.1', title: 'Quorum & Secret Ballots', body: '60% quorum required; capital commitments above KES 500,000 require secret ballot.' },
        ],
      },
    });
  }

  if (kbc && (await prisma.meetingMinutes.count({ where: { circleId: kbc.id } })) === 0) {
    const completedMtg = await prisma.meeting.findFirst({ where: { circleId: kbc.id, status: 'completed' } });
    if (completedMtg) {
      await prisma.meetingMinutes.create({
        data: {
          circleId: kbc.id,
          meetingId: completedMtg.id,
          stage: 'locked',
          lockedAt: new Date(Date.now() - 20 * 86400000),
          sectionsJson: [
            { num: 1, title: 'Call to Order & Quorum Verification', content: '24 of 28 eligible voting members present (85.7% — Quorum Met).' },
            { num: 2, title: 'Treasurer Reconciliation Report', content: 'KES 700,000 monthly equity batch verified against external bank statement.' },
            { num: 3, title: 'Resolutions Adopted', content: 'Parcel B Geotechnical & Beacon Survey approved unanimously.' },
          ],
          amendments: [],
        },
      });
    }
  }

  if (kbc && (await prisma.project.count({ where: { circleId: kbc.id } })) === 0) {
    await prisma.project.createMany({
      data: [
        { circleId: kbc.id, title: 'Parcel B Perimeter Wall & Solar Borehole Phase I', status: 'active' },
        { circleId: kbc.id, title: 'Ruiru Infill Residential Title Subdivision', status: 'active' },
      ],
    });
  }
  if (uwg && (await prisma.goal.count({ where: { circleId: uwg.id } })) === 0) {
    await prisma.goal.create({
      data: { circleId: uwg.id, title: 'Emergency Medical Solidarity Reserve — KES 500,000 Target', status: 'active' },
    });
  }

  if (kbc && (await prisma.invitation.count({ where: { circleId: kbc.id } })) === 0) {
    await prisma.invitation.create({
      data: {
        circleId: kbc.id,
        code: 'INV-KBC2026A',
        assignedRole: 'Voting Member',
        issuedByUserId: userByKey.david.id,
        status: 'active',
        expiresAt: new Date(Date.now() + 14 * 86400000),
      },
    });
  }

  // Seed Ecosystem Opportunities, Skills, and Passport Shares
  if ((await prisma.opportunity.count()) === 0) {
    await prisma.opportunity.createMany({
      data: [
        { circleId: kbc?.id ?? null, audience: 'ecosystem', title: 'Quantity Surveying & Bill of Quantities Audit — 12-Unit Kilimani Infill', status: 'published' },
        { circleId: null, audience: 'ecosystem', title: 'Bulk Bamburi Cement & Steel Rebar Cooperative Procurement Window (Q1)', status: 'published' },
        { circleId: uwg?.id ?? null, audience: 'connected', title: 'Panel Hospital Family Medical Cover Group Rate Negotiation', status: 'published' },
      ],
    });
  }

  if ((await prisma.skillProfile.count()) === 0) {
    await prisma.skillProfile.createMany({
      data: [
        { userId: userByKey.amina.id, skills: ['Quantity Surveying', 'Construction Cost Audit', 'Syndicate Treasury'], mentoring: true },
        { userId: userByKey.brian.id, skills: ['Civil Engineering', 'Materials Procurement', 'Site Supervision'], mentoring: false },
        { userId: userByKey.grace.id, skills: ['Chama Governance', 'Confidential Welfare Mediation', 'AGM Minutes'], mentoring: true },
      ],
    });
  }

  if ((await prisma.passportShare.count({ where: { userId: userByKey.amina.id } })) === 0) {
    await prisma.passportShare.create({
      data: {
        userId: userByKey.amina.id,
        scopeJson: {
          recipient: 'Stima SACCO — Collective Housing Facility Desk',
          purpose: '36-Month Verified Contribution Consistency Attestation (Zero Raw Balances)',
        },
        status: 'active',
      },
    });
  }

  // Seed sample verification requests & support tickets for Platform Administration
  if ((await prisma.verificationRequest.count()) === 0) {
    await prisma.verificationRequest.createMany({
      data: [
        {
          userId: userByKey.brian.id,
          tier: 'tier_2_officer',
          status: 'pending',
          evidenceRef: 'SYNTH-ID-BRIAN-2026',
          county: 'Kiambu',
          ward: 'Ruiru',
          standing: 'Good Standing — Kilimani Builders Collective',
        },
        {
          userId: userByKey.amina.id,
          tier: 'tier_2_officer',
          status: 'approved',
          reviewedByUserId: userByKey.platform_admin.id,
          evidenceRef: 'SYNTH-ID-AMINA-2026',
          county: 'Nairobi',
          ward: 'Kilimani',
          standing: 'Verified Treasurer — KBC',
        },
      ],
    });
  }

  if ((await prisma.supportTicket.count()) === 0 && kbc) {
    await prisma.supportTicket.createMany({
      data: [
        {
          userId: userByKey.amina.id,
          circleId: kbc.id,
          category: 'Statement Reconciliation',
          priority: 'high',
          status: 'open',
        },
        {
          userId: userByKey.grace.id,
          circleId: uwg?.id ?? null,
          category: 'Minutes Lock Inquiry',
          priority: 'normal',
          status: 'in_progress',
        },
      ],
    });
  }

  console.log(`Seeded ${SEED_USERS.length} users, ${SEED_CIRCLES.length} circles, and ${MEMBERSHIP_MATRIX.length} role-mapped memberships.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
