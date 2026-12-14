/**
 * Reference & Demonstration Public Dataset (Aligned with exp.html)
 *
 * DATA CLASSIFICATION NOTICE:
 * - Every record in this file is Reference & Demonstration Data — NOT authoritative
 *   customer data, live financial records, or real customer testimonials.
 * - Each item carries an explicit 4-tier IntegrityClassification:
 *   'Confirmed Direction' | 'Demonstrated Concept' | 'Planned Architecture' | 'Policy Approval Pending'
 */

import { IntegrityClassification } from '../types/mycircle';
import { StorySceneId } from '../components/ui/EditorialArt';

export interface HeroPreviewStage {
  id: string;
  num: string;
  tabLabel: string;
  title: string;
  spotlight: string;
  metricLabel: string;
  metricValue: string;
  secondaryMetricLabel: string;
  secondaryMetricValue: string;
  bullets: string[];
  classification: IntegrityClassification;
}

export interface ExpPillar {
  id: string;
  num: string;
  name: string;
  tag: string;
  isHumanAnchor?: boolean;
  headline: string;
  purpose: string;
  capabilities: string[];
  classification: IntegrityClassification;
  previewTitle: string;
  previewRows: { label: string; value: string; status: string }[];
}

export interface ExpCommunityStory {
  id: string;
  scene: StorySceneId;
  featured?: boolean;
  tag: string;
  location: string;
  title: string;
  scenario: string;
  outcomeNote: string;
  pillarsUsed: string[];
  classification: IntegrityClassification;
}

export interface ExpAudience {
  slug: string;
  shortTitle: string;
  title: string;
  tagline: string;
  painPoint: string;
  howMyCircleHelps: string;
  outcomes: string[];
  recommendedPillars: string[];
  classification: IntegrityClassification;
}

export interface ExpHowStage {
  num: string;
  id: string;
  title: string;
  subtitle: string;
  description: string;
  deliverables: string[];
  previewHeader: string;
  previewLines: { label: string; value: string }[];
  classification: IntegrityClassification;
}

export interface ExpExploreItem {
  id: string;
  category: 'Shared Projects' | 'Opportunities' | 'Skills Exchange' | 'Services & Collective Buying';
  title: string;
  circleHost: string;
  location: string;
  summary: string;
  valueHint: string;
  classification: IntegrityClassification;
}

export interface ExpDemoCircle {
  slug: string;
  name: string;
  category: 'Investment Club' | 'Chama' | 'Welfare Group' | 'Association' | 'Agribusiness Cooperative';
  region: string;
  memberCount: number;
  foundedYear: number;
  privacy: 'Public Profile' | 'Private / Invite-Only';
  monthlyContributionKES: number;
  meetingCadence: string;
  tagline: string;
  description: string;
  governanceSummary: string;
  highlights: string[];
  rulesSummary: string[];
  liveWorkspaceCircleId?: string;
  accentHue: 'forest' | 'amber' | 'sage' | 'earth';
  classification: IntegrityClassification;
}

export interface ExpTrustPillar {
  id: string;
  title: string;
  summary: string;
  detail: string;
  classification: IntegrityClassification;
}

export interface ExpCredibilityPhase {
  phase: string;
  title: string;
  status: IntegrityClassification;
  summary: string;
}

export interface ExpHelpArticle {
  id: string;
  category: 'Getting Started' | 'Money & Custody' | 'Governance & Voting' | 'Privacy & Welfare';
  title: string;
  readTime: string;
  summary: string;
  steps: string[];
  classification: IntegrityClassification;
}

export interface ExpHelpFaq {
  id: string;
  question: string;
  answer: string;
  classification: IntegrityClassification;
}

export const EXP_HERO_STAGES: HeroPreviewStage[] = [
  {
    id: 'member-home',
    num: '01',
    tabLabel: 'Member Home',
    title: 'One unified member identity across every circle you belong to',
    spotlight: 'Track standing, meetings, invitations, and opportunities from one calm workspace.',
    metricLabel: 'Active Circles',
    metricValue: '2 Active · 1 Archived',
    secondaryMetricLabel: 'Verified Standing',
    secondaryMetricValue: 'In Good Standing',
    bullets: [
      'Cross-circle attention queue surfaces pending votes, meetings, and declarations',
      'Portable Financial Passport with granular member-controlled category toggles',
      'Private confidential inbox with zero-leakage notification previews',
    ],
    classification: 'Demonstrated Concept',
  },
  {
    id: 'circle-overview',
    num: '02',
    tabLabel: 'Circle Overview',
    title: 'Structured workspace for meetings, agendas, and collective decisions',
    spotlight: 'Replace fragmented chat threads with clear rules, quorum bars, and official minutes.',
    metricLabel: 'Next Sitting Quorum',
    metricValue: '16 / 25 Checked In',
    secondaryMetricLabel: 'Rule Version',
    secondaryMetricValue: 'GOV-RULE-KBC-v2.1',
    bullets: [
      'Formal meeting notices with live check-in roll call and quorum threshold verification',
      'Structured proposals with revision history, officer review, and moderated discussion',
      'Finalised 13-section minutes lock permanently; corrections use append-only amendments',
    ],
    classification: 'Demonstrated Concept',
  },
  {
    id: 'money',
    num: '03',
    tabLabel: 'Money',
    title: 'Non-custodial contribution clarity without holding member deposits',
    spotlight: 'Members pay via their circle’s own Bank or M-Pesa Paybill and reconcile transparently.',
    metricLabel: 'Reconciled Sample Pool',
    metricValue: 'KES 14,850,000',
    secondaryMetricLabel: 'Pending Declarations',
    secondaryMetricValue: 'KES 175,000',
    bullets: [
      'Explicit distinction between Member-Submitted Pending and Treasurer Reconciled records',
      'Loan register with guarantor tracking and installment visibility',
      'Zero fund custody: MyCircle never holds or moves collective deposits',
    ],
    classification: 'Confirmed Direction',
  },
  {
    id: 'projects',
    num: '04',
    tabLabel: 'Opportunity & Projects',
    title: 'Turn passed resolutions into tracked projects and collective opportunities',
    spotlight: 'Bridge governance decisions straight into milestones, tenders, and peer skills exchange.',
    metricLabel: 'Bridged Resolutions',
    metricValue: '2 Active Projects',
    secondaryMetricLabel: 'Open Opportunities',
    secondaryMetricValue: '5 Curated Briefs',
    bullets: [
      'One-click bridge converts adopted Governance Resolutions into Circle Goals & Projects',
      'Shared opportunities feed for tenders, land co-investments, and supplier contracts',
      'Peer skills exchange and structured mentorship requests inside trusted circles',
    ],
    classification: 'Demonstrated Concept',
  },
  {
    id: 'trust',
    num: '05',
    tabLabel: 'Trust',
    title: 'Secret ballots, confidential welfare care, and verifiable audit trails',
    spotlight: 'Built for dignified accountability—protecting privacy where it matters most.',
    metricLabel: 'Secret Ballot Threshold',
    metricValue: 'Above KES 500,000',
    secondaryMetricLabel: 'Welfare Isolation',
    secondaryMetricValue: 'Officer-Only View',
    bullets: [
      'Decoupled secret ballot receipts confirm participation without revealing voter choice',
      'Confidential welfare intake stays strictly between requester and Welfare Officers',
      'Neutral voluntary mediation tracks disputes calmly before escalation',
    ],
    classification: 'Confirmed Direction',
  },
];

