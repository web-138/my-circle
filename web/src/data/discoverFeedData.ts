import { ExpDemoCircle } from './publicExpData';

export type DiscoverItemType =
  | 'reel'
  | 'sponsored'
  | 'business'
  | 'opportunity'
  | 'community'
  | 'announcement';

export type DiscoverFilterCategory =
  | 'All'
  | 'Reels'
  | 'Communities'
  | 'Opportunities'
  | 'Businesses & Sponsored'
  | 'Achievements & Updates';

export interface DiscoverFeedItem {
  id: string;
  type: DiscoverItemType;
  title: string;
  subtitle: string;
  summary: string;
  categoryLabel: string;
  tags: string[];
  region: string;
  createdAt: string;
  isSponsored?: boolean;
  sponsorName?: string;
  durationSec?: number;
  videoUrl?: string;
  metrics?: string;
  ctaLabel: string;
  requiresAuthAction?: boolean;
  accentTone: 'forest' | 'amber' | 'neutral' | 'approved';
  profileDetails?: {
    established?: string;
    verificationStatus?: string;
    highlights: string[];
    contactNote?: string;
  };
}

export const DISCOVER_REELS: DiscoverFeedItem[] = [
  {
    id: 'reel-ruiru-site',
    type: 'reel',
    title: 'Ruiru Phase II Land Beacon & Soil Survey Walkthrough',
    subtitle: 'Kilimani Builders Collective · Chairperson Update',
    summary: '45-second field update showing beacon placement, borehole access road, and surveyor sign-off ahead of Motion VOTE-KBC-014.',
    categoryLabel: 'Reel · Site Update',
    tags: ['real-estate-land', 'chama-savings', 'community-projects'],
    region: 'Kiambu / Ruiru',
    createdAt: '2026-12-16',
    durationSec: 45,
    metrics: '1.4k views',
    ctaLabel: 'Watch Reel',
    accentTone: 'forest',
  },
  {
    id: 'reel-mpesa-reconcile',
    type: 'reel',
    title: 'How Our Treasurer Reconciles 60 Paybill Receipts in 5 Mins',
    subtitle: 'Umoja Welfare Group · Governance Tip',
    summary: 'A quick visual breakdown of 3-stage external statement matching with zero manual spreadsheet errors.',
    categoryLabel: 'Reel · Finance Tip',
    tags: ['chama-savings', 'welfare-support', 'mentorship-skills'],
    region: 'Nairobi',
    createdAt: '2026-12-15',
    durationSec: 38,
    metrics: '980 views',
    ctaLabel: 'Watch Reel',
    accentTone: 'amber',
  },
  {
    id: 'reel-rift-harvest',
    type: 'reel',
    title: 'Rift Valley Agri Co-op Cold-Chain Dispatch Day',
    subtitle: 'Rift Valley Agri Cooperative',
    summary: 'See how 34 smallholder members pooled cold-storage transport to cut post-harvest losses by 28%.',
    categoryLabel: 'Reel · Agribusiness',
    tags: ['agribusiness-coops', 'community-projects'],
    region: 'Nakuru',
    createdAt: '2026-12-14',
    durationSec: 52,
    metrics: '2.1k views',
    ctaLabel: 'Watch Reel',
    accentTone: 'approved',
  },
  {
    id: 'reel-coastal-mentors',
    type: 'reel',
    title: 'Mombasa Coastal Mentors Q4 Pitch & Grant Showcase',
    subtitle: 'Mombasa Coastal Mentors',
    summary: 'Highlights from 6 youth-led businesses pitching for collective seed mentorship and supplier intros.',
    categoryLabel: 'Reel · Mentorship',
    tags: ['mentorship-skills', 'tech-founders', 'investment-equity'],
    region: 'Mombasa',
    createdAt: '2026-12-13',
    durationSec: 31,
    metrics: '760 views',
    ctaLabel: 'Watch Reel',
    accentTone: 'forest',
  },
];

