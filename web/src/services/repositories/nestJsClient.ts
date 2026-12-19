import { getCurrentFirebaseIdToken } from '../firebase';

/**
 * Full NestJS HTTP Client for MyCircle Web (`ADR-001`, `API-002`).
 * Connects all Circle, Finance, Governance, Welfare, Dispute, and Personal tabs
 * to the NestJS `/api/v1` + PostgreSQL backend when `VITE_API_BASE_URL` is configured.
 */

export interface DiscoverableCircleApiRecord {
  id: string;
  name: string;
  slug: string;
  type: string;
  visibility: string;
  configJson?: Record<string, unknown>;
  createdAt: string;
  _count?: { memberships: number };
}

export interface SearchFeedApiRecord {
  id: string;
  type: 'community' | 'opportunity' | 'reel' | 'announcement';
  title: string;
  subtitle: string;
  summary: string;
  categoryLabel: string;
  tags: string[];
  region: string;
  createdAt: string;
  durationSec?: number;
  videoUrl?: string;
}

export interface MeRoleRecord {
  role: {
    id: string;
    name: string;
    permissionsJson: string[];
  };
}

export interface MeMembershipRecord {
  id: string;
  circleId: string;
  profileName: string;
  status: string;
  joinedAt: string;
  circle: {
    id: string;
    name: string;
    slug: string;
    type: string;
    visibility: string;
    configJson?: Record<string, unknown>;
  };
  roles: MeRoleRecord[];
}

export interface MeApiResponse {
  id: string;
  firebaseUid: string;
  displayName: string;
  email: string | null;
  phone: string | null;
  locale: string;
  discoverable: boolean;
  interestsJson?: string[];
  onboardingStep?: string;
  onboardingCompleted?: boolean;
  platformRole?: string | null;
  staffPermissions?: string[];
  memberships: MeMembershipRecord[];
}

export interface CircleMemberApiRecord {
  id: string;
  profileName: string;
  status: string;
  joinedAt: string;
  roles: MeRoleRecord[];
}

export interface InvitationApiRecord {
  id: string;
  circleId: string;
  code: string;
  assignedRole: string;
  issuedByUserId: string;
  redeemedByUserId: string | null;
  status: string;
  expiresAt: string;
  createdAt: string;
}

export interface LoanApiRecord {
  id: string;
  circleId: string;
  borrowerUserId: string;
  principalKes: number;
  guarantorUserIds: string[];
  status: string;
  createdAt: string;
}

export interface WelfareCaseApiRecord {
  id: string;
  circleId: string;
  subjectUserId: string;
  title: string;
  confidentialityTier: string;
  status: string;
  createdAt: string;
}

export interface DisputeApiRecord {
  id: string;
  circleId: string;
  filedByUserId: string;
  againstUserId: string | null;
  reviewerUserId: string | null;
  summary: string;
  status: string;
  createdAt: string;
}

export interface MediationDossierApiRecord {
  id: string;
  circleId: string;
  disputeId: string;
  stage: string;
  checklistJson: Array<{ id: string; label: string; completed: boolean }>;
  notesJson: Array<{ id: string; body: string; createdAt: string }>;
  createdAt: string;
}

export interface ElectionApiRecord {
  id: string;
  circleId: string;
  title: string;
  stage: string;
  candidatesJson: Array<{ id: string; name: string; role: string; eligible?: boolean; votes?: number }>;
  quorumPct: number;
  createdAt: string;
}

export interface MeetingMinutesApiRecord {
  id: string;
  circleId: string;
  meetingId: string;
  stage: string;
  sectionsJson: Array<{ num: number; title: string; content: string }>;
  amendments: Array<{ sectionNum: number; note: string; createdAt?: string }>;
  lockedAt: string | null;
  createdAt: string;
}

export interface ConstitutionVersionApiRecord {
  id: string;
  circleId: string;
  version: number;
  status: string;
  noticeDays: number;
  frameworkLabel: string;
  clausesJson: unknown[];
  adoptionSummary: string | null;
  adoptedAt: string | null;
  createdAt: string;
}