export const EXP_PILLARS: ExpPillar[] = [
  {
    id: 'money',
    num: '01',
    name: 'Money',
    tag: 'Non-Custodial Financial Clarity',
    headline: 'Clear contribution, loan, and disbursement ledgers—without holding your cash.',
    purpose:
      'Kenyan circles already have trusted bank accounts, SACCOs, and M-Pesa Paybills. MyCircle brings structured reconciliation, pending-vs-reconciled states, and portable standing summaries without touching member funds.',
    capabilities: [
      'External M-Pesa Paybill & Bank EFT declaration logging with reference codes',
      'Role-gated Treasurer reconciliation workflow with clear pending states',
      'Transparent member loan register with guarantor records and schedules',
      'Revocable Financial Passport shares with member-chosen category visibility',
    ],
    classification: 'Confirmed Direction',
    previewTitle: 'Kilimani Builders · Ledger Snapshot (Demo)',
    previewRows: [
      { label: 'M-Pesa Paybill · QDF8291KL', value: 'KES 25,000', status: 'Pending Treasurer' },
      { label: 'Bank EFT · NCBA-2026-441', value: 'KES 25,000', status: 'Sample Reconciled' },
      { label: 'Plot 14 Borehole Tranche', value: 'KES 480,000', status: 'Approved Motion' },
    ],
  },
  {
    id: 'community',
    num: '02',
    name: 'Community',
    tag: 'Human Anchor',
    isHumanAnchor: true,
    headline: 'Structured belonging, dignified welfare care, and calm conflict resolution.',
    purpose:
      'Every investment club, chama, and welfare association endures because of trust between people. Community is our human anchor—protecting sensitive welfare needs, preserving member dignity, and structuring meetings cleanly.',
    capabilities: [
      'Private welfare intake visible strictly to the member and designated Welfare Officers',
      'Zero-leakage inbox notifications that never expose sensitive medical/bereavement copy',
      'Voluntary neutral mediation workflow for structured, respectful dispute resolution',
      'Rich member directory respecting individual phone, email, and standing privacy toggles',
    ],
    classification: 'Confirmed Direction',
    previewTitle: 'Umoja Welfare · Private Care & Community (Demo)',
    previewRows: [
      { label: 'Welfare Case #WEL-041', value: 'Officer-Only', status: 'Private Intake' },
      { label: 'July Solidarity Sitting', value: '20 / 40 RSVP', status: 'Scheduled' },
      { label: 'Neutral Mediation Desk', value: 'Confidential', status: 'Active Protocol' },
    ],
  },
  {
    id: 'opportunity',
    num: '03',
    name: 'Opportunity',
    tag: 'Grow Together & Go Further',
    headline: 'Convert collective discipline into shared projects, tenders, and peer skills.',
    purpose:
      'Groups do not gather solely to save—they gather to build housing, win institutional tenders, pool bulk purchases, and mentor one another across generations.',
    capabilities: [
      'Direct Governance Resolution → Circle Goals & Projects milestone bridge',
      'Curated Opportunities marketplace for tenders, grants, and co-investments',
      'Trusted Skills Exchange & structured mentorship requests across circles',
      'Collective buying & shared professional services briefs in /explore',
    ],
    classification: 'Demonstrated Concept',
    previewTitle: 'Cross-Circle Opportunity & Project Flow (Demo)',
    previewRows: [
      { label: 'Ruiru Phase II Land Due Diligence', value: '67% Complete', status: 'Bridged RES-011' },
      { label: 'Kiambu Cold-Chain Tender Brief', value: 'KES 6.2M Est.', status: 'Open Brief' },
      { label: 'QS & Quantity Survey Exchange', value: '3 Practitioners', status: 'Available' },
    ],
  },
  {
    id: 'trust',
    num: '04',
    name: 'Trust',
    tag: 'Rule-Bound Governance (Spec 04)',
    headline: 'Constitutional rules, verifiable quorum, secret ballots, and immutable minutes.',
    purpose:
      'Eliminate informal chair overrides and forgotten resolutions. Every circle operates under versioned governance rules, clear officer separation of duties, and permanent decision records.',
    capabilities: [
      'Versioned Governance Rules with quorum %, notice days, and secret-ballot thresholds',
      'Five-part secret ballot lifecycle with eligibility verification and non-identifying receipts',
      'Independent Election Admin separation for nominations, vetting, and appointments',
      '13-section official minutes that lock permanently with append-only formal amendments',
    ],
    classification: 'Demonstrated Concept',
    previewTitle: 'Governance Suite · Active Safeguards (Demo)',
    previewRows: [
      { label: 'Motion VOTE-KBC-2026-04', value: '16 / 15 Quorum', status: 'Secret Ballot Open' },
      { label: 'Minutes MIN-KBC-2026-03', value: '13 Sections', status: 'Finalised & Locked' },
      { label: 'Rule Version History', value: 'GOV-RULE-v2.1', status: 'Active Charter' },
    ],
  },
  {
    id: 'intelligence',
    num: '05',
    name: 'Intelligence',
    tag: 'Clarity Without Noise',
    headline: 'Actionable standing summaries, quorum readiness, and obligation timelines.',
    purpose:
      'Surface what needs attention right now—upcoming deadlines, pending reconciliations, quorum readiness, and resolution milestones—without noisy charts or opaque scoring.',
    capabilities: [
      'Cross-circle Priority Attention Queue for members holding multiple roles',
      'Real-time quorum threshold indicators across meetings, votes, and elections',
      'Transparent standing summaries anchored strictly to verified circle records',
      'Planned privacy-preserving insights for pilot circles (Phase 3 roadmap)',
    ],
    classification: 'Planned Architecture',
    previewTitle: 'Member Standing & Readiness Signals (Concept)',
    previewRows: [
      { label: 'Quorum Readiness (Sat Sitting)', value: '16 / 15 Needed', status: 'Threshold Met' },
      { label: 'Open Resolution Milestones', value: '2 Due July', status: 'On Track' },
      { label: 'Automated Risk Analytics', value: 'Roadmap Phase 3', status: 'Planned Architecture' },
    ],
  },
];