export const DISCOVER_MIXED_ITEMS: DiscoverFeedItem[] = [
  {
    id: 'ad-paybill-sync',
    type: 'sponsored',
    isSponsored: true,
    sponsorName: 'Safaricom Business Partner · KCB Treasury',
    title: 'Automated Chama Paybill & Bank Statement Exports',
    subtitle: 'Sponsored · Treasury Infrastructure',
    summary: 'Export verified daily M-Pesa Paybill and KCB Bank EFT statements formatted for 1-click MyCircle Treasurer reconciliation.',
    categoryLabel: 'Sponsored · Business',
    tags: ['chama-savings', 'investment-equity'],
    region: 'Kenya-wide',
    createdAt: '2026-12-16',
    metrics: 'Zero setup fee for registered circles',
    ctaLabel: 'View Business Profile',
    accentTone: 'amber',
    profileDetails: {
      established: '2018 · Regulated Banking Partner',
      verificationStatus: 'Verified Corporate Partner',
      highlights: [
        'CSV & PDF statement exports compatible with MyCircle 3-stage reconciliation',
        'Dedicated Chama relationship desk in Nairobi, Mombasa, and Kisumu',
        'Multi-signatory disbursement alerts for Chairperson & Treasurer',
      ],
      contactNote: 'Request a treasurer onboarding pack via verified business directory.',
    },
  },
  {
    id: 'opp-solar-tender',
    type: 'opportunity',
    title: 'Solar Borehole & Drip Irrigation EPC Tender (KES 4.2M)',
    subtitle: 'Tender · Rift Valley Agri Cooperative',
    summary: 'Open RFP for NCA-registered solar pumping contractors to equip a 14-acre cooperative irrigation block in Rongai.',
    categoryLabel: 'Opportunity · Tender',
    tags: ['agribusiness-coops', 'community-projects', 'real-estate-land'],
    region: 'Nakuru County',
    createdAt: '2026-12-16',
    metrics: 'Closes 28 Dec 2026',
    ctaLabel: 'Apply / Express Interest',
    requiresAuthAction: true,
    accentTone: 'forest',
  },
  {
    id: 'ann-umoja-registered',
    type: 'announcement',
    title: 'Umoja Welfare Group Receives Official Societies Act Certificate',
    subtitle: 'Registration Announcement · Umoja Welfare Group',
    summary: 'Following a 92% AGM quorum vote and constitution lock, Umoja Welfare Group is now formally registered with 68 active members.',
    categoryLabel: 'Registration Announcement',
    tags: ['welfare-support', 'chama-savings'],
    region: 'Kiambu / Nairobi',
    createdAt: '2026-12-15',
    metrics: '68 verified members · 100% minutes locked',
    ctaLabel: 'Read Announcement',
    accentTone: 'approved',
  },
  {
    id: 'biz-savannah-legal',
    type: 'business',
    title: 'Savannah Chama & Co-op Legal Advisory',
    subtitle: 'Business Profile · Governance & Land Conveyancing',
    summary: 'Specialists in chama constitutions, land title due diligence, investment club LLP registration, and AGM compliance audits.',
    categoryLabel: 'Business Profile',
    tags: ['real-estate-land', 'investment-equity', 'chama-savings'],
    region: 'Westlands, Nairobi',
    createdAt: '2026-12-15',
    metrics: '4.9★ · 42 circles served',
    ctaLabel: 'View Business Profile',
    accentTone: 'neutral',
    profileDetails: {
      established: '2019 · LSK Practicing Firm',
      verificationStatus: 'Verified MyCircle Business',
      highlights: [
        'Fixed-fee chama constitution drafting & Societies Act filings',
        'Independent land title search & escrow oversight for property circles',
        'Annual governance & minutes compliance review',
      ],
      contactNote: 'Sign in to message directly or request a circle quote.',
    },
  },
  {
    id: 'opp-fintech-internship',
    type: 'opportunity',
    title: 'Junior Full-Stack & Data Analyst Internship (Paid)',
    subtitle: 'Internship · Nairobi Tech Founders Circle',
    summary: '6-month paid internship across 3 member-backed startups in Kilimani. Open to university finalists and bootcamp grads.',
    categoryLabel: 'Opportunity · Internship',
    tags: ['tech-founders', 'mentorship-skills'],
    region: 'Nairobi (Hybrid)',
    createdAt: '2026-12-14',
    metrics: 'KES 45,000/mo stipend',
    ctaLabel: 'Apply Now',
    requiresAuthAction: true,
    accentTone: 'forest',
  },
  {
    id: 'ann-kilimani-milestone',
    type: 'announcement',
    title: 'Kilimani Builders Collective Crosses KES 18.5M Reconciled Pool',
    subtitle: 'Community Achievement · Kilimani Builders Collective',
    summary: '12 consecutive months of 100% reconciled member contributions and zero unresolved governance disputes.',
    categoryLabel: 'Community Achievement',
    tags: ['real-estate-land', 'chama-savings', 'investment-equity'],
    region: 'Nairobi',
    createdAt: '2026-12-14',
    metrics: '12-month reconciliation streak',
    ctaLabel: 'Read Achievement',
    accentTone: 'approved',
  },
  {
    id: 'ad-solar-bulk',
    type: 'sponsored',
    isSponsored: true,
    sponsorName: 'SunGrid Kenya',
    title: 'Collective Solar Backup Bundles for Member Homes (18% Off)',
    subtitle: 'Sponsored · Collective Buying Offer',
    summary: 'Circles ordering 5+ hybrid inverter kits unlock wholesale pricing and 24-month warranty backed by local technicians.',
    categoryLabel: 'Sponsored · Collective Offer',
    tags: ['community-projects', 'real-estate-land'],
    region: 'Nairobi, Kisumu & Mombasa',
    createdAt: '2026-12-13',
    metrics: 'Min. 5 members per circle',
    ctaLabel: 'View Business Profile',
    accentTone: 'amber',
    profileDetails: {
      established: '2020 · EPRA Licensed Installer',
      verificationStatus: 'Verified Sponsored Partner',
      highlights: [
        '18% group discount when 5 or more circle members order together',
        '3kVA and 5kVA lithium backup packages with site assessment included',
        'Direct invoice split per member for transparent Treasurer tracking',
      ],
      contactNote: 'Available to verified circles across Kenya.',
    },
  },
  {
    id: 'opp-equity-partnership',
    type: 'opportunity',
    title: 'Co-Investment Partnership: Cold-Storage Logistics Hub',
    subtitle: 'Partnership · Karen Equity Partners',
    summary: 'Seeking 2 aligned investment circles to co-fund a refrigerated aggregation facility serving central Kenya exporters.',
    categoryLabel: 'Opportunity · Partnership',
    tags: ['investment-equity', 'agribusiness-coops'],
    region: 'Kiambu / Limuru',
    createdAt: '2026-12-12',
    metrics: 'Target ticket: KES 2.5M per circle',
    ctaLabel: 'Request Deal Memo',
    requiresAuthAction: true,
    accentTone: 'forest',
  },
  {
    id: 'opp-secretary-job',
    type: 'opportunity',
    title: 'Part-Time SACCO & Circle Governance Administrator',
    subtitle: 'Job · Coastal Cooperative Alliance',
    summary: 'Manage sitting notices, attendance registers, and statutory minute archiving across 4 partner cooperatives.',
    categoryLabel: 'Opportunity · Job',
    tags: ['mentorship-skills', 'chama-savings', 'welfare-support'],
    region: 'Mombasa / Remote',
    createdAt: '2026-12-11',
    metrics: 'KES 65,000/mo · Flexible hours',
    ctaLabel: 'Apply for Role',
    requiresAuthAction: true,
    accentTone: 'forest',
  },
];