export interface ProjectGoalApiRecord {
  id: string;
  circleId: string;
  title: string;
  status: string;
  createdAt: string;
}

export interface OpportunityApiRecord {
  id: string;
  circleId: string | null;
  audience: string;
  title: string;
  status: string;
  createdAt: string;
}

export interface SkillProfileApiRecord {
  id: string;
  userId: string;
  skills: string[];
  mentoring: boolean;
  updatedAt: string;
}

export interface PassportShareApiRecord {
  id: string;
  userId: string;
  scopeJson: { recipient?: string; purpose?: string };
  status: string;
  createdAt: string;
}

export interface ApiClientConfig {
  baseUrl: string;
  getAuthToken: () => Promise<string | null> | string | null;
  devUserId?: string;
}

export class NestJsApiClient {
  constructor(private readonly config: ApiClientConfig) {}

  private async request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const headers = new Headers(init.headers);
    headers.set('Content-Type', 'application/json');

    const token = await this.config.getAuthToken();
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    } else if (this.config.devUserId) {
      headers.set('x-user-id', this.config.devUserId);
    }

    const res = await fetch(`${this.config.baseUrl.replace(/\/$/, '')}${path}`, {
      ...init,
      headers,
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`API ${res.status}: ${text}`);
    }
    return res.json() as Promise<T>;
  }

  // --- Health & Identity ---
  health() {
    return this.request<{ module: string; status: string }>('/circles/health');
  }

  getMe() {
    return this.request<MeApiResponse>('/users/me');
  }

  updateUserOnboarding(payload: {
    interestsJson?: string[];
    onboardingStep?: string;
    onboardingCompleted?: boolean;
    phone?: string | null;
    locale?: 'en' | 'sw';
    discoverable?: boolean;
    displayName?: string;
  }) {
    return this.request<MeApiResponse>('/users/me/onboarding', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  }

  // --- Circles, Members & Lifecycle Invites ---
  listDiscoverableCircles() {
    return this.request<DiscoverableCircleApiRecord[]>('/circles/discover');
  }

  listDiscoverFeed(query?: { q?: string; type?: SearchFeedApiRecord['type']; limit?: number }) {
    const params = new URLSearchParams();
    if (query?.q) params.set('q', query.q);
    if (query?.type) params.set('type', query.type);
    if (query?.limit !== undefined) params.set('limit', String(query.limit));
    const queryString = params.toString();
    const suffix = queryString ? `?${queryString}` : '';
    return this.request<SearchFeedApiRecord[]>(`/search${suffix}`);
  }

  createDiscoverContent(body: {
    circleId: string;
    type: 'reel' | 'announcement';
    title: string;
    subtitle?: string;
    summary: string;
    categoryLabel?: string;
    tags?: string[];
    region: string;
    mediaUrl?: string;
    durationSec?: number;
  }) {
    return this.request<SearchFeedApiRecord>('/search/content', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  getDiscoverableCircle(slug: string) {
    return this.request<DiscoverableCircleApiRecord>(`/circles/discover/${encodeURIComponent(slug)}`);
  }

  createCircle(body: {
    name: string;
    slug: string;
    type: 'chama' | 'welfare' | 'investment' | 'professional' | 'custom';
    visibility?: 'private' | 'discoverable';
    profileName?: string;
    configJson?: Record<string, unknown>;
  }) {
    return this.request<{ id: string; slug: string; name: string; visibility: string }>('/circles', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  listCircleMembers(circleId: string) {
    return this.request<CircleMemberApiRecord[]>(`/circles/${circleId}/members`);
  }

  assignMemberRole(circleId: string, membershipId: string, roleId: string) {
    return this.request(`/circles/${circleId}/members/${membershipId}/roles/${roleId}`, { method: 'POST' });
  }

  listInvites(circleId: string) {
    return this.request<InvitationApiRecord[]>(`/lifecycle/circles/${circleId}/invites`);
  }

  issueInvite(circleId: string, body: { assignedRole: string; ttlHours?: number }) {
    return this.request<InvitationApiRecord>(`/lifecycle/circles/${circleId}/invites`, {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  revokeInvite(circleId: string, inviteId: string) {
    return this.request<InvitationApiRecord>(`/lifecycle/circles/${circleId}/invites/${inviteId}/revoke`, {
      method: 'POST',
    });
  }

  redeemInvite(code: string, profileName?: string) {
    return this.request(`/lifecycle/invites/${encodeURIComponent(code)}/redeem`, {
      method: 'POST',
      body: JSON.stringify({ profileName }),
    });
  }

  // --- Announcements ---
  listAnnouncements(circleId: string) {
    return this.request<Array<{ id: string; title: string; body: string; authorUserId: string; createdAt: string }>>(
      `/circles/${circleId}/announcements`,
    );
  }

  postAnnouncement(circleId: string, body: { title: string; body: string }) {
    return this.request(`/circles/${circleId}/announcements`, { method: 'POST', body: JSON.stringify(body) });
  }

  // --- Finance, Reconciliation & Loans ---
  listContributions(circleId: string) {
    return this.request<
      Array<{
        id: string;
        circleId: string;
        userId: string;
        amountKes: number;
        reconciliationType: string;
        createdAt: string;
      }>
    >(`/circles/${circleId}/finance/contributions`);
  }

  recordContribution(
    circleId: string,
    body: { amountKes: number; reconciliationType?: 'provider_verified' | 'manual'; proofType?: string },
  ) {
    return this.request<{ id: string }>(`/circles/${circleId}/finance/contributions`, {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  reconcileContribution(circleId: string, contributionId: string) {
    return this.request(`/circles/${circleId}/finance/contributions/${contributionId}/reconcile`, {
      method: 'POST',
    });
  }

  listReconciliationState(circleId: string) {
    return this.request<{
      batches: Array<{
        id: string;
        sourceLabel: string;
        createdAt: string;
        rows: Array<{ id: string; refCode: string; amountKes: number; stage: string; approved: boolean; treasurerNote?: string }>;
      }>;
      receipts: Array<{ id: string; refCode: string; amountKes: number; createdAt: string }>;
    }>(`/circles/${circleId}/finance/reconciliation/batches`);
  }

  ingestStatementBatch(circleId: string, body: { sourceLabel: string; rows: Array<{ refCode: string; amountKes: number }> }) {
    return this.request(`/circles/${circleId}/finance/reconciliation/batches`, {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  reviewStatementRow(circleId: string, rowId: string, body: { approve: boolean; treasurerNote?: string }) {
    return this.request(`/circles/${circleId}/finance/reconciliation/rows/${rowId}/review`, {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  commitReconciliationMatches(circleId: string, rowIds: string[]) {
    return this.request(`/circles/${circleId}/finance/reconciliation/commit`, {
      method: 'POST',
      body: JSON.stringify({ rowIds }),
    });
  }

  listLoans(circleId: string) {
    return this.request<LoanApiRecord[]>(`/circles/${circleId}/loans`);
  }

  requestLoan(circleId: string, body: { principalKes: number; guarantorUserIds?: string[] }) {
    return this.request<LoanApiRecord>(`/circles/${circleId}/loans`, {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  // --- Welfare & Disputes ---
  listWelfareCases(circleId: string) {
    return this.request<WelfareCaseApiRecord[]>(`/circles/${circleId}/welfare`);
  }

  submitWelfareCase(circleId: string, body: { title: string; confidentialityTier?: string }) {
    return this.request<WelfareCaseApiRecord>(`/circles/${circleId}/welfare`, {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  updateWelfareStatus(circleId: string, id: string, status: string) {
    return this.request<WelfareCaseApiRecord>(`/circles/${circleId}/welfare/${id}/status`, {
      method: 'POST',
      body: JSON.stringify({ status }),
    });
  }

  listDisputes(circleId: string) {
    return this.request<DisputeApiRecord[]>(`/circles/${circleId}/disputes`);
  }

  fileDispute(circleId: string, body: { summary: string; againstUserId?: string }) {
    return this.request<DisputeApiRecord>(`/circles/${circleId}/disputes`, {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  listMediationDossiers(circleId: string) {
    return this.request<MediationDossierApiRecord[]>(`/circles/${circleId}/disputes/dossiers`);
  }

  advanceMediationStage(circleId: string, dossierId: string, nextStage: string) {
    return this.request(`/circles/${circleId}/disputes/dossiers/${dossierId}/stage`, {
      method: 'POST',
      body: JSON.stringify({ nextStage }),
    });
  }

  addMediationNote(circleId: string, dossierId: string, body: string) {
    return this.request(`/circles/${circleId}/disputes/dossiers/${dossierId}/notes`, {
      method: 'POST',
      body: JSON.stringify({ body }),
    });
  }

  // --- Meetings, Minutes, Notices & Governance ---
  listMeetings(circleId: string) {
    return this.request<Array<{ id: string; title: string; scheduledAt: string; status: string }>>(
      `/circles/${circleId}/meetings`,
    );
  }

  scheduleMeeting(circleId: string, body: { title: string; scheduledAt: string }) {
    return this.request<{ id: string; title: string; scheduledAt: string; status: string }>(
      `/circles/${circleId}/meetings`,
      {
        method: 'POST',
        body: JSON.stringify(body),
      },
    );
  }

  updateMeetingStatus(circleId: string, meetingId: string, status: string) {
    return this.request(`/circles/${circleId}/meetings/${meetingId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  }

  listMinutes(circleId: string) {
    return this.request<MeetingMinutesApiRecord[]>(`/circles/${circleId}/meetings/minutes`);
  }

  createMinutes(circleId: string, meetingId: string, sections: unknown[]) {
    return this.request<MeetingMinutesApiRecord>(`/circles/${circleId}/meetings/${meetingId}/minutes`, {
      method: 'POST',
      body: JSON.stringify({ sections }),
    });
  }

  updateMinutesSections(circleId: string, minutesId: string, sections: unknown[]) {
    return this.request<MeetingMinutesApiRecord>(`/circles/${circleId}/meetings/minutes/${minutesId}`, {
      method: 'PATCH',
      body: JSON.stringify({ sections }),
    });
  }

  transitionMinutes(circleId: string, minutesId: string, nextStage: 'reviewed' | 'locked') {
    return this.request(`/circles/${circleId}/meetings/minutes/${minutesId}/transition`, {
      method: 'POST',
      body: JSON.stringify({ nextStage }),
    });
  }

  dispatchSittingNotice(
    circleId: string,
    body: {
      meetingId: string;
      noticeType: string;
      channel: string;
      language?: string;
      daysBeforeSitting: number;
      previewText: string;
    },
  ) {
    return this.request(`/circles/${circleId}/meetings/notices/dispatch`, {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  listVotes(circleId: string) {
    return this.request<Array<{ id: string; title: string; ballotType: string; quorumPct: number; status: string }>>(
      `/circles/${circleId}/governance/votes`,
    );
  }

  createVote(circleId: string, body: { title: string; ballotType?: 'open' | 'secret'; quorumPct?: number }) {
    return this.request<{ id: string }>(`/circles/${circleId}/governance/votes`, {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  closeVote(circleId: string, voteId: string) {
    return this.request(`/circles/${circleId}/governance/votes/${voteId}/close`, {
      method: 'POST',
    });
  }

  listElections(circleId: string) {
    return this.request<ElectionApiRecord[]>(`/circles/${circleId}/governance/elections`);
  }

  createElection(circleId: string, body: { title: string; candidates?: unknown[]; quorumPct?: number }) {
    return this.request<ElectionApiRecord>(`/circles/${circleId}/governance/elections`, {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  transitionElection(circleId: string, electionId: string, nextStage: 'vetting' | 'open' | 'closed') {
    return this.request(`/circles/${circleId}/governance/elections/${electionId}/transition`, {
      method: 'POST',
      body: JSON.stringify({ nextStage }),
    });
  }

  castElectionBallot(circleId: string, electionId: string, candidateId: string) {
    return this.request<{ receiptCode: string }>(`/circles/${circleId}/governance/elections/${electionId}/ballots`, {
      method: 'POST',
      body: JSON.stringify({ candidateId }),
    });
  }

  listConstitution(circleId: string) {
    return this.request<ConstitutionVersionApiRecord[]>(`/circles/${circleId}/governance/constitution`);
  }

  saveConstitutionDraft(circleId: string, body: { noticeDays?: number; frameworkLabel?: string; clauses?: unknown[] }) {
    return this.request(`/circles/${circleId}/governance/constitution/draft`, {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  adoptConstitution(circleId: string, adoptionSummary: string) {
    return this.request(`/circles/${circleId}/governance/constitution/adopt`, {
      method: 'POST',
      body: JSON.stringify({ adoptionSummary }),
    });
  }

  // --- Projects, Goals, Opportunities, Skills & Passport ---
  listProjects(circleId: string) {
    return this.request<ProjectGoalApiRecord[]>(`/circles/${circleId}/projects`);
  }

  createProject(circleId: string, body: { title: string; status?: string }) {
    return this.request<ProjectGoalApiRecord>(`/circles/${circleId}/projects`, {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  updateProjectStatus(circleId: string, projectId: string, status: string) {
    return this.request(`/circles/${circleId}/projects/${projectId}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  }

  listGoals(circleId: string) {
    return this.request<ProjectGoalApiRecord[]>(`/circles/${circleId}/goals`);
  }

  listOpportunities() {
    return this.request<OpportunityApiRecord[]>('/opportunities');
  }

  listSkills() {
    return this.request<SkillProfileApiRecord[]>('/skills');
  }

  listPassportShares() {
    return this.request<PassportShareApiRecord[]>('/passport');
  }

  createPassportShare(body: { recipient: string; purpose: string }) {
    return this.request<PassportShareApiRecord>('/passport', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  revokePassportShare(shareId: string) {
    return this.request(`/passport/${shareId}/revoke`, { method: 'POST' });
  }

  // Platform Administration (DOM-023 / DEC-47)
  getAdminMe() {
    return this.request<{ id: string; platformRole: string; staffPermissions: string[]; email: string; displayName: string }>('/admin/me');
  }

  getAdminOverview() {
    return this.request<Record<string, any>>('/admin/overview');
  }

  listAdminCircles() {
    return this.request<any[]>('/admin/circles');
  }

  updateAdminCircleStatus(circleId: string, body: { status: string; reason: string }) {
    return this.request(`/admin/circles/${circleId}/status`, { method: 'POST', body: JSON.stringify(body) });
  }

  updateAdminCircleSubscription(circleId: string, body: { tier: string; memberLimit: number; status: string; reason?: string }) {
    return this.request(`/admin/circles/${circleId}/subscription`, { method: 'POST', body: JSON.stringify(body) });
  }

  listAdminUsers() {
    return this.request<any[]>('/admin/users');
  }

  assignAdminStaffRole(userId: string, body: { platformRole: string | null; staffPermissions?: string[]; reason?: string }) {
    return this.request(`/admin/users/${userId}/staff-role`, { method: 'POST', body: JSON.stringify(body) });
  }

  updateAdminUserStatus(userId: string, body: { status: string; reason: string }) {
    return this.request(`/admin/users/${userId}/status`, { method: 'POST', body: JSON.stringify(body) });
  }

  listAdminVerifications(status?: string) {
    return this.request<any[]>(status ? `/admin/verifications?status=${encodeURIComponent(status)}` : '/admin/verifications');
  }

  reviewAdminVerification(id: string, body: { decision: string; note?: string }) {
    return this.request(`/admin/verifications/${id}/review`, { method: 'POST', body: JSON.stringify(body) });
  }

  listAdminTickets(status?: string) {
    return this.request<any[]>(status ? `/admin/tickets?status=${encodeURIComponent(status)}` : '/admin/tickets');
  }

  createAdminTicket(body: { subject: string; category: string; priority: string; description: string }) {
    return this.request('/admin/tickets', { method: 'POST', body: JSON.stringify(body) });
  }

  addAdminTicketNote(id: string, note: string) {
    return this.request(`/admin/tickets/${id}/notes`, { method: 'POST', body: JSON.stringify({ note }) });
  }

  transitionAdminTicket(id: string, body: { status: string; priority?: string; assignedTo?: string; note?: string }) {
    return this.request(`/admin/tickets/${id}/transition`, { method: 'POST', body: JSON.stringify(body) });
  }

  listAdminAuditLogs(limit = 50) {
    return this.request<any[]>(`/admin/audit-logs?limit=${limit}`);
  }

  listAdminOutbox(limit = 50) {
    return this.request<any[]>(`/admin/outbox?limit=${limit}`);
  }

  retryAdminOutbox(id: string) {
    return this.request(`/admin/outbox/${id}/retry`, { method: 'POST' });
  }

  listMgrGroups() {
    return this.request<any[]>('/mgr/groups');
  }

  createMgrGroup(dto: {
    name: string;
    description: string;
    memberLimit?: number;
    contributionAmountMinor?: number;
    frequency?: string;
    thresholdPercentage?: number;
  }) {
    return this.request<any>('/mgr/groups', {
      method: 'POST',
      body: JSON.stringify(dto),
    });
  }

  getMgrCycleEligibility(cycleId: string) {
    return this.request<any>(`/mgr/cycles/${cycleId}/payout-eligibility`);
  }

  getMgrCycleObligations(cycleId: string) {
    return this.request<any[]>(`/mgr/cycles/${cycleId}/obligations`);
  }

  initiateMgrContribution(
    cycleId: string,
    dto: { obligationId?: string; amountMinor: number; phoneNumber?: string; idempotencyKey: string },
  ) {
    return this.request<any>(`/mgr/cycles/${cycleId}/contributions`, {
      method: 'POST',
      body: JSON.stringify(dto),
    });
  }

  listMgrGroupPayouts(groupId: string) {
    return this.request<any[]>(`/mgr/groups/${groupId}/payouts`);
  }

  advanceMgrCycle(cycleId: string) {
    return this.request<any>(`/mgr/cycles/${cycleId}/advance`, {
      method: 'POST',
    });
  }

  requestMgrPayout(cycleId: string, idempotencyKey: string) {
    return this.request<any>(`/mgr/cycles/${cycleId}/payout-requests`, {
      method: 'POST',
      body: JSON.stringify({ idempotencyKey }),
    });
  }

  approveMgrPayout(payoutId: string, reason?: string) {
    return this.request<any>(`/mgr/payouts/${payoutId}/approve`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    });
  }

  listMessagingThreads(category?: string, search?: string) {
    const params = new URLSearchParams();
    if (category && category !== 'All') params.set('category', category);
    if (search && search.trim()) params.set('search', search.trim());
    const qs = params.toString();
    return this.request<any[]>(`/messaging/threads${qs ? `?${qs}` : ''}`);
  }

  sendMessagingMessage(
    threadId: string,
    payload: {
      body: string;
      idempotencyKey: string;
      attachments?: Array<{ fileName: string; mimeType: string; sizeBytes: number; storageKey: string }>;
      sharedItem?: Record<string, unknown>;
    },
  ) {
    return this.request<any>(`/messaging/threads/${threadId}/messages`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  markMessagingThreadRead(threadId: string) {
    return this.request<any>(`/messaging/threads/${threadId}/read`, { method: 'POST' });
  }

  decideMessagingRequest(threadId: string, decision: 'accept' | 'decline') {
    return this.request<any>(`/messaging/threads/${threadId}/request-decision`, {
      method: 'POST',
      body: JSON.stringify({ decision }),
    });
  }

  toggleMessagingBlock(threadId: string, blocked: boolean) {
    return this.request<any>(`/messaging/threads/${threadId}/block`, {
      method: 'POST',
      body: JSON.stringify({ blocked }),
    });
  }

  reportMessagingThread(threadId: string, reason: string) {
    return this.request<any>(`/messaging/threads/${threadId}/report`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    });
  }
}

export function createNestJsApiClient(): NestJsApiClient | null {
  const baseUrl = import.meta.env.VITE_API_BASE_URL;
  if (!baseUrl) return null;

  return new NestJsApiClient({
    baseUrl,
    getAuthToken: async () => getCurrentFirebaseIdToken(),
  });
}