export const EXP_COMMUNITY_STORIES: ExpCommunityStory[] = [
  {
    id: 'story-nairobi-chama',
    scene: 'nairobi-chama',
    featured: true,
    tag: 'Illustrative Scenario · Chama & Diaspora',
    location: 'Nairobi & Diaspora (UK / US / KE)',
    title: 'Nairobi & Diaspora Chama Keeping 32 Members Synchronised Across Time Zones',
    scenario:
      'In this illustrative scenario, a 32-member family-and-friends investment chama spans Nairobi, London, and Atlanta. Instead of losing M-Pesa screenshots and meeting resolutions inside long chat threads, members declare Paybill/EFT references, vote via secret ballot windows in EAT, and read locked 13-section minutes.',
    outcomeNote: 'Illustrative scenario demonstrating Money + Governance + Financial Passport parity (not an actual customer testimonial).',
    pillarsUsed: ['Money', 'Trust', 'Community'],
    classification: 'Demonstrated Concept',
  },
  {
    id: 'story-kiambu-welfare',
    scene: 'kiambu-welfare',
    tag: 'Illustrative Scenario · Welfare Group',
    location: 'Kiambu & Eastlands',
    title: 'Kiambu Household Welfare Coordinating Medical & Bereavement Support With Dignity',
    scenario:
      'Sensitive medical hardship intake is routed privately to vetted Welfare Officers while the broader circle sees only aggregate benevolent fund readiness—protecting household privacy.',
    outcomeNote: 'Demonstrative workflow for Private Welfare Intake & Redacted Notifications.',
    pillarsUsed: ['Community', 'Trust'],
    classification: 'Demonstrated Concept',
  },
  {
    id: 'story-westlands-club',
    scene: 'westlands-club',
    tag: 'Illustrative Scenario · Investment Club',
    location: 'Westlands & Kilimani, Nairobi',
    title: 'Westlands Investment Club Bridging Land Due Diligence Votes Into Tracked Projects',
    scenario:
      'Capital expenditures above KES 500,000 trigger mandatory secret ballots; once passed, the resolution bridges straight into Circle Goals & Projects with valuation milestones and evidence attachments.',
    outcomeNote: 'Demonstrative workflow for Secret Ballots & Resolution-to-Project Bridge.',
    pillarsUsed: ['Trust', 'Opportunity', 'Money'],
    classification: 'Demonstrated Concept',
  },
  {
    id: 'story-kisumu-association',
    scene: 'kisumu-association',
    tag: 'Illustrative Scenario · Professional Association',
    location: 'Kisumu Lakeside Chapter',
    title: 'Kisumu Professional Association Running Independent Officer Elections & Mentorship',
    scenario:
      'An independent Election Admin vets candidate standing before ballots open, publishes aggregate tallies, logs the separate Appointment Record, and connects senior mentors with junior practitioners.',
    outcomeNote: 'Demonstrative workflow for Ceremonial Elections & Skills Exchange.',
    pillarsUsed: ['Trust', 'Opportunity'],
    classification: 'Demonstrated Concept',
  },
  {
    id: 'story-nakuru-agri',
    scene: 'nakuru-agri',
    tag: 'Illustrative Scenario · Agribusiness Cooperative',
    location: 'Nakuru & Rift Valley',
    title: 'Nakuru Agribusiness Cooperative Coordinating Cold-Chain Buying & Harvest Milestones',
    scenario:
      'Smallholder farmers and salaried co-investors pool greenhouse input orders, reconcile seasonal remittances transparently, and track cold-storage installation milestones.',
    outcomeNote: 'Demonstrative workflow for Collective Buying & Project Milestones.',
    pillarsUsed: ['Opportunity', 'Money'],
    classification: 'Demonstrated Concept',
  },
];

