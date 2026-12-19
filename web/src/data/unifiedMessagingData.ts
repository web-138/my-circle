export type UnifiedThreadCategory =
  | 'Personal'
  | 'Circle'
  | 'Business'
  | 'Opportunity'
  | 'Request';

export type DeliveryStatus = 'sent' | 'delivered' | 'read';

export interface MessageAttachment {
  id: string;
  name: string;
  type: 'image' | 'file';
  sizeLabel: string;
}

export interface SharedContentCard {
  id: string;
  kind: 'Post' | 'Reel' | 'Opportunity';
  title: string;
  subtitle: string;
}

export interface UnifiedMessage {
  id: string;
  senderName: string;
  isSelf: boolean;
  body: string;
  timestamp: string;
  status?: DeliveryStatus;
  attachments?: MessageAttachment[];
  sharedCard?: SharedContentCard;
}

export interface UnifiedThread {
  id: string;
  category: UnifiedThreadCategory;
  title: string;
  participantsLabel: string;
  unreadCount: number;
  lastTimestamp: string;
  confidential?: boolean;
  isRequest?: boolean;
  blocked?: boolean;
  reported?: boolean;
  authorizedOnly?: boolean;
  messages: UnifiedMessage[];
}

export const SHAREABLE_ITEMS: SharedContentCard[] = [
  {
    id: 'share-reel-ruiru',
    kind: 'Reel',
    title: 'Ruiru Phase II Land Beacon & Soil Survey Walkthrough',
    subtitle: 'Kilimani Builders Collective · 0:45 Reel',
  },
  {
    id: 'share-opp-solar',
    kind: 'Opportunity',
    title: 'Solar Borehole & Drip Irrigation EPC Tender (KES 4.2M)',
    subtitle: 'Rift Valley Agri Cooperative · Closes 28 Dec 2026',
  },
  {
    id: 'share-post-umoja',
    kind: 'Post',
    title: 'Umoja Welfare Group Receives Official Societies Act Certificate',
    subtitle: 'Registration Announcement · 68 Verified Members',
  },
];

export const INITIAL_UNIFIED_THREADS: UnifiedThread[] = [
  {
    id: 'ut-personal-1',
    category: 'Personal',
    title: 'Grace Mwangi (Secretary)',
    participantsLabel: 'Direct 1:1 · Kilimani Builders',
    unreadCount: 1,
    lastTimestamp: '2m ago',
    authorizedOnly: true,
    messages: [
      {
        id: 'm-p1',
        senderName: 'Grace Mwangi',
        isSelf: false,
        body: 'Hi! Could you confirm if the Ruiru surveyor annex is ready to attach to the 14-day sitting notice?',
        timestamp: '10:14 EAT',
      },
      {
        id: 'm-p2',
        senderName: 'You',
        isSelf: true,
        body: 'Yes, uploading the signed PDF now so it goes out with the formal agenda.',
        timestamp: '10:16 EAT',
        status: 'read',
        attachments: [
          { id: 'att-1', name: 'Ruiru_Survey_Annex_v2.pdf', type: 'file', sizeLabel: '1.4 MB' },
        ],
      },
    ],
  },
  {
    id: 'ut-circle-1',
    category: 'Circle',
    title: 'Kilimani Builders Collective · General Group',
    participantsLabel: '42 Circle Members · Group Chat',
    unreadCount: 1,
    lastTimestamp: '18m ago',
    authorizedOnly: true,
    messages: [
      {
        id: 'm-c1',
        senderName: 'David Njoroge (Chairperson)',
        isSelf: false,
        body: 'Reminder: Motion VOTE-KBC-014 closes Friday at 18:00 EAT. Quorum is currently at 71%.',
        timestamp: '09:50 EAT',
      },
      {
        id: 'm-c2',
        senderName: 'Brian Kamau (Treasurer)',
        isSelf: false,
        body: 'All December Paybill declarations submitted before 09:00 have been reconciled.',
        timestamp: '10:02 EAT',
      },
    ],
  },
  {
    id: 'ut-business-1',
    category: 'Business',
    title: 'Savannah Chama & Co-op Legal Advisory',
    participantsLabel: 'Business Enquiry · Verified Partner',
    unreadCount: 0,
    lastTimestamp: 'Yesterday',
    messages: [
      {
        id: 'm-b1',
        senderName: 'You',
        isSelf: true,
        body: 'We need a fixed-fee quote for reviewing our updated LLP constitution and land title search.',
        timestamp: 'Yesterday 15:20',
        status: 'delivered',
      },
      {
        id: 'm-b2',
        senderName: 'Savannah Legal Desk',
        isSelf: false,
        body: 'Thank you for reaching out! We have attached our 2026 Chama Conveyancing & Constitution schedule.',
        timestamp: 'Yesterday 16:05',
        attachments: [
          { id: 'att-2', name: 'Savannah_Chama_Fee_Schedule_2026.pdf', type: 'file', sizeLabel: '620 KB' },
        ],
      },
    ],
  },
  {
    id: 'ut-opp-1',
    category: 'Opportunity',
    title: 'Solar Borehole EPC Tender · Q&A',
    participantsLabel: 'Opportunity Thread · Rift Valley Agri Co-op',
    unreadCount: 0,
    lastTimestamp: '1h ago',
    messages: [
      {
        id: 'm-o1',
        senderName: 'Procurement Committee',
        isSelf: false,
        body: 'Site visit is scheduled for Tuesday 10:00 EAT in Rongai. Please share your NCA certificate in this thread.',
        timestamp: '09:15 EAT',
        sharedCard: SHAREABLE_ITEMS[1],
      },
    ],
  },
  {
    id: 'ut-req-1',
    category: 'Request',
    title: 'SunGrid Kenya · Bulk Solar Quote',
    participantsLabel: 'Message Request · External Business',
    unreadCount: 0,
    lastTimestamp: '3h ago',
    isRequest: true,
    messages: [
      {
        id: 'm-r1',
        senderName: 'SunGrid Sales Desk',
        isSelf: false,
        body: 'Hello! Saw your circle is active in Nairobi. Would your members like our 18% collective solar backup bundle brochure?',
        timestamp: '07:30 EAT',
      },
    ],
  },
];