export function mergeDiscoverFeed(liveCircles: ExpDemoCircle[]): DiscoverFeedItem[] {
  const communityItems: DiscoverFeedItem[] = liveCircles.map((c) => ({
    id: `community-${c.slug}`,
    type: 'community',
    title: c.name,
    subtitle: `Public Community · ${c.category}`,
    summary: c.tagline || c.description || 'Verified Kenyan community circle with transparent governance and shared goals.',
    categoryLabel: `Community · ${c.category}`,
    tags: [
      c.category.toLowerCase().includes('invest') ? 'investment-equity' : 'chama-savings',
      c.category.toLowerCase().includes('welfare') ? 'welfare-support' : 'community-projects',
    ],
    region: c.region || 'Kenya',
    createdAt: `${c.foundedYear || 2024}-01-01`,
    metrics: `${c.memberCount} members · ${c.region}`,
    ctaLabel: 'View Circle Profile',
    requiresAuthAction: true,
    accentTone: 'forest',
    profileDetails: {
      established: `Founded ${c.foundedYear || 2024}`,
      verificationStatus: 'Publicly Discoverable Circle',
      highlights: [
        `${c.memberCount} active members in ${c.region}`,
        `Category: ${c.category}`,
        'Transparent constitution, quorum-verified votes, and external ledger reconciliation',
      ],
      contactNote: 'Sign up or sign in to request an invitation from this circle’s Chairperson.',
    },
  }));

  // Interleave live communities with mixed feed items so every page has rich variety
  const merged: DiscoverFeedItem[] = [];
  const maxLen = Math.max(DISCOVER_MIXED_ITEMS.length, communityItems.length);
  for (let i = 0; i < maxLen; i++) {
    if (DISCOVER_MIXED_ITEMS[i]) merged.push(DISCOVER_MIXED_ITEMS[i]);
    if (communityItems[i]) merged.push(communityItems[i]);
  }
  return merged;
}

export function matchesDiscoverFilter(
  item: DiscoverFeedItem,
  filter: DiscoverFilterCategory,
): boolean {
  if (filter === 'All') return true;
  if (filter === 'Reels') return item.type === 'reel';
  if (filter === 'Communities') return item.type === 'community';
  if (filter === 'Opportunities') return item.type === 'opportunity';
  if (filter === 'Businesses & Sponsored')
    return item.type === 'business' || item.type === 'sponsored';
  if (filter === 'Achievements & Updates') return item.type === 'announcement';
  return true;
}

export function getSavedUserInterestIds(): string[] {
  try {
    const raw = window.localStorage.getItem('mycircle:progressive-onboarding:active');
    if (!raw) return [];
    const parsed = JSON.parse(raw) as { interests?: string[] };
    return Array.isArray(parsed.interests) ? parsed.interests : [];
  } catch {
    return [];
  }
}