export const EXP_AUDIENCES: ExpAudience[] = [
  {
    slug: 'chamas',
    shortTitle: 'Chamas & Table Banking',
    title: 'Chamas & Table Banking Groups',
    tagline: 'Replace scattered spreadsheets and chat screenshots with calm, transparent records.',
    painPoint:
      'Treasurers burn hours reconciling M-Pesa screenshots every month while members struggle to verify balances, loan guarantors, or what was decided two meetings ago.',
    howMyCircleHelps:
      'Every member submits external Paybill or bank references in seconds; Treasurers reconcile with a clear audit cue, and every sitting generates structured minutes and trackable resolutions.',
    outcomes: [
      'Non-custodial M-Pesa & Bank EFT declaration ledger',
      'Clear member loan & guarantor visibility',
      'Permanent meeting minutes and quorum logs',
    ],
    recommendedPillars: ['Money', 'Community', 'Trust'],
    classification: 'Confirmed Direction',
  },
  {
    slug: 'investment-clubs',
    shortTitle: 'Investment Clubs',
    title: 'Investment Clubs & Land Syndicates',
    tagline: 'Institutional-grade governance and due-diligence accountability for collective capital.',
    painPoint:
      'High-stakes capital calls and land purchases stall when proposals mutate informally or members hesitate to vote candidly in public chats.',
    howMyCircleHelps:
      'Enforce secret ballots above configurable KES thresholds, version proposal revisions transparently, and convert passed motions directly into milestone-tracked projects.',
    outcomes: [
      'Configurable secret ballot thresholds (e.g., > KES 500,000)',
      'Proposal revision history & moderated deliberation',
      'One-click Resolution → Project milestone bridge',
    ],
    recommendedPillars: ['Trust', 'Money', 'Opportunity'],
    classification: 'Confirmed Direction',
  },
  {
    slug: 'welfare-groups',
    shortTitle: 'Welfare Groups',
    title: 'Family & Neighbourhood Welfare Groups',
    tagline: 'Fast solidarity coordination with strict privacy for households in hardship.',
    painPoint:
      'Medical and bereavement pleas often leak across open messaging groups, eroding member dignity while creating uncertainty around benevolent fund balances.',
    howMyCircleHelps:
      'Private Welfare Intake isolates sensitive requests to vetted Welfare Officers only, while aggregate fund readiness and transparent levy reconciliation keep trust high.',
    outcomes: [
      'Confidential welfare desk isolated from general feeds',
      'Redacted zero-leakage inbox & notification previews',
      'Voluntary neutral mediation for respectful dispute care',
    ],
    recommendedPillars: ['Community', 'Money', 'Trust'],
    classification: 'Confirmed Direction',
  },
  {
    slug: 'associations',
    shortTitle: 'Professional Associations',
    title: 'Professional & Alumni Associations',
    tagline: 'Clean elections, active chapters, and structured mentorship for growing networks.',
    painPoint:
      'Officer transitions lose institutional memory, AGM elections feel ad-hoc, and members struggle to discover peer expertise or tender partnerships.',
    howMyCircleHelps:
      'Separate Election Admin controls candidate vetting, secret ballots, and official appointment records while Skills Exchange and Opportunities unlock member value year-round.',
    outcomes: [
      'Independent Election Admin workflow & separate Appointment Records',
      'Searchable Skills Exchange & structured mentorship requests',
      'Curated institutional tenders and partnership briefs',
    ],
    recommendedPillars: ['Trust', 'Opportunity', 'Community'],
    classification: 'Demonstrated Concept',
  },
  {
    slug: 'cooperatives',
    shortTitle: 'Established Orgs & Co-ops',
    title: 'Established Organisations & Cooperatives',
    tagline: 'Multi-committee governance, archived read-only preservation, and auditable charters.',
    painPoint:
      'Mature cooperatives and community organisations need strict separation between Chair, Secretary, Treasurer, and Election Committee alongside permanent historical records.',
    howMyCircleHelps:
      'Granular officer permissions, versioned Governance Rules with historical audit trails, and immutable archived circle preservation protect institutional continuity.',
    outcomes: [
      '10-permission officer matrix separating Chair, Secretary, Treasurer & Election Admin',
      'Versioned governance charters with complete historical rule archive',
      'Read-only archived circle preservation for completed cohorts',
    ],
    recommendedPillars: ['Trust', 'Intelligence', 'Money'],
    classification: 'Planned Architecture',
  },
];

