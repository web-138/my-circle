import React, { useCallback, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Building2,
  CheckCircle2,
  Download,
  FileCheck2,
  Lock,
  Menu,
  Plus,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Ticket,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useMobileShell } from '../../components/mobile/MobileShellContext';
import { AdminTab } from '../../types/mycircle';
import { createNestJsApiClient } from '../../services/repositories/nestJsClient';
import { MetricStrip, ModalDialog, StatusBadge } from '../../components/ui/Primitives';

type StaffRole = 'super_admin' | 'trust_safety_officer' | 'support_agent' | 'compliance_auditor' | 'unauthorized';

const ROLE_PERMISSIONS: Record<StaffRole, string[]> = {
  super_admin: ['*'],
  trust_safety_officer: ['circle.moderate', 'user.moderate', 'kyc.review', 'audit.read'],
  support_agent: ['ticket.manage', 'ticket.create', 'circle.read_meta', 'user.read_meta'],
  compliance_auditor: ['audit.read', 'audit.export'],
  unauthorized: [],
};

const ALL_STAFF_PERMS = [
  'circle.moderate',
  'circle.subscription',
  'circle.read_meta',
  'user.moderate',
  'user.read_meta',
  'staff.rbac',
  'kyc.review',
  'ticket.manage',
  'ticket.create',
  'audit.read',
  'audit.export',
  'outbox.retry',
];