export const EXP_HOW_STAGES: ExpHowStage[] = [
  {
    num: '01',
    id: 'enter',
    title: 'Enter MyCircle',
    subtitle: 'One trusted personal identity across every circle you join',
    description:
      'Create a single member profile with privacy toggles you control—no duplicate accounts for your chama, investment syndicate, and family welfare group.',
    deliverables: ['Unified Member Home', 'Granular Directory Privacy Controls', 'Portable Financial Passport'],
    previewHeader: 'Stage 01 · Identity & Privacy Setup',
    previewLines: [
      { label: 'Member Identity', value: 'Single unified profile across circles' },
      { label: 'Phone / Email Visibility', value: 'Member-controlled toggle per field' },
      { label: 'Passport Sharing', value: 'Revocable token · Category scoped' },
    ],
    classification: 'Confirmed Direction',
  },
  {
    num: '02',
    id: 'connect',
    title: 'Connect',
    subtitle: 'Join verified circles via invite or public directory discovery',
    description:
      'Explore public circle profiles in /discover, request an introduction to private invite-only groups through a calm Privacy Gate, or accept direct officer invitations.',
    deliverables: ['Public Circle Profiles', 'Private Circle Privacy Gate', 'Pending Invitation Queue'],
    previewHeader: 'Stage 02 · Discovery & Onboarding',
    previewLines: [
      { label: 'Public Discovery', value: 'Inspect cadence, rules & focus before applying' },
      { label: 'Private Circles', value: 'Protected profile · Invite code or intro request' },
      { label: 'Onboarding Check', value: 'Secretary notice & initial charter acceptance' },
    ],
    classification: 'Demonstrated Concept',
  },
  {
    num: '03',
    id: 'organise',
    title: 'Organise',
    subtitle: 'Run meetings, ledgers, and welfare care under explicit circle rules',
    description:
      'Configure your circle’s quorum %, notice period, and secret-ballot threshold. Declare external M-Pesa/Bank payments cleanly and keep welfare intake confidential.',
    deliverables: ['Versioned Governance Rules', 'Non-Custodial Declaration Ledger', 'Confidential Welfare Desk'],
    previewHeader: 'Stage 03 · Structured Operations',
    previewLines: [
      { label: 'Active Charter', value: 'Quorum 60% · 14d Notice · Secret Ballot > KES 500K' },
      { label: 'Financial Flow', value: 'Member declares ref → Treasurer reconciles' },
      { label: 'Care Protocol', value: 'Welfare cases restricted to Welfare Officers' },
    ],
    classification: 'Confirmed Direction',
  },
  {
    num: '04',
    id: 'collaborate',
    title: 'Collaborate',
    subtitle: 'Deliberate calmly, vote securely, and seal official records',
    description:
      'Move proposals cleanly from Draft to Open Discussion to Binding Vote, run vetted officer elections, and lock 13-section minutes permanently once ratified.',
    deliverables: ['Proposal Revision & Moderation', '5-Part Secret Ballot Lifecycle', 'Immutable 13-Section Minutes'],
    previewHeader: 'Stage 04 · Spec 04 Governance Suite',
    previewLines: [
      { label: 'Roll Call & Quorum', value: 'Live verified check-in against eligible voters' },
      { label: 'Ballot Secrecy', value: 'Non-identifying receipt decoupled from option' },
      { label: 'Minutes Lock', value: 'Permanent seal + append-only Formal Amendments' },
    ],
    classification: 'Demonstrated Concept',
  },
  {
    num: '05',
    id: 'progress',
    title: 'Progress',
    subtitle: 'Bridge passed resolutions into milestones, tenders, and lasting standing',
    description:
      'Every adopted resolution turns into tracked project milestones, unlocks cross-circle opportunities and skills exchange, and builds a verifiable Financial Passport.',
    deliverables: ['Resolution → Project Bridge', 'Opportunities & Skills Exchange', 'Verifiable Standing History'],
    previewHeader: 'Stage 05 · Collective Progress',
    previewLines: [
      { label: 'Execution Bridge', value: 'Passed RES-KBC-011 linked live to Project milestones' },
      { label: 'Growth Layer', value: 'Curated tenders, collective buying & peer mentorship' },
      { label: 'Institutional Memory', value: 'Archived circles remain inspectable forever' },
    ],
    classification: 'Demonstrated Concept',
  },
];

export const EXP_EXPLORE_ITEMS: ExpExploreItem[] = [
  {
    id: 'exp-1',
    category: 'Shared Projects',
    title: 'Ruiru Block 4 Residential Infill & Perimeter Survey',
    circleHost: 'Kilimani Builders Collective',
    location: 'Ruiru, Kiambu',
    summary: 'Joint land due diligence, Ardhisasa title verification, and licensed valuation pack bridged from Resolution RES-KBC-011.',
    valueHint: 'KES 4.8M Stage II',
    classification: 'Demonstrated Concept',
  },
  {
    id: 'exp-2',
    category: 'Shared Projects',
    title: 'Rift Valley Solar Cold-Room Cooperative Installation',
    circleHost: 'Rift Valley Agri Cooperative',
    location: 'Naivasha & Nakuru',
    summary: 'Shared 12-tonne off-grid produce cooling hub reducing post-harvest loss for 48 member farms.',
    valueHint: 'KES 3.2M Co-Funded',
    classification: 'Demonstrated Concept',
  },
  {
    id: 'exp-3',
    category: 'Opportunities',
    title: 'County Peri-Urban Borehole & Solar Pumping Tender Brief',
    circleHost: 'Nairobi Engineering & Build Network',
    location: 'Kiambu & Machakos',
    summary: 'Consortium bid opportunity open to NCA-registered member contractors and quantity surveyors.',
    valueHint: 'KES 11.5M Est. Bid',
    classification: 'Demonstrated Concept',
  },
  {
    id: 'exp-4',
    category: 'Opportunities',
    title: 'East African Climate-Smart Agribusiness Matching Grant',
    circleHost: 'Kenya Cooperative Advisory Desk',
    location: 'National (Kenya)',
    summary: '40% matching grant for registered agricultural cooperatives demonstrating 12+ months of audited meeting & contribution records.',
    valueHint: 'Up to KES 2.5M Grant',
    classification: 'Demonstrated Concept',
  },
  {
    id: 'exp-5',
    category: 'Skills Exchange',
    title: 'Quantity Surveying & Bill of Quantities Peer Audit',
    circleHost: 'Kilimani Builders Collective',
    location: 'Nairobi / Hybrid',
    summary: 'Senior QS practitioners reviewing contractor BoQs in exchange for legal conveyance or tax compliance clinics.',
    valueHint: 'Peer Exchange',
    classification: 'Demonstrated Concept',
  },
  {
    id: 'exp-6',
    category: 'Skills Exchange',
    title: 'Chama Constitution & AGM Governance Mentorship',
    circleHost: 'Mombasa Coastal Mentors',
    location: 'Mombasa / Remote',
    summary: 'Experienced secretaries and governance leads guiding newer groups through quorum thresholds and conflict-free minute taking.',
    valueHint: 'Mentorship Track',
    classification: 'Demonstrated Concept',
  },
  {
    id: 'exp-7',
    category: 'Services & Collective Buying',
    title: 'Bulk Cement, Steel & Waterproofing Group Procurement',
    circleHost: 'Nairobi Builders Buying Pool',
    location: 'Nairobi Metro',
    summary: 'Aggregated quarterly material orders across three active construction chamas negotiating factory-direct pricing.',
    valueHint: '8–12% Volume Saving',
    classification: 'Planned Architecture',
  },
  {
    id: 'exp-8',
    category: 'Services & Collective Buying',
    title: 'Vetted Conveyancing & Independent Valuation Panel',
    circleHost: 'Cross-Circle Trust Directory',
    location: 'Kenya-Wide',
    summary: 'Shared roster of licensed advocates and land valuers with transparent member-reviewed fee schedules.',
    valueHint: 'Standardised Retainer',
    classification: 'Policy Approval Pending',
  },
];

export const EXP_DEMO_CIRCLES: ExpDemoCircle[] = [
  {
    slug: 'kilimani-builders-collective',
    name: 'Kilimani Builders Collective',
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
    governanceSummary: 'GOV-RULE-KBC-v2.1 · 60% quorum · Mandatory secret ballot above KES 500,000 · Immutable 13-section minutes.',
    highlights: ['Rule Set GOV-RULE-KBC-v2.1', '60% Quorum Threshold', '2 Active Land Parcels'],
    rulesSummary: [
      'Non-custodial external Paybill & Bank EFT recording with Treasurer reconciliation.',
      'Secret ballot mandatory for capital expenditure above KES 500,000.',
      'Minutes lock upon Secretary & Chair finalisation; corrections require a Formal Amendment.',
    ],
    liveWorkspaceCircleId: 'kbc',
    accentHue: 'forest',
    classification: 'Demonstrated Concept',
  },
  {
    slug: 'rift-valley-agri-cooperative',
    name: 'Rift Valley Agri Cooperative',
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
    classification: 'Demonstrated Concept',
  },
  {
    slug: 'mombasa-coastal-mentors',
    name: 'Mombasa Coastal Mentors',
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
    classification: 'Demonstrated Concept',
  },
  {
    slug: 'karen-equity-partners',
    name: 'Karen Equity Partners',
    category: 'Investment Club',
    region: 'Karen, Nairobi',
    memberCount: 16,
    foundedYear: 2018,
    privacy: 'Private / Invite-Only',
    monthlyContributionKES: 75000,
    meetingCadence: 'Quarterly Board & Monthly Review',
    tagline: 'Private long-horizon commercial real estate & private credit syndicate.',
    description:
      'An invite-only syndicate operating behind a Privacy Gate. Financial details, member rosters, and active deal memos remain strictly confidential to verified members.',
    governanceSummary: 'Private Charter · 70% special majority for capital calls · Invite-only admission.',
    highlights: ['Private Privacy Gate', 'Invite-Only Admission', '70% Special Majority'],
    rulesSummary: [
      'Admission requires sponsorship by two existing partners and unanimous committee review.',
      'All public profile fields are minimised to protect member confidentiality.',
    ],
    accentHue: 'forest',
    classification: 'Demonstrated Concept',
  },
  {
    slug: 'upendo-family-welfare',
    name: 'Upendo Family Welfare',
    category: 'Welfare Group',
    region: 'Kiambu & Nairobi',
    memberCount: 54,
    foundedYear: 2017,
    privacy: 'Private / Invite-Only',
    monthlyContributionKES: 3000,
    meetingCadence: '2nd Sunday monthly · 15:00 EAT',
    tagline: 'Private extended-family solidarity, dignified bereavement support, and education care.',
    description:
      'Protected family welfare circle coordinating rapid household support with strictly private intake desks and zero public exposure of member requests.',
    governanceSummary: 'Private Family Charter · Welfare Officer isolation · Zero-leakage notifications.',
    highlights: ['Private Family Gate', 'Confidential Welfare Desk', '54 Households'],
    rulesSummary: [
      'Sensitive medical or bereavement requests are accessible strictly to designated Welfare Officers.',
      'Invitation codes are issued directly by the Family Secretary.',
    ],
    liveWorkspaceCircleId: 'uwg',
    accentHue: 'amber',
    classification: 'Demonstrated Concept',
  },
  {
    slug: 'umoja-progressive-chama',
    name: 'Umoja Progressive Chama',
    category: 'Chama',
    region: 'Umoja & Eastlands, Nairobi',
    memberCount: 42,
    foundedYear: 2019,
    privacy: 'Public Profile',
    monthlyContributionKES: 3500,
    meetingCadence: '2nd Sunday monthly · 14:30 EAT',
    tagline: 'Dignified family solidarity, confidential welfare care, and disciplined table savings.',
    description:
      'Umoja Progressive Chama (connected to the live Umoja Welfare Group demo workspace) blends disciplined monthly savings with a confidential hardship care desk and neutral mediation.',
    governanceSummary: 'GOV-RULE-UWG-v1.4 · 55% quorum · Confidential welfare intake · Voluntary mediation.',
    highlights: ['Live Workspace Connected', 'Confidential Welfare Desk', '42 Active Households'],
    rulesSummary: [
      'Welfare requests never appear on general feeds or notification banners.',
      'External M-Pesa contributions reconciled monthly with transparent member standing.',
    ],
    liveWorkspaceCircleId: 'uwg',
    accentHue: 'amber',
    classification: 'Demonstrated Concept',
  },
];