function sanitizeCsvCell(val: unknown): string {
  let s = String(val ?? '');
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

function toneForStatus(s: string): 'approved' | 'warn' | 'danger' | 'info' | 'neutral' {
  if (['active', 'approved', 'resolved', 'dispatched'].includes(s)) return 'approved';
  if (['pending', 'open', 'in_progress', 'trialing', 'resubmission_requested'].includes(s)) return 'warn';
  if (['suspended', 'rejected', 'failed', 'locked', 'escalated', 'past_due', 'canceled'].includes(s)) return 'danger';
  return 'neutral';
}

const INITIAL_POC_DATA = {
  circles: [
    { id: 'c1', name: 'Kilimani Builders Collective', slug: 'kilimani-builders-collective', type: 'investment', visibility: 'discoverable', status: 'active', createdAt: '2026-11-10T09:00:00Z', _count: { memberships: 28 }, subscription: { tier: 'plus', memberLimit: 60, status: 'active' } },
    { id: 'c2', name: 'Umoja Welfare Group', slug: 'umoja-welfare-group', type: 'welfare', visibility: 'discoverable', status: 'active', createdAt: '2026-11-18T11:30:00Z', _count: { memberships: 42 }, subscription: { tier: 'free', memberLimit: 50, status: 'active' } },
    { id: 'c3', name: 'Karen Equity Partners', slug: 'karen-equity-partners', type: 'investment', visibility: 'private', status: 'active', createdAt: '2026-11-24T14:15:00Z', _count: { memberships: 16 }, subscription: { tier: 'pro', memberLimit: 100, status: 'active' } },
    { id: 'c4', name: 'Rift Valley Agri Cooperative', slug: 'rift-valley-agri-cooperative', type: 'professional', visibility: 'discoverable', status: 'active', createdAt: '2026-12-01T08:00:00Z', _count: { memberships: 48 }, subscription: { tier: 'enterprise', memberLimit: 250, status: 'trialing' } },
    { id: 'c5', name: 'Nairobi Tech Founders (Archived)', slug: 'nairobi-tech-founders', type: 'professional', visibility: 'private', status: 'archived', createdAt: '2026-10-02T10:00:00Z', _count: { memberships: 18 }, subscription: { tier: 'free', memberLimit: 25, status: 'canceled' } },
  ],
  users: [
    { id: 'u-admin', displayName: 'Platform Operations Lead', email: 'admin@mycircle.ke', status: 'active', platformRole: 'super_admin', staffPermissions: ['*'], passkeyEnrolled: true, _count: { memberships: 0 } },
    { id: 'u-trust', displayName: 'Wanjiku Mutua (T&S)', email: 'trust@mycircle.ke', status: 'active', platformRole: 'trust_safety_officer', staffPermissions: ROLE_PERMISSIONS.trust_safety_officer, passkeyEnrolled: true, _count: { memberships: 0 } },
    { id: 'u-support', displayName: 'Kevin Otieno (Support)', email: 'support@mycircle.ke', status: 'active', platformRole: 'support_agent', staffPermissions: ROLE_PERMISSIONS.support_agent, passkeyEnrolled: true, _count: { memberships: 0 } },
    { id: 'u-amina', displayName: 'Amina Ochieng', email: 'amina.ochieng@mycircle.ke', status: 'active', platformRole: null, staffPermissions: [], passkeyEnrolled: false, _count: { memberships: 3 } },
    { id: 'u-brian', displayName: 'Brian Kamau', email: 'brian.kamau@mycircle.ke', status: 'active', platformRole: null, staffPermissions: [], passkeyEnrolled: false, _count: { memberships: 3 } },
    { id: 'u-grace', displayName: 'Grace Mwangi', email: 'grace.mwangi@mycircle.ke', status: 'active', platformRole: null, staffPermissions: [], passkeyEnrolled: false, _count: { memberships: 3 } },
  ],
  verifications: [
    { id: 'vr-1', userId: 'u-brian', tier: 'tier_2_officer', status: 'pending', evidenceRef: 'SYNTH-ID-BRIAN-2026', county: 'Kiambu', ward: 'Ruiru', standing: 'Good Standing — KBC', reviewerNote: '', user: { displayName: 'Brian Kamau', email: 'brian.kamau@mycircle.ke' }, createdAt: '2026-12-14T10:15:00Z' },
    { id: 'vr-2', userId: 'u-grace', tier: 'tier_1_identity', status: 'pending', evidenceRef: 'SYNTH-ID-GRACE-2026', county: 'Nairobi', ward: 'Umoja II', standing: 'Secretary — UWG', reviewerNote: '', user: { displayName: 'Grace Mwangi', email: 'grace.mwangi@mycircle.ke' }, createdAt: '2026-12-14T09:40:00Z' },
    { id: 'vr-3', userId: 'u-amina', tier: 'tier_2_officer', status: 'approved', evidenceRef: 'SYNTH-ID-AMINA-2026', county: 'Nairobi', ward: 'Kilimani', standing: 'Verified Treasurer — KBC', reviewerNote: 'Synthetic ref matched.', user: { displayName: 'Amina Ochieng', email: 'amina.ochieng@mycircle.ke' }, createdAt: '2026-12-13T16:40:00Z' },
  ],
  tickets: [
    {
      id: 'tk-1', subject: 'M-Pesa Paybill CSV batch mismatch on row 14',
      description: 'Treasurer reports external Paybill reference KBC-88412 failed automatic matching during Q4 statement upload.',
      category: 'Statement Reconciliation', priority: 'high', status: 'open', circleId: 'c1', userId: 'u-amina',
      assignedToUserId: 'u-support', assignedTo: 'Kevin Otieno (Support)', slaDueAt: '2026-12-15T12:00:00Z', createdAt: '2026-12-14T09:10:00Z',
      notes: [{ author: 'System', time: '2026-12-14 09:10', body: 'Ticket created by Amina Ochieng (KBC).' }],
    },
    {
      id: 'tk-2', subject: 'Clarification on 13-section AGM minutes lock',
      description: 'Secretary needs confirmation on how to append a Formal Amendment after Chair & Secretary finalisation.',
      category: 'Minutes Lock Inquiry', priority: 'normal', status: 'in_progress', circleId: 'c2', userId: 'u-grace',
      assignedToUserId: 'u-support', assignedTo: 'Kevin Otieno (Support)', slaDueAt: '2026-12-16T17:00:00Z', createdAt: '2026-12-13T18:20:00Z',
      notes: [{ author: 'Kevin Otieno (Support)', time: '2026-12-14 08:30', body: 'Shared Spec 04 Formal Amendment workflow.' }],
    },
  ],
  auditLogs: [
    { id: 'aud-1', actorUserId: 'u-admin', action: 'admin.verification_reviewed', resourceType: 'verification_request', resourceId: 'vr-3', metadataJson: { before: { status: 'pending' }, after: { status: 'approved' }, tier: 'tier_2_officer' }, createdAt: '2026-12-14T08:00:00Z' },
  ],
  outbox: [
    { id: 'out-1', eventName: 'admin.verification_reviewed', payload: { requestId: 'vr-3', decision: 'approved' }, status: 'dispatched', createdAt: '2026-12-14T08:00:00Z' },
    { id: 'out-2', eventName: 'admin.notification_webhook', payload: { ticketId: 'tk-1', channel: 'email' }, status: 'failed', createdAt: '2026-12-14T09:11:00Z' },
    { id: 'out-3', eventName: 'admin.policy_sync', payload: { gate: 'OQ-013' }, status: 'pending', createdAt: '2026-12-14T10:05:00Z' },
  ],
};

export function AdminShell() {
  const { pushToast, setExperience } = useApp();
  const { menuOpen, setMenuOpen, setAdminTab: setTab, adminTab: tab } = useMobileShell();
  const [staffPersona, setStaffPersona] = useState<StaffRole>('super_admin');
  const [liveMode, setLiveMode] = useState(false);
  const [livePermissions, setLivePermissions] = useState<string[] | null>(null);
  const [currentStaffId, setCurrentStaffId] = useState('u-admin');
  const [liveOverview, setLiveOverview] = useState<Record<string, any> | null>(null);
  const [restrictedViews, setRestrictedViews] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState(false);

  const [circles, setCircles] = useState<any[]>(() => structuredClone(INITIAL_POC_DATA.circles));
  const [users, setUsers] = useState<any[]>(() => structuredClone(INITIAL_POC_DATA.users));
  const [verifications, setVerifications] = useState<any[]>(() => structuredClone(INITIAL_POC_DATA.verifications));
  const [tickets, setTickets] = useState<any[]>(() => structuredClone(INITIAL_POC_DATA.tickets));
  const [auditLogs, setAuditLogs] = useState<any[]>(() => structuredClone(INITIAL_POC_DATA.auditLogs));
  const [outbox, setOutbox] = useState<any[]>(() => structuredClone(INITIAL_POC_DATA.outbox));

  // Filters
  const [circleQ, setCircleQ] = useState('');
  const [circleStatus, setCircleStatus] = useState('all');
  const [userQ, setUserQ] = useState('');
  const [userScope, setUserScope] = useState('all');
  const [verifQ, setVerifQ] = useState('');
  const [verifStatus, setVerifStatus] = useState('all');
  const [ticketQ, setTicketQ] = useState('');
  const [ticketStatus, setTicketStatus] = useState('all');
  const [auditAction, setAuditAction] = useState('all');
  const [outboxStatus, setOutboxStatus] = useState('all');

  // Modals & Drawers
  const [drawer, setDrawer] = useState<{ kind: 'circle' | 'user' | 'kyc' | 'ticket'; id: string } | null>(null);
  const [modal, setModal] = useState<{ kind: 'circle-status' | 'circle-sub' | 'staff-role' | 'user-status' | 'new-ticket' | 'gate' | 'payload'; id?: string } | null>(null);
  const [formVal1, setFormVal1] = useState('');
  const [formVal2, setFormVal2] = useState('');
  const [formVal3, setFormVal3] = useState('');
  const [formReason, setFormReason] = useState('');
  const [formPerms, setFormPerms] = useState<string[]>([]);
  const [formError, setFormError] = useState('');

  // Drawer form states
  const [kycNote, setKycNote] = useState('');
  const [tkAssignee, setTkAssignee] = useState('');
  const [tkPrio, setTkPrio] = useState('normal');
  const [tkNote, setTkNote] = useState('');

  const effectivePermissions = useMemo(() => {
    if (liveMode && Array.isArray(livePermissions)) return livePermissions;
    return ROLE_PERMISSIONS[staffPersona] || [];
  }, [liveMode, livePermissions, staffPersona]);

  const can = useCallback(
    (action: string) => effectivePermissions.includes('*') || effectivePermissions.includes(action),
    [effectivePermissions],
  );

  const dualWriteOffline = useCallback(
    (action: string, resourceType: string, resourceId: string, eventName: string, metadataJson: Record<string, unknown>) => {
      const now = new Date().toISOString();
      setAuditLogs((prev) => [
        { id: `aud-${Date.now()}`, actorUserId: currentStaffId, action, resourceType, resourceId, metadataJson, createdAt: now },
        ...prev,
      ]);
      setOutbox((prev) => [
        { id: `out-${Date.now()}`, eventName, payload: { resourceType, resourceId, ...metadataJson }, status: 'pending', createdAt: now },
        ...prev,
      ]);
    },
    [currentStaffId],
  );

  const connectLiveApi = async () => {
    const client = createNestJsApiClient();
    if (!client) {
      pushToast('API Base URL Not Configured', 'Set VITE_API_BASE_URL in web/.env to connect.', 'warning');
      return;
    }
    setBusy(true);
    try {
      const results = await Promise.allSettled([
        client.getAdminMe(),
        client.getAdminOverview(),
        client.listAdminCircles(),
        client.listAdminUsers(),
        client.listAdminVerifications(),
        client.listAdminTickets(),
        client.listAdminAuditLogs(),
        client.listAdminOutbox(),
      ]);

      const [meRes, ovRes, cirRes, usrRes, verRes, tktRes, audRes, outRes] = results;
      if (meRes.status !== 'fulfilled') {
        setStaffPersona('unauthorized');
        setLivePermissions([]);
        pushToast('Platform Staff Authorization Required', 'Live access requires a verified platform staff identity.', 'warning');
        return;
      }

      const allowedRoles: StaffRole[] = [
        'super_admin',
        'trust_safety_officer',
        'support_agent',
        'compliance_auditor',
      ];
      const platformRole = meRes.value.platformRole;
      if (!platformRole || !allowedRoles.includes(platformRole as StaffRole)) {
        setStaffPersona('unauthorized');
        setLivePermissions([]);
        pushToast('Platform Staff Authorization Required', 'The API did not return a recognized staff role.', 'warning');
        return;
      }

      const restricted: Record<string, boolean> = {};
      if (cirRes.status === 'rejected') restricted.circles = true;
      if (usrRes.status === 'rejected') restricted.users = true;
      if (verRes.status === 'rejected') restricted.verifications = true;
      if (tktRes.status === 'rejected') restricted.support = true;
      if (audRes.status === 'rejected') restricted.audit = true;

      setLiveMode(true);
      setRestrictedViews(restricted);
      setLiveOverview(ovRes.status === 'fulfilled' ? ovRes.value : null);
      setCircles(cirRes.status === 'fulfilled' ? cirRes.value : []);
      setUsers(usrRes.status === 'fulfilled' ? usrRes.value : []);
      setVerifications(verRes.status === 'fulfilled' ? verRes.value : []);
      setTickets(tktRes.status === 'fulfilled' ? tktRes.value : []);
      setAuditLogs(audRes.status === 'fulfilled' ? audRes.value : []);
      setOutbox(outRes.status === 'fulfilled' ? outRes.value : []);

      setCurrentStaffId(meRes.value.id);
      setStaffPersona(platformRole as StaffRole);
      setLivePermissions(
        Array.isArray(meRes.value.staffPermissions)
          ? meRes.value.staffPermissions.filter((permission): permission is string => typeof permission === 'string')
          : [],
      );
      pushToast('Connected to Live Admin API', 'Platform Administration is synced with PostgreSQL.', 'success');
    } finally {
      setBusy(false);
    }
  };

  const disconnectLiveApi = () => {
    setLiveMode(false);
    setLivePermissions(null);
    setRestrictedViews({});
    setLiveOverview(null);
    setCurrentStaffId('u-admin');
    setStaffPersona('super_admin');
    setCircles(structuredClone(INITIAL_POC_DATA.circles));
    setUsers(structuredClone(INITIAL_POC_DATA.users));
    setVerifications(structuredClone(INITIAL_POC_DATA.verifications));
    setTickets(structuredClone(INITIAL_POC_DATA.tickets));
    setAuditLogs(structuredClone(INITIAL_POC_DATA.auditLogs));
    setOutbox(structuredClone(INITIAL_POC_DATA.outbox));
    pushToast('Returned to Offline POC Mode', 'Restored seeded demonstration data.', 'info');
  };

  const overview = useMemo(() => {
    if (liveMode && liveOverview) return liveOverview;
    return {
      users: { total: users.length, staff: users.filter((u) => Boolean(u.platformRole)).length },
      circles: {
        total: circles.length,
        active: circles.filter((c) => c.status === 'active').length,
        suspended: circles.filter((c) => c.status === 'suspended').length,
        archived: circles.filter((c) => c.status === 'archived').length,
      },
      queues: {
        pendingVerifications: verifications.filter((v) => v.status === 'pending').length,
        openTickets: tickets.filter((t) => ['open', 'in_progress', 'escalated'].includes(t.status)).length,
        pendingOutbox: outbox.filter((o) => o.status === 'pending').length,
        failedOutbox: outbox.filter((o) => o.status === 'failed').length,
      },
      complianceGates: {
        dpa2019Boundary: 'DPIA & Retention Drafted',
        cbkPaymentGate: 'OQ-013 Legal Sign-Off Pending',
      },
    };
  }, [liveMode, liveOverview, users, circles, verifications, tickets, outbox]);

  const filteredCircles = useMemo(
    () =>
      circles.filter((c) => {
        const q = circleQ.toLowerCase();
        return (!q || c.name.toLowerCase().includes(q) || c.slug.toLowerCase().includes(q)) && (circleStatus === 'all' || c.status === circleStatus);
      }),
    [circles, circleQ, circleStatus],
  );

  const filteredUsers = useMemo(
    () =>
      users.filter((u) => {
        const q = userQ.toLowerCase();
        const matchQ = !q || u.displayName.toLowerCase().includes(q) || (u.email || '').toLowerCase().includes(q);
        const matchScope =
          userScope === 'all' ||
          (userScope === 'staff' && Boolean(u.platformRole)) ||
          (userScope === 'member' && !u.platformRole);
        return matchQ && matchScope;
      }),
    [users, userQ, userScope],
  );

  const filteredVerifications = useMemo(
    () =>
      verifications.filter((v) => {
        const q = verifQ.toLowerCase();
        return (!q || (v.user?.displayName || '').toLowerCase().includes(q) || (v.evidenceRef || '').toLowerCase().includes(q)) && (verifStatus === 'all' || v.status === verifStatus);
      }),
    [verifications, verifQ, verifStatus],
  );

  const filteredTickets = useMemo(
    () =>
      tickets.filter((t) => {
        const q = ticketQ.toLowerCase();
        return (!q || (t.subject || '').toLowerCase().includes(q) || t.category.toLowerCase().includes(q)) && (ticketStatus === 'all' || t.status === ticketStatus);
      }),
    [tickets, ticketQ, ticketStatus],
  );

  const filteredAuditLogs = useMemo(
    () => auditLogs.filter((a) => auditAction === 'all' || a.action === auditAction),
    [auditLogs, auditAction],
  );

  const filteredOutbox = useMemo(
    () => outbox.filter((o) => outboxStatus === 'all' || o.status === outboxStatus),
    [outbox, outboxStatus],
  );

  const exportAudit = (format: 'csv' | 'json') => {
    if (!can('audit.export')) return;
    const content =
      format === 'csv'
        ? [
            ['id', 'actorUserId', 'action', 'resourceType', 'resourceId', 'metadataJson', 'createdAt'].join(','),
            ...filteredAuditLogs.map((r) =>
              [r.id, r.actorUserId, r.action, r.resourceType, r.resourceId, JSON.stringify(r.metadataJson || {}), r.createdAt]
                .map(sanitizeCsvCell)
                .join(','),
            ),
          ].join('\n')
        : JSON.stringify(filteredAuditLogs, null, 2);
    const blob = new Blob([content], { type: format === 'csv' ? 'text/csv' : 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mycircle-audit-logs.${format}`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    if (!liveMode) {
      dualWriteOffline('admin.audit_exported', 'audit_log', format, 'admin.audit_exported', { format, count: filteredAuditLogs.length });
    }
    pushToast(`Exported ${filteredAuditLogs.length} Audit Entries (${format.toUpperCase()})`, undefined, 'success');
  };

  const navItems: { id: AdminTab; label: string; count?: number }[] = [
    { id: 'overview', label: 'Overview & Health' },
    { id: 'circles', label: 'Circles & Plans', count: overview.circles.total },
    { id: 'users', label: 'Users & Staff RBAC', count: overview.users.total },
    { id: 'verifications', label: 'KYC Queue', count: overview.queues.pendingVerifications },
    { id: 'support', label: 'Support Desk', count: overview.queues.openTickets },
    { id: 'audit', label: 'Audit Log & Outbox', count: overview.queues.pendingOutbox + overview.queues.failedOutbox },
  ];

  const selectTab = (nextTab: AdminTab) => {
    setTab(nextTab);
    setMenuOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-ivory text-forest-ink">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-30 bg-forest-deep text-paper border-b border-amber/30">
        <div className="max-w-7xl mx-auto w-full px-3 sm:px-6 lg:px-8 min-h-16 py-2 sm:py-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open admin menu"
              className="lg:hidden p-2 -ml-2 rounded-lg text-paper hover:bg-paper/10"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="w-8 h-8 rounded-lg bg-ivory text-forest font-extrabold text-xs flex items-center justify-center">
              MC
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold leading-tight">MyCircle Platform Administration</p>
              <p className="truncate text-[11px] text-paper/70">DOM-023 · DEC-47 Staff RBAC</p>
            </div>
            <StatusBadge className="hidden sm:inline-flex" tone={liveMode ? 'approved' : 'amber'}>
              {liveMode ? 'Live PostgreSQL API' : 'Offline POC Mode'}
            </StatusBadge>
          </div>

          <div className="grid w-full grid-cols-2 gap-2 sm:w-auto sm:flex sm:items-center sm:gap-2.5">
            <select
              aria-label="Simulated Staff Persona"
              disabled={liveMode}
              value={staffPersona}
              onChange={(e) => {
                setStaffPersona(e.target.value as StaffRole);
                pushToast('Staff Persona Switched', `Active role: ${e.target.value}`, 'info');
              }}
              className="min-w-0 px-2 py-1.5 rounded-lg bg-paper/10 border border-paper/25 text-[11px] font-semibold text-paper disabled:opacity-60 sm:px-3 sm:text-xs"
            >
              <option value="super_admin" className="text-forest-ink">Staff: super_admin</option>
              <option value="trust_safety_officer" className="text-forest-ink">Staff: trust_safety_officer</option>
              <option value="support_agent" className="text-forest-ink">Staff: support_agent</option>
              <option value="compliance_auditor" className="text-forest-ink">Staff: compliance_auditor (Read-Only)</option>
              <option value="unauthorized" className="text-forest-ink">Test: Unauthorized (Member Only)</option>
            </select>

            {liveMode ? (
              <button
                onClick={disconnectLiveApi}
                className="min-w-0 px-2 sm:px-3 py-1.5 rounded-lg bg-paper/10 border border-paper/25 text-xs font-semibold text-paper hover:bg-paper/20 cursor-pointer"
              >
                Disconnect API
              </button>
            ) : (
              <button
                onClick={connectLiveApi}
                disabled={busy}
                className="inline-flex min-w-0 items-center justify-center gap-1.5 px-2 sm:px-3 py-1.5 rounded-lg bg-amber text-forest-ink text-xs font-bold hover:bg-amber/90 cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${busy ? 'animate-spin' : ''}`} />
                Connect Live API
              </button>
            )}

            <button
              onClick={() => setExperience('member')}
              className="hidden min-w-0 px-2 sm:px-3 py-1.5 rounded-lg border border-paper/25 text-xs font-semibold text-paper/85 hover:text-paper cursor-pointer sm:inline-flex"
            >
              Member Workspace
            </button>
            <button
              onClick={() => setExperience('public')}
              className="hidden min-w-0 px-2 sm:px-3 py-1.5 rounded-lg border border-paper/25 text-xs font-semibold text-paper/85 hover:text-paper cursor-pointer sm:inline-flex"
            >
              Public Site
            </button>
          </div>
        </div>
      </header>

      {!liveMode && (
        <div
          role="note"
          className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-5"
          data-testid="admin-demo-boundary"
        >
          <div className="rounded-xl border border-amber/40 bg-amber-tint/55 px-4 py-3 text-xs text-forest-ink">
            Offline POC only: this screen uses synthetic records and browser-local actions. Live platform authority is granted only by the authenticated API and server-side staff RBAC.
          </div>
        </div>
      )}

      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Sidebar */}
        <aside className="hidden lg:col-span-3 lg:block space-y-1.5">
          {navItems.map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => selectTab(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                  active ? 'bg-forest text-paper' : 'bg-paper border border-forest/10 text-forest-ink hover:bg-ivory-warm'
                }`}
              >
                <span>{item.label}</span>
                {typeof item.count === 'number' && (
                  <span className={`text-xs px-2 py-0.5 rounded-full ${active ? 'bg-paper/20 text-paper' : 'bg-ivory-warm text-forest'}`}>
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}

          <div className="mt-4 p-3.5 rounded-xl bg-amber-tint border border-amber/35 text-xs text-forest-ink space-y-1">
            <p className="font-bold flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-amber-ink" />
              REQ-005 Boundary
            </p>
            <p className="text-forest-ink/75">
              Staff cannot access Circle member rosters, financial ledgers, welfare cases, or secret ballots.
            </p>
          </div>
        </aside>

        {/* Main Content */}
        <main className="lg:col-span-9 space-y-5">
          {staffPersona === 'unauthorized' ? (
            <div className="rounded-xl bg-status-danger-bg border border-red-700/25 p-8 text-center text-status-danger-ink space-y-2">
              <ShieldAlert className="w-8 h-8 mx-auto" />
              <h1 className="font-serif text-2xl font-medium">403 Forbidden — Platform Staff Authorization Required (DEC-47)</h1>
              <p className="text-sm">Member-only accounts cannot access Platform Administration views.</p>
            </div>
          ) : tab === 'audit' && !can('audit.read') ? (
            <div className="rounded-xl bg-status-danger-bg border border-red-700/25 p-8 text-center text-status-danger-ink space-y-2">
              <Lock className="w-8 h-8 mx-auto" />
              <h1 className="font-serif text-2xl font-medium">403 Restricted — audit.read Permission Required</h1>
              <p className="text-sm">Your active role ({staffPersona}) does not hold audit.read permission.</p>
            </div>
          ) : liveMode && restrictedViews[tab] ? (
            <div className="rounded-xl bg-status-danger-bg border border-red-700/25 p-8 text-center text-status-danger-ink">
              <h1 className="font-serif text-2xl font-medium">Restricted by Staff RBAC (403 Forbidden)</h1>
            </div>
          ) : (
            <>
              {tab === 'overview' && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <p className="mc-kicker">Platform Operations</p>
                      <h1 className="font-serif text-3xl font-medium text-forest-ink">Overview &amp; System Health</h1>
                    </div>
                    <StatusBadge tone="info">
                      {liveMode ? 'Live API Connected · Non-Custodial Scope' : 'POC Boundary Assertion'}
                    </StatusBadge>
                  </div>

                  <MetricStrip
                    items={[
                      { label: 'Registered Users', value: String(overview.users.total), hint: `${overview.users.staff} platform staff` },
                      { label: 'Circles (Metadata)', value: String(overview.circles.total), hint: `${overview.circles.active} active · ${overview.circles.archived} archived` },
                      { label: 'Pending KYC Queue', value: String(overview.queues.pendingVerifications), accent: 'amber', hint: 'Tier 1 & Tier 2 vetting' },
                      { label: 'Open Support Tickets', value: String(overview.queues.openTickets), hint: `Outbox failed: ${overview.queues.failedOutbox}` },
                    ]}
                  />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="mc-card rounded-xl p-5 space-y-3">
                      <h2 className="font-serif text-xl font-medium text-forest-ink">Regulatory &amp; Compliance Gates</h2>
                      <button
                        onClick={() => setModal({ kind: 'gate', id: 'dpa2019' })}
                        className="w-full flex items-center justify-between py-2.5 border-b border-forest/10 text-sm text-left cursor-pointer hover:bg-ivory/60 px-2 rounded-lg"
                      >
                        <span>Kenya DPA 2019 (DPIA, Retention &amp; DSR)</span>
                        <StatusBadge tone="warn">{overview.complianceGates.dpa2019Boundary}</StatusBadge>
                      </button>
                      <button
                        onClick={() => setModal({ kind: 'gate', id: 'oq013' })}
                        className="w-full flex items-center justify-between py-2.5 text-sm text-left cursor-pointer hover:bg-ivory/60 px-2 rounded-lg"
                      >
                        <span>CBK / Non-Custodial Payment Gate (OQ-013)</span>
                        <StatusBadge tone="warn">{overview.complianceGates.cbkPaymentGate}</StatusBadge>
                      </button>
                    </div>

                    <div className="mc-card rounded-xl p-5 space-y-2">
                      <h2 className="font-serif text-xl font-medium text-forest-ink">Active Staff Session</h2>
                      <p className="text-sm text-forest-ink/75">
                        Role: <strong>{staffPersona}</strong>
                      </p>
                      <p className="text-xs font-mono text-forest-ink/70">
                        Permissions: {effectivePermissions.join(', ') || 'none'}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {tab === 'circles' && (
                <div className="space-y-4">
                  <div>
                    <p className="mc-kicker">Circle Isolation Preserved (BR-002)</p>
                    <h1 className="font-serif text-3xl font-medium text-forest-ink">Circles &amp; Subscriptions</h1>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <input
                      type="text"
                      value={circleQ}
                      onChange={(e) => setCircleQ(e.target.value)}
                      placeholder="Search circle name or slug..."
                      aria-label="Search circles"
                      className="px-3.5 py-2 rounded-xl bg-paper border border-forest/15 text-sm min-w-[220px]"
                    />
                    <select
                      value={circleStatus}
                      onChange={(e) => setCircleStatus(e.target.value)}
                      aria-label="Filter circles by status"
                      className="px-3.5 py-2 rounded-xl bg-paper border border-forest/15 text-sm"
                    >
                      <option value="all">All Statuses</option>
                      <option value="active">active</option>
                      <option value="suspended">suspended</option>
                      <option value="archived">archived</option>
                    </select>
                  </div>
                  <div className="mc-card rounded-xl overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-ivory text-xs uppercase text-forest-ink/65 border-b border-forest/10">
                        <tr>
                          <th scope="col" className="px-4 py-3">Circle</th>
                          <th scope="col" className="px-4 py-3">Type</th>
                          <th scope="col" className="px-4 py-3">Members</th>
                          <th scope="col" className="px-4 py-3">Plan</th>
                          <th scope="col" className="px-4 py-3">Status</th>
                          <th scope="col" className="px-4 py-3">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-forest/10">
                        {filteredCircles.map((c) => (
                          <tr key={c.id}>
                            <td className="px-4 py-3">
                              <p className="font-semibold">{c.name}</p>
                              <p className="text-xs font-mono text-forest-ink/60">{c.slug}</p>
                            </td>
                            <td className="px-4 py-3">{c.type}</td>
                            <td className="px-4 py-3 tabular-nums">{c._count?.memberships ?? 0}</td>
                            <td className="px-4 py-3">
                              <StatusBadge tone="neutral">{c.subscription?.tier || 'free'}</StatusBadge>
                            </td>
                            <td className="px-4 py-3">
                              <StatusBadge tone={toneForStatus(c.status)}>{c.status}</StatusBadge>
                            </td>
                            <td className="px-4 py-3 space-x-1.5 whitespace-nowrap">
                              <button
                                onClick={() => setDrawer({ kind: 'circle', id: c.id })}
                                className="px-2.5 py-1 rounded-lg bg-ivory border border-forest/15 text-xs font-semibold cursor-pointer"
                              >
                                Inspect
                              </button>
                              <button
                                disabled={!can('circle.moderate')}
                                onClick={() => {
                                  setFormVal1(c.status);
                                  setFormReason('');
                                  setFormError('');
                                  setModal({ kind: 'circle-status', id: c.id });
                                }}
                                className="px-2.5 py-1 rounded-lg bg-ivory border border-forest/15 text-xs font-semibold disabled:opacity-45 cursor-pointer"
                              >
                                Status
                              </button>
                              <button
                                disabled={!can('circle.subscription')}
                                onClick={() => {
                                  setFormVal1(c.subscription?.tier || 'free');
                                  setFormVal2(String(c.subscription?.memberLimit || 25));
                                  setFormVal3(c.subscription?.status || 'active');
                                  setFormReason('');
                                  setFormError('');
                                  setModal({ kind: 'circle-sub', id: c.id });
                                }}
                                className="px-2.5 py-1 rounded-lg bg-ivory border border-forest/15 text-xs font-semibold disabled:opacity-45 cursor-pointer"
                              >
                                Plan
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {tab === 'users' && (
                <div className="space-y-4">
                  <div>
                    <p className="mc-kicker">Least-Privilege Staff RBAC (DEC-47)</p>
                    <h1 className="font-serif text-3xl font-medium text-forest-ink">Users &amp; Staff Roles</h1>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <input
                      type="text"
                      value={userQ}
                      onChange={(e) => setUserQ(e.target.value)}
                      placeholder="Search name or email..."
                      aria-label="Search users"
                      className="px-3.5 py-2 rounded-xl bg-paper border border-forest/15 text-sm min-w-[220px]"
                    />
                    <select
                      value={userScope}
                      onChange={(e) => setUserScope(e.target.value)}
                      aria-label="Filter users by scope"
                      className="px-3.5 py-2 rounded-xl bg-paper border border-forest/15 text-sm"
                    >
                      <option value="all">All Accounts</option>
                      <option value="staff">Platform Staff Only</option>
                      <option value="member">Member Only</option>
                    </select>
                  </div>
                  <div className="mc-card rounded-xl overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-ivory text-xs uppercase text-forest-ink/65 border-b border-forest/10">
                        <tr>
                          <th scope="col" className="px-4 py-3">User</th>
                          <th scope="col" className="px-4 py-3">Status</th>
                          <th scope="col" className="px-4 py-3">Platform Role</th>
                          <th scope="col" className="px-4 py-3">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-forest/10">
                        {filteredUsers.map((u) => {
                          const isSelf = u.id === currentStaffId;
                          const isStaffTarget = Boolean(u.platformRole);
                          return (
                            <tr key={u.id}>
                              <td className="px-4 py-3">
                                <p className="font-semibold">{u.displayName}</p>
                                <p className="text-xs font-mono text-forest-ink/60">{u.email}</p>
                              </td>
                              <td className="px-4 py-3">
                                <StatusBadge tone={toneForStatus(u.status || 'active')}>{u.status || 'active'}</StatusBadge>
                              </td>
                              <td className="px-4 py-3">
                                {u.platformRole ? (
                                  <StatusBadge tone="amber">{u.platformRole}</StatusBadge>
                                ) : (
                                  <StatusBadge tone="neutral">Member Only</StatusBadge>
                                )}
                              </td>
                              <td className="px-4 py-3 space-x-1.5 whitespace-nowrap">
                                <button
                                  onClick={() => setDrawer({ kind: 'user', id: u.id })}
                                  className="px-2.5 py-1 rounded-lg bg-ivory border border-forest/15 text-xs font-semibold cursor-pointer"
                                >
                                  Inspect
                                </button>
                                <button
                                  disabled={!can('staff.rbac') || isSelf}
                                  onClick={() => {
                                    setFormVal1(u.platformRole || '');
                                    setFormPerms(u.staffPermissions || []);
                                    setFormReason('');
                                    setFormError('');
                                    setModal({ kind: 'staff-role', id: u.id });
                                  }}
                                  className="px-2.5 py-1 rounded-lg bg-ivory border border-forest/15 text-xs font-semibold disabled:opacity-45 cursor-pointer"
                                >
                                  Staff Role
                                </button>
                                <button
                                  disabled={isSelf || (isStaffTarget ? !can('staff.rbac') : !can('user.moderate'))}
                                  onClick={() => {
                                    setFormVal1(u.status || 'active');
                                    setFormReason('');
                                    setFormError('');
                                    setModal({ kind: 'user-status', id: u.id });
                                  }}
                                  className="px-2.5 py-1 rounded-lg bg-ivory border border-forest/15 text-xs font-semibold disabled:opacity-45 cursor-pointer"
                                >
                                  Account Status
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {tab === 'verifications' && (
                <div className="space-y-4">
                  <div>
                    <p className="mc-kicker">Identity &amp; Officer Vetting</p>
                    <h1 className="font-serif text-3xl font-medium text-forest-ink">KYC &amp; Verification Queue</h1>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <input
                      type="text"
                      value={verifQ}
                      onChange={(e) => setVerifQ(e.target.value)}
                      placeholder="Search applicant or ref..."
                      aria-label="Search verifications"
                      className="px-3.5 py-2 rounded-xl bg-paper border border-forest/15 text-sm min-w-[220px]"
                    />
                    <select
                      value={verifStatus}
                      onChange={(e) => setVerifStatus(e.target.value)}
                      aria-label="Filter verifications by status"
                      className="px-3.5 py-2 rounded-xl bg-paper border border-forest/15 text-sm"
                    >
                      <option value="all">All Statuses</option>
                      <option value="pending">pending</option>
                      <option value="approved">approved</option>
                      <option value="resubmission_requested">resubmission_requested</option>
                      <option value="rejected">rejected</option>
                    </select>
                  </div>
                  <div className="mc-card rounded-xl overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-ivory text-xs uppercase text-forest-ink/65 border-b border-forest/10">
                        <tr>
                          <th scope="col" className="px-4 py-3">Applicant</th>
                          <th scope="col" className="px-4 py-3">Tier</th>
                          <th scope="col" className="px-4 py-3">Evidence Ref</th>
                          <th scope="col" className="px-4 py-3">Status</th>
                          <th scope="col" className="px-4 py-3">Inspect</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-forest/10">
                        {filteredVerifications.map((vr) => (
                          <tr key={vr.id}>
                            <td className="px-4 py-3 font-semibold">{vr.user?.displayName || vr.userId}</td>
                            <td className="px-4 py-3">{vr.tier}</td>
                            <td className="px-4 py-3 font-mono text-xs">{vr.evidenceRef}</td>
                            <td className="px-4 py-3">
                              <StatusBadge tone={toneForStatus(vr.status)}>{vr.status}</StatusBadge>
                            </td>
                            <td className="px-4 py-3">
                              <button
                                onClick={() => {
                                  setKycNote(vr.reviewerNote || '');
                                  setFormError('');
                                  setDrawer({ kind: 'kyc', id: vr.id });
                                }}
                                className="px-3 py-1 rounded-lg bg-forest text-paper text-xs font-semibold cursor-pointer"
                              >
                                Inspect &amp; Review
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {tab === 'support' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <p className="mc-kicker">Operational Triage</p>
                      <h1 className="font-serif text-3xl font-medium text-forest-ink">Support &amp; Incident Desk</h1>
                    </div>
                    <button
                      disabled={!can('ticket.create')}
                      onClick={() => {
                        setFormVal1('');
                        setFormVal2('Operational Incident');
                        setFormVal3('normal');
                        setFormReason('');
                        setFormError('');
                        setModal({ kind: 'new-ticket' });
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-forest text-paper text-xs font-semibold disabled:opacity-45 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> New Staff Incident
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <input
                      type="text"
                      value={ticketQ}
                      onChange={(e) => setTicketQ(e.target.value)}
                      placeholder="Search subject or category..."
                      aria-label="Search tickets"
                      className="px-3.5 py-2 rounded-xl bg-paper border border-forest/15 text-sm min-w-[220px]"
                    />
                    <select
                      value={ticketStatus}
                      onChange={(e) => setTicketStatus(e.target.value)}
                      aria-label="Filter tickets by status"
                      className="px-3.5 py-2 rounded-xl bg-paper border border-forest/15 text-sm"
                    >
                      <option value="all">All Statuses</option>
                      <option value="open">open</option>
                      <option value="in_progress">in_progress</option>
                      <option value="escalated">escalated</option>
                      <option value="resolved">resolved</option>
                      <option value="closed">closed</option>
                    </select>
                  </div>
                  <div className="mc-card rounded-xl overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-ivory text-xs uppercase text-forest-ink/65 border-b border-forest/10">
                        <tr>
                          <th scope="col" className="px-4 py-3">Ticket</th>
                          <th scope="col" className="px-4 py-3">Priority</th>
                          <th scope="col" className="px-4 py-3">Status</th>
                          <th scope="col" className="px-4 py-3">Triage</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-forest/10">
                        {filteredTickets.map((t) => (
                          <tr key={t.id}>
                            <td className="px-4 py-3">
                              <p className="font-semibold">{t.subject || t.category}</p>
                              <p className="text-xs font-mono text-forest-ink/60">{t.id} · {t.assignedTo || 'Unassigned'}</p>
                            </td>
                            <td className="px-4 py-3">
                              <StatusBadge tone={t.priority === 'high' || t.priority === 'urgent' ? 'danger' : 'neutral'}>
                                {t.priority}
                              </StatusBadge>
                            </td>
                            <td className="px-4 py-3">
                              <StatusBadge tone={toneForStatus(t.status)}>{t.status}</StatusBadge>
                            </td>
                            <td className="px-4 py-3">
                              <button
                                onClick={() => {
                                  setTkAssignee(t.assignedToUserId || '');
                                  setTkPrio(t.priority || 'normal');
                                  setTkNote('');
                                  setFormError('');
                                  setDrawer({ kind: 'ticket', id: t.id });
                                }}
                                className="px-3 py-1 rounded-lg bg-forest text-paper text-xs font-semibold cursor-pointer"
                              >
                                Open Triage
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {tab === 'audit' && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <p className="mc-kicker">Accountability &amp; Event Queue</p>
                      <h1 className="font-serif text-3xl font-medium text-forest-ink">Audit Log &amp; Outbox Events</h1>
                    </div>
                    <div className="flex gap-2">
                      <button
                        disabled={!can('audit.export')}
                        onClick={() => exportAudit('csv')}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-paper border border-forest/20 text-xs font-semibold disabled:opacity-45 cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" /> Export CSV
                      </button>
                      <button
                        disabled={!can('audit.export')}
                        onClick={() => exportAudit('json')}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-paper border border-forest/20 text-xs font-semibold disabled:opacity-45 cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" /> Export JSON
                      </button>
                    </div>
                  </div>

                  <div className="mc-card rounded-xl overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-ivory text-xs uppercase text-forest-ink/65 border-b border-forest/10">
                        <tr>
                          <th scope="col" className="px-4 py-3">Action</th>
                          <th scope="col" className="px-4 py-3">Resource</th>
                          <th scope="col" className="px-4 py-3">Actor</th>
                          <th scope="col" className="px-4 py-3">Payload</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-forest/10">
                        {filteredAuditLogs.map((a) => (
                          <tr key={a.id}>
                            <td className="px-4 py-3 font-mono text-xs font-semibold">{a.action}</td>
                            <td className="px-4 py-3 font-mono text-xs">{a.resourceType}:{a.resourceId}</td>
                            <td className="px-4 py-3 font-mono text-xs">{a.actorUserId}</td>
                            <td className="px-4 py-3">
                              <button
                                onClick={() => setModal({ kind: 'payload', id: a.id })}
                                className="px-2.5 py-1 rounded-lg bg-ivory border border-forest/15 text-xs font-semibold cursor-pointer"
                              >
                                Inspect
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <h2 className="font-serif text-xl font-medium text-forest-ink">Outbox Event Queue</h2>
                  <div className="mc-card rounded-xl overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-ivory text-xs uppercase text-forest-ink/65 border-b border-forest/10">
                        <tr>
                          <th scope="col" className="px-4 py-3">Event</th>
                          <th scope="col" className="px-4 py-3">Status</th>
                          <th scope="col" className="px-4 py-3">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-forest/10">
                        {filteredOutbox.map((ev) => (
                          <tr key={ev.id}>
                            <td className="px-4 py-3 font-mono text-xs font-semibold">{ev.eventName}</td>
                            <td className="px-4 py-3">
                              <StatusBadge tone={toneForStatus(ev.status)}>{ev.status}</StatusBadge>
                            </td>
                            <td className="px-4 py-3">
                              {ev.status === 'failed' ? (
                                <button
                                  disabled={!can('outbox.retry')}
                                  onClick={async () => {
                                    if (liveMode) {
                                      await createNestJsApiClient()?.retryAdminOutbox(ev.id);
                                      await connectLiveApi();
                                    } else {
                                      setOutbox((prev) => prev.map((x) => (x.id === ev.id ? { ...x, status: 'dispatched' } : x)));
                                      dualWriteOffline('admin.outbox_retried', 'outbox_event', ev.id, 'admin.outbox_retried', { eventName: ev.eventName });
                                    }
                                    pushToast('Outbox Event Re-Dispatched', ev.eventName, 'success');
                                  }}
                                  className="px-2.5 py-1 rounded-lg bg-forest text-paper text-xs font-semibold disabled:opacity-45 cursor-pointer"
                                >
                                  Retry Dispatch
                                </button>
                              ) : (
                                <span className="text-xs text-forest-ink/50">—</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {menuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Admin navigation">
          <button
            type="button"
            aria-label="Close admin menu"
            onClick={() => setMenuOpen(false)}
            className="absolute inset-0 bg-forest-ink/45"
          />
          <aside className="relative flex h-full w-72 max-w-[85vw] flex-col gap-3 overflow-y-auto bg-paper p-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-forest/10 pb-3">
              <h2 className="text-sm font-bold text-forest-ink">Platform Administration</h2>
              <button
                type="button"
                aria-label="Close admin menu"
                onClick={() => setMenuOpen(false)}
                className="rounded-lg p-2 text-forest-ink hover:bg-forest/8"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {navItems.map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectTab(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`flex w-full items-center justify-between rounded-xl px-3.5 py-3 text-left text-sm font-semibold ${
                    active ? 'bg-forest text-paper' : 'bg-ivory text-forest-ink hover:bg-ivory-warm'
                  }`}
                >
                  <span>{item.label}</span>
                  {typeof item.count === 'number' && <span>{item.count}</span>}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                setExperience('member');
              }}
              className="mt-auto rounded-xl border border-forest/15 px-3.5 py-3 text-left text-sm font-semibold text-forest"
            >
              Member Workspace
            </button>
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                setExperience('public');
              }}
              className="rounded-xl border border-forest/15 px-3.5 py-3 text-left text-sm font-semibold text-forest"
            >
              Public Site
            </button>
          </aside>
        </div>
      )}

      {/* Slide-Over Detail Drawer */}
      {drawer && (
        <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true">
          <div className="fixed inset-0 bg-forest-ink/40 backdrop-blur-[2px]" onClick={() => setDrawer(null)} />
          <aside className="relative z-10 w-full max-w-lg h-full bg-paper border-l border-forest/15 shadow-2xl flex flex-col">
            <div className="flex items-center justify-between px-5 py-4 border-b border-forest/10 bg-ivory">
              <h3 className="font-serif text-xl font-medium text-forest-ink">
                {drawer.kind === 'circle' && 'Circle Metadata Inspector'}
                {drawer.kind === 'user' && 'User Account Inspector'}
                {drawer.kind === 'kyc' && 'KYC Inspection'}
                {drawer.kind === 'ticket' && 'Support & Incident Triage'}
              </h3>
              <button onClick={() => setDrawer(null)} className="p-1.5 rounded-lg hover:bg-forest/10 cursor-pointer" aria-label="Close drawer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {drawer.kind === 'circle' && (() => {
                const c = circles.find((x) => x.id === drawer.id);
                if (!c) return null;
                return (
                  <>
                    <div className="mc-card rounded-xl p-4 space-y-2 text-sm">
                      <p className="font-serif text-xl font-medium">{c.name}</p>
                      <p className="font-mono text-xs text-forest-ink/60">{c.slug}</p>
                      <p>Type: <strong>{c.type}</strong> · Visibility: <strong>{c.visibility}</strong></p>
                      <p>Members: <strong>{c._count?.memberships ?? 0}</strong> · Tier: <strong>{c.subscription?.tier || 'free'}</strong></p>
                    </div>
                    <div className="mc-card rounded-xl p-4 space-y-2.5">
                      <p className="text-xs font-bold uppercase tracking-wider text-amber-ink">REQ-005 Boundary Guardrail (Redacted)</p>
                      {['Member Rosters & Profiles', 'Financial Ledgers & Balances', 'Confidential Welfare Cases', 'Secret Ballots & Votes'].map((item) => (
                        <div key={item} className="flex items-center justify-between px-3 py-2 rounded-lg bg-ivory border border-dashed border-forest/25 text-xs text-forest-ink/75">
                          <span>{item}</span>
                          <StatusBadge tone="neutral">Locked</StatusBadge>
                        </div>
                      ))}
                    </div>
                  </>
                );
              })()}

              {drawer.kind === 'user' && (() => {
                const u = users.find((x) => x.id === drawer.id);
                if (!u) return null;
                return (
                  <div className="mc-card rounded-xl p-4 space-y-2 text-sm">
                    <p className="font-serif text-xl font-medium">{u.displayName}</p>
                    <p className="font-mono text-xs text-forest-ink/60">{u.email}</p>
                    <p>Account Status: <strong>{u.status || 'active'}</strong></p>
                    <p>Platform Role: <strong>{u.platformRole || 'Member Only'}</strong></p>
                    <p className="font-mono text-xs">Permissions: {(u.staffPermissions || []).join(', ') || 'none'}</p>
                  </div>
                );
              })()}

              {drawer.kind === 'kyc' && (() => {
                const vr = verifications.find((x) => x.id === drawer.id);
                if (!vr) return null;
                const finalized = vr.status === 'approved' || vr.status === 'rejected';
                return (
                  <div className="space-y-4">
                    <div className="mc-card rounded-xl p-4 space-y-2 text-sm">
                      <p className="font-serif text-xl font-medium">{vr.user?.displayName || vr.userId}</p>
                      <p>Tier: <strong>{vr.tier}</strong> · Ref: <span className="font-mono">{vr.evidenceRef}</span></p>
                      <p>Location: {vr.county || '—'} / {vr.ward || '—'}</p>
                    </div>
                    <div className="mc-card rounded-xl p-4 space-y-3">
                      {finalized ? (
                        <p className="text-sm text-forest-ink/75">Already <strong>{vr.status}</strong> (immutable).</p>
                      ) : (
                        <>
                          {formError && <p className="text-xs font-semibold text-status-danger-ink bg-status-danger-bg p-2 rounded-lg">{formError}</p>}
                          <label className="block text-xs font-bold">Reviewer Note (mandatory for non-approval)</label>
                          <textarea
                            rows={3}
                            value={kycNote}
                            onChange={(e) => setKycNote(e.target.value)}
                            className="w-full px-3 py-2 rounded-xl bg-ivory border border-forest/20 text-sm"
                          />
                          <div className="flex flex-wrap gap-2">
                            {(['approved', 'resubmission_requested', 'rejected'] as const).map((dec) => (
                              <button
                                key={dec}
                                disabled={!can('kyc.review')}
                                onClick={async () => {
                                  if (dec !== 'approved' && !kycNote.trim()) {
                                    setFormError('Reviewer note is mandatory for rejection or resubmission.');
                                    return;
                                  }
                                  if (liveMode) {
                                    await createNestJsApiClient()?.reviewAdminVerification(vr.id, { decision: dec, note: kycNote });
                                    await connectLiveApi();
                                  } else {
                                    setVerifications((prev) => prev.map((x) => (x.id === vr.id ? { ...x, status: dec, reviewerNote: kycNote } : x)));
                                    dualWriteOffline('admin.verification_reviewed', 'verification_request', vr.id, 'admin.verification_reviewed', { before: { status: vr.status }, after: { status: dec }, note: kycNote });
                                  }
                                  setDrawer(null);
                                  pushToast(`KYC marked ${dec}`, undefined, 'success');
                                }}
                                className="px-3 py-1.5 rounded-lg bg-forest text-paper text-xs font-semibold disabled:opacity-45 cursor-pointer"
                              >
                                {dec}
                              </button>
                            ))}
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                );
              })()}

              {drawer.kind === 'ticket' && (() => {
                const t = tickets.find((x) => x.id === drawer.id);
                if (!t) return null;
                const closed = t.status === 'closed';
                return (
                  <div className="space-y-4">
                    <div className="mc-card rounded-xl p-4 space-y-2 text-sm">
                      <p className="font-serif text-xl font-medium">{t.subject || t.category}</p>
                      <p className="text-forest-ink/75">{t.description || 'No description provided.'}</p>
                    </div>
                    {!closed && (
                      <div className="mc-card rounded-xl p-4 space-y-3">
                        {formError && <p className="text-xs font-semibold text-status-danger-ink bg-status-danger-bg p-2 rounded-lg">{formError}</p>}
                        <textarea
                          rows={2}
                          value={tkNote}
                          onChange={(e) => setTkNote(e.target.value)}
                          placeholder="Triage / resolution note..."
                          className="w-full px-3 py-2 rounded-xl bg-ivory border border-forest/20 text-sm"
                        />
                        <div className="flex flex-wrap gap-2">
                          {(['in_progress', 'escalated', 'resolved', 'closed'] as const).map((st) => (
                            <button
                              key={st}
                              disabled={!can('ticket.manage')}
                              onClick={async () => {
                                if ((st === 'resolved' || st === 'closed') && !tkNote.trim()) {
                                  setFormError('Resolution note is mandatory when resolving or closing a ticket.');
                                  return;
                                }
                                if (liveMode) {
                                  await createNestJsApiClient()?.transitionAdminTicket(t.id, { status: st, priority: tkPrio, assignedTo: tkAssignee || undefined, note: tkNote });
                                  await connectLiveApi();
                                } else {
                                  setTickets((prev) => prev.map((x) => (x.id === t.id ? { ...x, status: st } : x)));
                                  dualWriteOffline('admin.support_ticket_updated', 'support_ticket', t.id, 'admin.support_ticket_updated', { before: { status: t.status }, after: { status: st }, note: tkNote });
                                }
                                setDrawer(null);
                                pushToast(`Ticket transitioned to ${st}`, undefined, 'success');
                              }}
                              className="px-3 py-1.5 rounded-lg bg-forest text-paper text-xs font-semibold disabled:opacity-45 cursor-pointer"
                            >
                              {st}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>
          </aside>
        </div>
      )}

      {/* Action Modals */}
      <ModalDialog
        open={Boolean(modal)}
        onClose={() => setModal(null)}
        title={
          modal?.kind === 'circle-status'
            ? 'Update Circle Status'
            : modal?.kind === 'circle-sub'
              ? 'Update Subscription'
              : modal?.kind === 'staff-role'
                ? 'Assign Staff Role'
                : modal?.kind === 'user-status'
                  ? 'Update Account Status'
                  : modal?.kind === 'new-ticket'
                    ? 'New Staff Incident'
                    : modal?.kind === 'gate'
                      ? 'Compliance Gate'
                      : 'Audit Payload'
        }
      >
        {modal?.kind === 'payload' && (
          <pre className="text-xs font-mono bg-ivory p-3 rounded-xl overflow-auto">
            {JSON.stringify(auditLogs.find((a) => a.id === modal.id), null, 2)}
          </pre>
        )}
        {modal?.kind === 'gate' && (
          <p className="text-sm text-forest-ink/80">
            {modal.id === 'dpa2019'
              ? 'Kenya DPA 2019 covers KYC evidence retention, DPIA, data-subject access/deletion requests, and ODPC breach SLAs.'
              : 'CBK / Non-Custodial Payment Gate (OQ-013) remains pending formal Kenyan legal sign-off before live M-Pesa/Airtel activation.'}
          </p>
        )}
        {modal && modal.kind !== 'payload' && modal.kind !== 'gate' && (
          <div className="space-y-3">
            {formError && <p className="text-xs font-semibold text-status-danger-ink bg-status-danger-bg p-2 rounded-lg">{formError}</p>}

            {modal.kind === 'circle-sub' && (
              <>
                <select
                  aria-label="Subscription Tier"
                  value={formVal1}
                  onChange={(e) => setFormVal1(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-ivory border border-forest/20 text-sm"
                >
                  <option value="free">free</option>
                  <option value="plus">plus</option>
                  <option value="pro">pro</option>
                  <option value="enterprise">enterprise</option>
                </select>
                <input
                  type="number"
                  aria-label="Member Limit"
                  min={1}
                  value={formVal2}
                  onChange={(e) => setFormVal2(e.target.value)}
                  placeholder="Member limit"
                  className="w-full px-3 py-2 rounded-xl bg-ivory border border-forest/20 text-sm"
                />
                <select
                  aria-label="Billing Status"
                  value={formVal3}
                  onChange={(e) => setFormVal3(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-ivory border border-forest/20 text-sm"
                >
                  <option value="active">active</option>
                  <option value="trialing">trialing</option>
                  <option value="past_due">past_due</option>
                  <option value="canceled">canceled</option>
                </select>
              </>
            )}

            {modal.kind === 'staff-role' && (
              <>
                <select
                  aria-label="Platform Role"
                  value={formVal1}
                  onChange={(e) => {
                    const nextRole = e.target.value as StaffRole | '';
                    setFormVal1(nextRole);
                    setFormPerms(nextRole ? ROLE_PERMISSIONS[nextRole] || [] : []);
                  }}
                  className="w-full px-3 py-2 rounded-xl bg-ivory border border-forest/20 text-sm"
                >
                  <option value="">Member Only (Revoke Staff)</option>
                  <option value="super_admin">super_admin</option>
                  <option value="trust_safety_officer">trust_safety_officer</option>
                  <option value="support_agent">support_agent</option>
                  <option value="compliance_auditor">compliance_auditor</option>
                </select>
                <div className="grid grid-cols-2 gap-1.5 p-2.5 rounded-xl bg-ivory border border-forest/15 text-xs">
                  {ALL_STAFF_PERMS.map((p) => (
                    <label key={p} className="flex items-center gap-1.5">
                      <input
                        type="checkbox"
                        disabled={!formVal1 || formVal1 === 'super_admin'}
                        checked={formVal1 === 'super_admin' || formPerms.includes(p)}
                        onChange={(e) => {
                          setFormPerms((prev) => (e.target.checked ? [...prev, p] : prev.filter((x) => x !== p)));
                        }}
                      />
                      <span>{p}</span>
                    </label>
                  ))}
                </div>
              </>
            )}

            {modal.kind === 'user-status' && (
              <select
                aria-label="Account Status"
                value={formVal1}
                onChange={(e) => setFormVal1(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-ivory border border-forest/20 text-sm"
              >
                <option value="active">active</option>
                <option value="suspended">suspended</option>
                <option value="locked">locked</option>
              </select>
            )}

            <input
              type="text"
              value={formReason}
              onChange={(e) => setFormReason(e.target.value)}
              placeholder="Mandatory justification / details..."
              className="w-full px-3 py-2 rounded-xl bg-ivory border border-forest/20 text-sm"
            />
            <button
              onClick={async () => {
                if (!formReason.trim()) {
                  setFormError('Justification is mandatory.');
                  return;
                }
                if (modal.kind === 'circle-status' && modal.id) {
                  const next = formVal1 === 'active' ? 'suspended' : 'active';
                  if (liveMode) {
                    await createNestJsApiClient()?.updateAdminCircleStatus(modal.id, { status: next, reason: formReason });
                    await connectLiveApi();
                  } else {
                    setCircles((prev) => prev.map((c) => (c.id === modal.id ? { ...c, status: next } : c)));
                    dualWriteOffline('admin.circle_status_updated', 'circle', modal.id, 'admin.circle_status_updated', { after: { status: next }, reason: formReason });
                  }
                } else if (modal.kind === 'circle-sub' && modal.id) {
                  const target = circles.find((c) => c.id === modal.id);
                  const minMembers = target?._count?.memberships ?? 1;
                  const limit = Number(formVal2);
                  if (!Number.isInteger(limit) || limit < minMembers || limit < 1) {
                    setFormError(`Member limit must be an integer >= ${minMembers}.`);
                    return;
                  }
                  if (liveMode) {
                    await createNestJsApiClient()?.updateAdminCircleSubscription(modal.id, { tier: formVal1, memberLimit: limit, status: formVal3, reason: formReason });
                    await connectLiveApi();
                  } else {
                    setCircles((prev) => prev.map((c) => (c.id === modal.id ? { ...c, subscription: { tier: formVal1, memberLimit: limit, status: formVal3 } } : c)));
                    dualWriteOffline('admin.subscription_updated', 'subscription', modal.id, 'admin.subscription_updated', { after: { tier: formVal1, memberLimit: limit, status: formVal3 }, reason: formReason });
                  }
                } else if (modal.kind === 'staff-role' && modal.id) {
                  const target = users.find((u) => u.id === modal.id);
                  const nextRole = formVal1 || null;
                  if (target?.platformRole === 'super_admin' && nextRole !== 'super_admin') {
                    const superCount = users.filter((u) => u.platformRole === 'super_admin').length;
                    if (superCount <= 1) {
                      setFormError('Cannot remove or demote the last super_admin.');
                      return;
                    }
                  }
                  const perms = nextRole === 'super_admin' ? ['*'] : nextRole ? formPerms : [];
                  if (liveMode) {
                    await createNestJsApiClient()?.assignAdminStaffRole(modal.id, { platformRole: nextRole, staffPermissions: perms, reason: formReason });
                    await connectLiveApi();
                  } else {
                    setUsers((prev) => prev.map((u) => (u.id === modal.id ? { ...u, platformRole: nextRole, staffPermissions: perms } : u)));
                    dualWriteOffline(
                      nextRole ? 'admin.staff_role_granted' : 'admin.staff_role_revoked',
                      'user', modal.id,
                      nextRole ? 'admin.staff_access_granted' : 'admin.staff_role_revoked',
                      { after: { platformRole: nextRole, staffPermissions: perms }, reason: formReason },
                    );
                  }
                } else if (modal.kind === 'user-status' && modal.id) {
                  if (liveMode) {
                    await createNestJsApiClient()?.updateAdminUserStatus(modal.id, { status: formVal1, reason: formReason });
                    await connectLiveApi();
                  } else {
                    setUsers((prev) => prev.map((u) => (u.id === modal.id ? { ...u, status: formVal1 } : u)));
                    dualWriteOffline('admin.user_status_updated', 'user', modal.id, 'admin.user_status_updated', { after: { status: formVal1 }, reason: formReason });
                  }
                } else if (modal.kind === 'new-ticket') {
                  if (liveMode) {
                    await createNestJsApiClient()?.createAdminTicket({ subject: formReason, category: 'Operational Incident', priority: 'normal', description: formReason });
                    await connectLiveApi();
                  } else {
                    const id = `tk-${Date.now()}`;
                    setTickets((prev) => [{ id, subject: formReason, category: 'Operational Incident', priority: 'normal', status: 'open', createdAt: new Date().toISOString() }, ...prev]);
                    dualWriteOffline('admin.support_ticket_created', 'support_ticket', id, 'admin.support_ticket_created', { subject: formReason });
                  }
                }
                setModal(null);
                pushToast('Admin Action Recorded', undefined, 'success');
              }}
              className="w-full py-2.5 rounded-xl bg-forest text-paper text-sm font-semibold cursor-pointer"
            >
              Confirm &amp; Log Audit
            </button>
          </div>
        )}
      </ModalDialog>
    </div>
  );
}