export const EXP_TRUST_PILLARS: ExpTrustPillar[] = [
  {
    id: 'non-custodial',
    title: 'Non-Custodial Financial Architecture',
    summary: 'MyCircle never holds, pools, or moves member funds.',
    detail: 'All money remains in your circle’s existing bank account, SACCO, or M-Pesa Paybill. MyCircle provides structured declaration, reconciliation, and transparent standing ledgers.',
    classification: 'Confirmed Direction',
  },
  {
    id: 'rbac-separation',
    title: 'Officer Separation of Duties',
    summary: 'Distinct scopes for Chairperson, Secretary, Treasurer, Welfare Officer & Election Admin.',
    detail: 'Demonstrated in this frontend with a 10-permission client guard matrix; production deployment enforces authenticated server-side RBAC policies.',
    classification: 'Planned Architecture',
  },
  {
    id: 'secret-ballot',
    title: 'Secret Ballot Integrity & Non-Identifying Receipts',
    summary: 'Confirm participation without ever exposing how a member voted.',
    detail: 'Client POC demonstrates eligibility checks, duplicate lock, and decoupled receipts. Production requires split-custody server ballot boxes and verifiable tally audits.',
    classification: 'Demonstrated Concept',
  },
  {
    id: 'immutable-minutes',
    title: 'Immutable Minutes & Formal Amendments',
    summary: 'Once finalised, official meeting records cannot be silently rewritten.',
    detail: 'Finalised 13-section minutes lock permanently; any subsequent clarification is appended transparently as a timestamped Formal Amendment.',
    classification: 'Confirmed Direction',
  },
  {
    id: 'welfare-privacy',
    title: 'Confidential Welfare Isolation',
    summary: 'Sensitive hardship requests stay strictly between requester and Welfare Officers.',
    detail: 'Zero-leakage inbox previews prevent medical or bereavement specifics from surfacing on lock screens or group timelines.',
    classification: 'Confirmed Direction',
  },
  {
    id: 'passport-consent',
    title: 'Consent-Driven Financial Passport',
    summary: 'Members choose exactly which standing categories to share—and can revoke instantly.',
    detail: 'No third party can view member history without an active scoped share token issued and revocable by the member.',
    classification: 'Confirmed Direction',
  },
  {
    id: 'kenya-dpa',
    title: 'Kenya Data Protection Act Alignment',
    summary: 'Data minimisation, purpose limitation, and member export/deletion pathways.',
    detail: 'Designed around ODPC principles for lawful processing and explicit consent; formal registration and legal review precede public launch.',
    classification: 'Policy Approval Pending',
  },
  {
    id: 'audit-logs',
    title: 'Tamper-Resistant Governance Audit Trails',
    summary: 'Every quorum verification, rule update, and closure leaves an auditable trace.',
    detail: 'This demo illustrates local append-only audit events in browser storage; production deployment uses server-signed WORM audit storage.',
    classification: 'Planned Architecture',
  },
];

export const EXP_CREDIBILITY_PHASES: ExpCredibilityPhase[] = [
  {
    phase: 'Phase 1 · Active Now',
    title: 'Interactive Frontend Prototype & Governance Specification',
    status: 'Demonstrated Concept',
    summary:
      'Complete clickable Public Experience, Member Workspace, and Spec 04 Governance Suite running locally in the browser with Reference & Demonstration Data so Kenyan circles can test workflows before backend buildout.',
  },
  {
    phase: 'Phase 2 · Pilot Architecture',
    title: 'Server-Verified Backend, Authenticated RBAC & Tamper-Resistant Logs',
    status: 'Planned Architecture',
    summary:
      'Authoritative server-side APIs, database-enforced RBAC, verified bank/Paybill statement ingestion adapters, split-custody secret ballot service, and WORM audit logging for closed Kenyan pilot circles.',
  },
  {
    phase: 'Phase 3 · Regulatory & Ecosystem Scale',
    title: 'ODPC Registration, Partner Verification & Institutional Bridges',
    status: 'Policy Approval Pending',
    summary:
      'Formal legal/regulatory sign-off, vetted service directories, cross-circle collective procurement agreements, and optional institutional Financial Passport verifiers.',
  },
];

export const EXP_HELP_ARTICLES: ExpHelpArticle[] = [
  {
    id: 'guide-1',
    category: 'Getting Started',
    title: 'How to Navigate the Unified Public, Member & Governance Demo',
    readTime: '2 min read',
    summary: 'Use the collapsible top Demo Bar to switch personas, jump across workspaces, simulate system states, or launch Guided Journeys A–F.',
    steps: [
      'Click "Open Member Demo" in the header or expand the top Demo Bar to switch between Public Website, Member Workspace, and Governance Suite.',
      'Switch between the 5 Kenyan personas (Amina O., Brian K., Grace M., David N., Sarah W.) to test live role permissions.',
      'Use Guided Journeys (A–F) for step-by-step walkthroughs of key governance and member workflows.',
    ],
    classification: 'Demonstrated Concept',
  },
  {
    id: 'guide-2',
    category: 'Money & Custody',
    title: 'Why MyCircle Is Strictly Non-Custodial (External Paybill & Bank EFT)',
    readTime: '3 min read',
    summary: 'Understand how members declare external payments and how Treasurers reconcile them without MyCircle ever holding cash.',
    steps: [
      'Pay your contribution directly into your circle’s existing M-Pesa Paybill, Bank account, or SACCO.',
      'Log the transaction reference code inside Member Workspace → My Money or Circle Money (recorded as "Member-Submitted Pending").',
      'Switch persona to Treasurer Amina O. to reconcile pending entries against the circle statement.',
    ],
    classification: 'Confirmed Direction',
  },
  {
    id: 'guide-3',
    category: 'Governance & Voting',
    title: 'Understanding Secret Ballots, Quorum Guardrails & Receipts',
    readTime: '3 min read',
    summary: 'Learn how voter eligibility, duplicate prevention, and non-identifying receipts work in this prototype vs. production.',
    steps: [
      'Open Governance Suite → Votes & Elections and select an open Formal Binding Vote.',
      'Complete the 3-step Secret Ballot confirmation to receive a non-identifying receipt (SB-...) confirming participation without revealing your choice.',
      'Switch to Chairperson David N. or Election Admin Sarah W. to close and validate the vote against the constitutional quorum threshold.',
    ],
    classification: 'Demonstrated Concept',
  },
  {
    id: 'guide-4',
    category: 'Governance & Voting',
    title: 'Finalising 13-Section Official Minutes & Logging Formal Amendments',
    readTime: '2 min read',
    summary: 'See how official minutes lock permanently while supporting transparent, non-destructive clarifications.',
    steps: [
      'Switch persona to Secretary Grace M. or Chairperson David N. and open Governance Suite → Minutes.',
      'Edit any section of a Draft minutes record and click "Finalise & Lock Minutes" to seal it immutably.',
      'Once locked, direct edits are blocked; use "Log Formal Amendment" to append a timestamped clarification referencing a section number.',
    ],
    classification: 'Confirmed Direction',
  },
  {
    id: 'guide-5',
    category: 'Governance & Voting',
    title: 'Bridging Passed Resolutions Straight Into Circle Goals & Projects',
    readTime: '2 min read',
    summary: 'Connect formal decisions directly to execution milestones and audit evidence.',
    steps: [
      'Open Governance Suite → Resolutions and review completion criteria on a passed resolution (e.g., RES-KBC-011).',
      'Check off completed criteria and attach verification evidence files.',
      'Click "Create Linked Project" to publish the resolution live inside Member Circle Workspace → Goals & Projects.',
    ],
    classification: 'Demonstrated Concept',
  },
  {
    id: 'guide-6',
    category: 'Privacy & Welfare',
    title: 'Private Welfare Intake & Zero-Leakage Inbox Notifications',
    readTime: '2 min read',
    summary: 'How sensitive household medical or bereavement requests stay protected from group feeds.',
    steps: [
      'Open Circle Workspace → Welfare Desk to submit a confidential request—only you and designated Welfare Officers can inspect details.',
      'Visit Member Workspace → Inbox to test Privacy Shield previews that hide sensitive copy until explicitly revealed.',
      'Switch to Welfare Officer Grace M. to review and update private intake status.',
    ],
    classification: 'Confirmed Direction',
  },
  {
    id: 'guide-7',
    category: 'Privacy & Welfare',
    title: 'Controlling Your Portable Financial Passport & Revoking Shares',
    readTime: '2 min read',
    summary: 'Choose exactly which standing categories appear on your passport and revoke recipient tokens anytime.',
    steps: [
      'Open Member Workspace → Financial Passport and toggle Contributions, Loan Standing, Attendance, or Officer Roles live.',
      'Generate a time-bound verification share token for a specific recipient and purpose.',
      'Click "Revoke Immediately" at any time to invalidate an active share token.',
    ],
    classification: 'Confirmed Direction',
  },
];

export const EXP_HELP_FAQS: ExpHelpFaq[] = [
  {
    id: 'faq-1',
    question: 'Does MyCircle hold, collect, or transfer our chama’s money?',
    answer:
      'No. MyCircle is strictly non-custodial. Your group keeps its existing bank account, SACCO account, or M-Pesa Paybill. MyCircle tracks declarations, Treasurer reconciliations, loan schedules, and standing clarity without touching member deposits.',
    classification: 'Confirmed Direction',
  },
  {
    id: 'faq-2',
    question: 'Are the Kenyan community stories on the homepage actual customer testimonials?',
    answer:
      'No. Every community story and demo circle in this prototype is explicitly labeled as an Illustrative Scenario (Reference & Demonstration Data) showing how Kenyan chamas, investment clubs, welfare groups, and cooperatives can use MyCircle workflows.',
    classification: 'Demonstrated Concept',
  },
  {
    id: 'faq-3',
    question: 'Can officers see how individual members voted in a secret ballot?',
    answer:
      'No. Formal secret ballots decouple participation receipts from chosen options—officers and audit logs see verified turnout and aggregate totals only. In this browser prototype the flow is simulated locally; production deployments require split-custody server ballot services.',
    classification: 'Demonstrated Concept',
  },
  {
    id: 'faq-4',
    question: 'What happens if a circle switches to Archived Read-Only mode?',
    answer:
      'All write actions (contributions, ballots, edits, and officer changes) lock automatically, while historical meetings, decisions, finalised minutes, and ledgers remain permanently inspectable for institutional memory.',
    classification: 'Confirmed Direction',
  },
  {
    id: 'faq-5',
    question: 'Is my demo data saved if I refresh the browser?',
    answer:
      'Yes. Changes in this prototype persist locally in your browser via localStorage (key mycircle_unified_demo_v1) with automatic schema migration, and you can click "Reset Demo" in the top Demo Bar at any time to restore the initial seed state. Remember: local browser storage is for demonstration only, not authoritative production records.',
    classification: 'Demonstrated Concept',
  },
  {
    id: 'faq-6',
    question: 'How much will MyCircle cost once pilot circles launch?',
    answer:
      'Pricing tiers shown on /pricing are illustrative concepts subject to pilot feedback and formal policy sign-off. Founding community circles and welfare groups will always have an accessible entry tier.',
    classification: 'Policy Approval Pending',
  },
];
