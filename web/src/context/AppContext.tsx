import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { buildMemberPath, parseMemberRoute, parsePublicRoute, syncBrowserUrl } from '../utils/routing';
import {
  AgendaItem,
  AppState,
  CircleInviteRole,
  CircleWorkspaceTab,
  ConstitutionClause,
  DispatchedSittingNotice,
  ExperienceMode,
  GovernanceTab,
  GovMeeting,
  LanguageCode,
  MediationDossierStage,
  MemberPersonalTab,
  PersonaId,
  PersonaPermissionKey,
  PublicRoute,
  SystemStateMode,
  ToastMessage,
} from '../types/mycircle';
import { PERSONAS } from '../data/seedData';
import { clearDemoState, loadDemoState, saveDemoState } from '../services/demoRepository';
import {
  AgmArchiveExhibitSelection,
  AgmArchivePackDocument,
  MyCircleRepositorySuite,
  RepoResult,
} from '../services/repositories/contracts';
import { mockLocalRepository } from '../services/repositories/mockLocalRepository';
import { createNestJsApiClient, MeApiResponse } from '../services/repositories/nestJsClient';
import { firebaseSignOut, getCurrentFirebaseIdToken, subscribeFirebaseAuth } from '../services/firebase';
import {
  canGuestPerform,
  getGuestRestrictionMessage,
  GuestModeLevel,
  GuestRestrictedAction,
  loadGuestLikes,
  loadGuestMode,
  loadGuestSaves,
  saveGuestLikes,
  saveGuestMode,
  saveGuestSaves,
} from '../services/guestSession';
import {
  checkPersonaPermission,
  createLocalAuditEntry,
  generateNonIdentifyingReceipt,
  getWriteBlockReason,
  validateCreateElection,
  validateCreateMinutesDraft,
  validateCreateVoteOrPoll,
  validateElectionBallotSubmission,
  validateElectionEligibilityChange,
  validateElectionNomination,
  validateElectionTransition,
  validateIssueInvite,
  validateMinutesFinalisation,
  validateMinutesReview,
  validateMinutesSectionEdit,
  validateProposalStageTransition,
  validateRedeemInvite,
  validateRevokeInvite,
  validateSecretBallotSubmission,
  validateVoteClosure,
} from '../services/governanceGuards';

interface AppContextValue {
  state: AppState;
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  pushToast: (title: string, detail?: string, tone?: 'success' | 'info' | 'warning') => void;
  updateState: (updater: (prev: AppState) => AppState) => void;
  resetDemoData: () => void;

  // High-level navigation helpers
  setExperience: (exp: ExperienceMode) => void;
  navigatePublic: (route: PublicRoute) => void;
  enterMemberWorkspace: (tab?: MemberPersonalTab) => void;
  openCircleWorkspace: (circleId: string, tab?: CircleWorkspaceTab) => void;
  openGovernanceSuite: (circleId?: string, tab?: GovernanceTab) => void;
  setPersona: (personaId: PersonaId) => void;
  setActiveCircle: (circleId: string) => void;
  setSystemState: (mode: SystemStateMode) => void;
  setLanguage: (lang: LanguageCode) => void;
  toggleReducedMotion: () => void;
  toggleDemoBar: () => void;
  setCoverageDrawerOpen: (open: boolean) => void;
  startJourney: (journeyId: string | null) => void;
  setSearchOpen: (open: boolean) => void;

  // Derived helpers
  activePersona: (typeof PERSONAS)[PersonaId];
  apiUser: MeApiResponse | null;
  syncFromBackend: () => Promise<MeApiResponse | null>;
  signOutUser: () => Promise<void>;
  guestMode: GuestModeLevel;
  enterGuestMode: (level?: 'read-only' | 'interactive') => void;
  exitGuestMode: () => void;
  guestLikes: string[];
  guestSaves: string[];
  toggleGuestLike: (itemId: string) => void;
  toggleGuestSave: (itemId: string) => void;
  guestPrompt: { action: GuestRestrictedAction; message: string } | null;
  requireRegisteredAction: (action: GuestRestrictedAction) => boolean;
  dismissGuestPrompt: () => void;
  progressiveOnboarding: {
    interests: string[];
    step: 'welcome' | 'interests' | 'profile' | 'completed';
    completed: boolean;
    phone: string;
    discoverable: boolean;
    bannerDismissed: boolean;
  };
  saveProgressiveOnboarding: (patch: {
    interests?: string[];
    step?: 'welcome' | 'interests' | 'profile' | 'completed';
    completed?: boolean;
    phone?: string;
    locale?: 'en' | 'sw';
    discoverable?: boolean;
    bannerDismissed?: boolean;
  }) => Promise<void>;
  isWriteBlocked: boolean;
  writeBlockReason: string | null;

  // Domain actions
  respondInvitation: (invId: string, decision: 'Accepted' | 'Declined') => void;
  submitContribution: (payload: {
    circleId: string;
    amountKES: number;
    type: 'Contribution' | 'Loan Repayment' | 'Welfare Levy';
    channel: 'M-Pesa Paybill (External)' | 'Bank EFT (External)' | 'Sacco Standing Order';
    referenceCode: string;
    note: string;
  }) => void;
  reconcileLedgerEntry: (entryId: string) => void;
  toggleSaveOpportunity: (oppId: string) => void;
  applyOpportunity: (oppId: string, note: string) => void;
  withdrawOpportunity: (oppId: string) => void;
  createPassportShare: (recipient: string, purpose: string) => void;
  revokePassportShare: (shareId: string) => void;
  replyInboxThread: (threadId: string, body: string) => void;
  markThreadRead: (threadId: string) => void;
  submitWelfareRequest: (payload: {
    circleId: string;
    category: 'Medical Support' | 'Bereavement' | 'Emergency Relocation' | 'Education Hardship';
    requestedKES: number;
    summary: string;
  }) => void;
  advanceWelfareStatus: (reqId: string, status: 'Under Officer Review' | 'Approved for Support' | 'Closed', note: string) => void;
  submitDispute: (payload: { circleId: string; topic: string; summary: string }) => void;
  toggleProjectMilestone: (itemId: string, milestoneId: string) => void;

  // Governance actions (client-side demonstration RBAC & Spec 04 invariants enforced)
  rsvpMeeting: (meetingId: string, status: 'Attending' | 'Apologies') => void;
  scheduleMeeting: (payload: Omit<GovMeeting, 'id' | 'status' | 'rsvpStatus' | 'attendeesCheckedIn' | 'agendaCount'>) => void;
  toggleAttendeeCheckIn: (meetingId: string, memberName: string) => void;
  updateMeetingStatus: (meetingId: string, status: 'Postponed' | 'Cancelled', reason: string) => void;
  reorderAgendaItem: (itemId: string, direction: 'up' | 'down') => void;
  addAgendaItem: (item: Omit<AgendaItem, 'id' | 'order'>) => void;
  addProposalAmendment: (proposalId: string, changeSummary: string) => void;
  addProposalComment: (proposalId: string, body: string) => void;
  togglePinComment: (proposalId: string, commentId: string) => void;
  moderateComment: (proposalId: string, commentId: string, reason: string) => void;
  advanceProposalStage: (proposalId: string, nextStage: 'Open Discussion' | 'Voting' | 'Decided', officerNote: string) => void;
  // Member builders, Invitation Integrity & Onboarding
  createCircle: (payload: {
    name: string;
    type: string;
    location: string;
    monthlyDueKES: number;
    quorumPercent: number;
    secretBallotThresholdKES: number;
    description: string;
    visibility?: 'private' | 'discoverable';
    profileName?: string;
    cadence?: string;
    paybillRef?: string;
    noticeDays?: number;
    ordinaryMajorityPercent?: number;
    specialMajorityPercent?: number;
  }) => Promise<{ ok: true; circleId: string } | { ok: false; error: string }>;
  issueCircleInvite: (
    circleId: string,
    assignedRole: CircleInviteRole,
    targetContact: string,
    expiresInHours: number
  ) => string | null;
  revokeCircleInvite: (inviteId: string) => void;
  redeemCircleInvite: (rawCode: string) => { ok: boolean; message: string; circleId?: string };
  toggleOnboardingStep: (stepId: string) => void;
  setOnboardingDismissed: (dismissed: boolean) => void;

  // Governance builders & hardened lifecycle actions
  createVoteOrPoll: (
    circleId: string,
    payload: {
      kind: 'Formal Binding Vote' | 'Non-Binding Informal Poll';
      title: string;
      motionText: string;
      closesAt: string;
      secretBallot: boolean;
      options: string[];
    }
  ) => boolean;
  createElection: (
    circleId: string,
    payload: {
      officeTitle: string;
      termLabel: string;
      closesAt: string;
      quorumPercent: number;
      initialStatus: 'Nominations Open' | 'Voting Open';
      initialCandidates?: { name: string; manifesto: string }[];
    }
  ) => boolean;
  openElectionVoting: (electionId: string) => void;
  createMinutesDraft: (circleId: string, meetingId: string, openingSummary: string) => string | null;
  markMinutesReviewed: (minutesId: string) => void;
  castSecretBallot: (voteId: string, optionId: string) => string | null;
  castInformalPoll: (voteId: string, optionId: string) => void;
  closeAndValidateVote: (voteId: string) => void;
  nominateCandidate: (electionId: string, name: string, manifesto: string) => void;
  setCandidateEligibility: (electionId: string, candidateId: string, eligibility: 'Verified Eligible' | 'Ineligible') => void;
  castElectionBallot: (electionId: string, candidateId: string) => string | null;
  publishElectionResults: (electionId: string) => void;
  recordElectionAppointment: (electionId: string, appointeeName: string) => void;
  toggleResolutionCriterion: (resId: string, criterionId: string) => void;
  addResolutionEvidence: (resId: string, fileName: string) => void;
  bridgeResolutionToProject: (resId: string) => void;
  updateMinutesSection: (minutesId: string, sectionNum: number, content: string) => void;
  finaliseMinutes: (minutesId: string) => void;
  addMinutesAmendment: (minutesId: string, sectionNum: number, note: string) => void;
  publishNewRuleVersion: (circleId: string, quorumPercent: number, secretThresholdKES: number, summary: string) => void;

  // Schema v4 React-Independent Async Repository Methods (Single Backend Swap Seam)
  repositoryAdapterId: MyCircleRepositorySuite['adapterId'];
  simulateSignIn: (params: {
    method: 'email' | 'google' | 'passkey-preview';
    email: string;
    personaId?: PersonaId;
    enrollPasskeyPreview?: boolean;
  }) => Promise<boolean>;
  togglePasskeyDemoEnrollment: (enrolled: boolean) => Promise<boolean>;
  submitFictionalKyc: (params: {
    syntheticIdRef: string;
    fictionalCounty: string;
    fictionalWard: string;
    standingDeclaration: string;
    confirmedSyntheticOnly: boolean;
  }) => Promise<boolean>;
  reviewFictionalKyc: (params: {
    targetPersonaId: PersonaId;
    decision: 'Mock Review Approved' | 'Resubmission Requested';
    officerNote: string;
  }) => Promise<boolean>;
  ingestStatementBatch: (params: {
    circleId: string;
    rawInput: string;
    sourceLabel: string;
  }) => Promise<boolean>;
  reviewStatementMatch: (params: {
    rowId: string;
    approveForReconciliation: boolean;
    treasurerNote?: string;
  }) => Promise<boolean>;
  commitReviewedMatches: (params: { circleId: string; rowIds: string[] }) => Promise<boolean>;
  applyConstitutionTemplate: (circleId: string, templateKey: 'chama' | 'investment' | 'welfare') => Promise<boolean>;
  saveConstitutionDraftClause: (circleId: string, clause: ConstitutionClause) => Promise<boolean>;
  updateConstitutionNoticePolicy: (circleId: string, noticeDays: number, frameworkLabel: string) => Promise<boolean>;
  adoptConstitutionVersion: (circleId: string, adoptionSummary: string) => Promise<boolean>;
  assembleAgmArchivePack: (params: {
    circleId: string;
    meetingId?: string;
    exhibits: AgmArchiveExhibitSelection;
  }) => Promise<AgmArchivePackDocument | null>;
  dispatchSittingNotice: (params: {
    circleId: string;
    meetingId: string;
    noticeType: DispatchedSittingNotice['noticeType'];
    channel: DispatchedSittingNotice['channel'];
    language: LanguageCode;
    daysBeforeSitting: number;
    previewText: string;
  }) => Promise<boolean>;
  updateMediationStage: (dossierId: string, nextStage: MediationDossierStage, note?: string) => Promise<boolean>;
  toggleMediationChecklistItem: (dossierId: string, itemId: string) => Promise<boolean>;
  addNeutralMediationNote: (dossierId: string, body: string) => Promise<boolean>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({
  children,
  repository = mockLocalRepository,
}: {
  children: React.ReactNode;
  repository?: MyCircleRepositorySuite;
}) {
  const [state, setState] = useState<AppState>(loadDemoState);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [apiUser, setApiUser] = useState<MeApiResponse | null>(null);

  useEffect(() => {
    saveDemoState(state);
  }, [state]);

  useEffect(() => {
    const syncFromLocation = () => {
      const pathname = window.location.pathname;
      const publicRoute = parsePublicRoute(pathname);
      const memberRoute = parseMemberRoute(pathname);
      const historyExperience =
        window.history.state &&
        typeof window.history.state === 'object' &&
        'myCircleExperience' in window.history.state
          ? window.history.state.myCircleExperience
          : null;

      setState((prev) => {
        if (pathname === '/admin' || pathname.startsWith('/admin/')) {
          return { ...prev, experience: 'admin' };
        }
        const isKnownMemberCircle =
          memberRoute?.scope === 'circle' &&
          prev.circles.some((circle) => circle.id === memberRoute.circleId);
        const shouldUsePublicRoute =
          publicRoute !== null &&
          (historyExperience === 'public' ||
            (historyExperience !== 'member' &&
              (pathname === '/' || !memberRoute || !isKnownMemberCircle)));

        if (shouldUsePublicRoute && publicRoute) {
          return { ...prev, experience: 'public', publicRoute };
        }

        if (!memberRoute) return prev;
        if (memberRoute.scope === 'circle' && !isKnownMemberCircle) return prev;

        if (memberRoute.scope === 'personal') {
          return {
            ...prev,
            experience: 'member',
            workspaceScope: 'personal',
            memberTab: memberRoute.personalTab,
          };
        }
        return {
          ...prev,
          experience: 'member',
          workspaceScope: 'circle',
          activeCircleId: memberRoute.circleId,
          circleTab: memberRoute.circleTab,
          governanceTab: memberRoute.govTab ?? prev.governanceTab,
        };
      });
    };
    syncFromLocation();
    window.addEventListener('popstate', syncFromLocation);
    return () => window.removeEventListener('popstate', syncFromLocation);
  }, []);

  useEffect(() => {
    if (state.reducedMotion) {
      document.documentElement.classList.add('reduce-motion');
    } else {
      document.documentElement.classList.remove('reduce-motion');
    }
  }, [state.reducedMotion]);

  // Global `/` search shortcut in authenticated workspaces
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (
        e.key === '/' &&
        state.experience !== 'public' &&
        !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement)
      ) {
        e.preventDefault();
        setState((prev) => ({ ...prev, searchOpen: true }));
      }
      if (e.key === 'Escape') {
        if (state.searchOpen) {
          setState((prev) => ({ ...prev, searchOpen: false }));
        } else if (state.coverageDrawerOpen) {
          setState((prev) => ({ ...prev, coverageDrawerOpen: false }));
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [state.experience, state.searchOpen, state.coverageDrawerOpen]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (title: string, detail?: string, tone: 'success' | 'info' | 'warning' = 'success') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, detail, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    },
    []
  );

  const updateState = useCallback((updater: (prev: AppState) => AppState) => {
    setState(updater);
  }, []);

  const resolveDbCircleId = useCallback(
    (workspaceOrCircleId: string): string | null => {
      if (!apiUser) return null;
      const found = apiUser.memberships.find(
        (m) =>
          m.circleId === workspaceOrCircleId ||
          m.circle.slug === workspaceOrCircleId ||
          (m.circle.configJson?.workspaceId as string) === workspaceOrCircleId,
      );
      return found ? found.circleId : null;
    },
    [apiUser],
  );

  const syncFromBackend = useCallback(async (): Promise<MeApiResponse | null> => {
    const client = createNestJsApiClient();
    if (!client) return null;
    try {
      const me = await client.getMe();
      setApiUser(me);

      const matchedEntry = Object.values(PERSONAS).find(
        (p) => me.email && p.email.toLowerCase() === me.email.toLowerCase(),
      );

      const liveThreads: AppState['inbox'] = [];
      const liveLedger: AppState['ledger'] = [];
      const liveLoans: AppState['loans'] = [];
      const liveWelfare: AppState['welfareRequests'] = [];
      const liveDisputes: AppState['disputes'] = [];
      const liveGoalsProjects: AppState['goalsProjects'] = [];
      const liveInvites: AppState['circleInviteCodes'] = [];
      const liveMeetings: AppState['meetings'] = [];
      const liveMinutes: AppState['minutes'] = [];
      const liveVotes: AppState['votes'] = [];
      const liveElections: AppState['elections'] = [];
      const liveMemberRoles: AppState['circleMemberRoles'] = {};

      // Global / Personal endpoints
      const [oppsRes, skillsRes, passportRes] = await Promise.allSettled([
        client.listOpportunities(),
        client.listSkills(),
        client.listPassportShares(),
      ]);

      const liveOpportunities: AppState['opportunities'] =
        oppsRes.status === 'fulfilled'
          ? oppsRes.value.map((o) => ({
              id: `api-opp-${o.id}`,
              title: o.title,
              organization: 'MyCircle Ecosystem Network',
              circleSource: o.audience === 'circle' ? 'Member Circle' : 'Verified Circle Network',
              category: o.title.toLowerCase().includes('procurement')
                ? 'Supplier Contract'
                : o.title.toLowerCase().includes('audit') || o.title.toLowerCase().includes('tender')
                  ? 'Tender'
                  : 'Co-Investment',
              location: 'Nairobi & Regional Kenya',
              valueLabel: 'Verified Circle Brief',
              deadline: '2026-12-31',
              description: `${o.title} (${o.audience} scope · synced from PostgreSQL).`,
              requirements: ['Active Circle Standing', 'Verified Governance Profile'],
              saved: false,
            }))
          : [];

      const liveSkills: AppState['skills'] = [];
      if (skillsRes.status === 'fulfilled') {
        for (const sp of skillsRes.value) {
          if (sp.userId === me.id && Array.isArray(sp.skills)) {
            sp.skills.forEach((sk, idx) => {
              liveSkills.push({
                id: `api-sk-${sp.id}-${idx}`,
                name: sk,
                category: 'Verified Domain Skill',
                level: sp.mentoring ? 'Mentor' : 'Practitioner',
                offeringExchange: sp.mentoring,
              });
            });
          }
        }
      }

      const livePassportShares: AppState['passportShares'] =
        passportRes.status === 'fulfilled'
          ? passportRes.value.map((ps) => ({
              id: `api-ps-${ps.id}`,
              recipient: ps.scopeJson?.recipient || 'Authorized Institution',
              purpose: ps.scopeJson?.purpose || 'Standing Attestation',
              createdAt: ps.createdAt.slice(0, 10),
              expiresAt: '2027-06-30',
              categories: ['Contributions', 'Attendance', 'Officer Roles'],
              status: ps.status === 'revoked' ? 'Revoked' : 'Active',
              tokenCode: `MC-PASS-${ps.id.slice(0, 4).toUpperCase()}-KE`,
            }))
          : [];

      for (const m of me.memberships) {
        if (m.status !== 'active') continue;
        const workspaceId = (m.circle.configJson?.workspaceId as string) || m.circle.id;

        const [
          membersRes,
          invitesRes,
          annsRes,
          contribRes,
          loansRes,
          welfareRes,
          disputesRes,
          projectsRes,
          goalsRes,
          meetRes,
          minutesRes,
          voteRes,
          electionsRes,
        ] = await Promise.allSettled([
          client.listCircleMembers(m.circleId),
          client.listInvites(m.circleId),
          client.listAnnouncements(m.circleId),
          client.listContributions(m.circleId),
          client.listLoans(m.circleId),
          client.listWelfareCases(m.circleId),
          client.listDisputes(m.circleId),
          client.listProjects(m.circleId),
          client.listGoals(m.circleId),
          client.listMeetings(m.circleId),
          client.listMinutes(m.circleId),
          client.listVotes(m.circleId),
          client.listElections(m.circleId),
        ]);

        if (membersRes.status === 'fulfilled') {
          const roleMap: Partial<Record<PersonaId, string[]>> = {};
          for (const mem of membersRes.value) {
            const pMatch = Object.values(PERSONAS).find(
              (p) => p.name.toLowerCase() === mem.profileName.toLowerCase(),
            );
            if (pMatch) {
              roleMap[pMatch.id] = mem.roles.map((r) => r.role.name);
            }
          }
          if (Object.keys(roleMap).length > 0) {
            liveMemberRoles[workspaceId] = roleMap;
          }
        }

        if (invitesRes.status === 'fulfilled') {
          for (const inv of invitesRes.value) {
            const mappedStatus: AppState['circleInviteCodes'][number]['status'] =
              inv.status === 'redeemed'
                ? 'Redeemed'
                : inv.status === 'revoked'
                  ? 'Revoked'
                  : inv.status === 'expired'
                    ? 'Expired'
                    : 'Active';
            liveInvites.push({
              id: `api-inv-${inv.id}`,
              code: inv.code,
              circleId: workspaceId,
              circleName: m.circle.name,
              targetContact: 'Invited Member (PostgreSQL)',
              assignedRole: (inv.assignedRole as CircleInviteRole) || 'Voting Member',
              issuedByPersonaId: matchedEntry?.id ?? 'david',
              issuedByName: me.displayName,
              createdAt: inv.createdAt,
              expiresAt: inv.expiresAt,
              singleUse: true,
              status: mappedStatus,
            });
          }
        }

        if (annsRes.status === 'fulfilled') {
          for (const a of annsRes.value) {
            const ts = a.createdAt.slice(0, 16).replace('T', ' ');
            liveThreads.push({
              id: `api-ann-${a.id}`,
              subject: a.title,
              senderName: m.circle.name,
              senderRole: m.roles[0]?.role.name ?? 'Circle Notice',
              circleName: m.circle.name,
              category: 'Governance',
              confidential: false,
              unread: true,
              timestamp: ts,
              safePreview: a.body.slice(0, 110),
              messages: [
                {
                  id: `msg-${a.id}`,
                  author: m.circle.name,
                  time: ts,
                  body: a.body,
                },
              ],
            });
          }
        }

        if (contribRes.status === 'fulfilled') {
          for (const c of contribRes.value) {
            liveLedger.push({
              id: `api-led-${c.id}`,
              circleId: workspaceId,
              memberName: c.userId === me.id ? me.displayName : 'Circle Member',
              type: 'Contribution',
              amountKES: c.amountKes,
              date: c.createdAt.slice(0, 10),
              channel: 'M-Pesa Paybill (External)',
              referenceCode: `DB-${c.id.slice(0, 8).toUpperCase()}`,
              status: c.reconciliationType === 'provider_verified' ? 'Sample Reconciled' : 'Member-Submitted Pending',
              note: `Synced from PostgreSQL (${c.reconciliationType})`,
            });
          }
        }

        if (loansRes.status === 'fulfilled') {
          for (const ln of loansRes.value) {
            liveLoans.push({
              id: `api-loan-${ln.id}`,
              circleId: workspaceId,
              borrowerName: ln.borrowerUserId === me.id ? me.displayName : 'Verified Circle Member',
              purpose: 'Circle Working Capital & Development Facility',
              principalKES: ln.principalKes,
              balanceKES: ln.status === 'repaid' ? 0 : Math.round(ln.principalKes * 0.65),
              monthlyInstallmentKES: Math.round(ln.principalKes / 10),
              dueDate: '2027-03-15',
              status: ln.status === 'repaid' ? 'Completed' : ln.status === 'requested' ? 'Pending Review' : 'Active',
              guarantors: ['Verified Circle Guarantors'],
            });
          }
        }

        if (welfareRes.status === 'fulfilled') {
          for (const w of welfareRes.value) {
            const cat: AppState['welfareRequests'][number]['category'] = w.title.toLowerCase().includes('bereavement')
              ? 'Bereavement'
              : w.title.toLowerCase().includes('education')
                ? 'Education Hardship'
                : 'Medical Support';
            const st: AppState['welfareRequests'][number]['status'] =
              w.status === 'approved'
                ? 'Approved for Support'
                : w.status === 'closed'
                  ? 'Closed'
                  : w.status === 'under_review'
                    ? 'Under Officer Review'
                    : 'Private Intake';
            liveWelfare.push({
              id: `api-wel-${w.id}`,
              circleId: workspaceId,
              requesterName: w.subjectUserId === me.id ? me.displayName : 'Confidential Member Case',
              category: cat,
              requestedKES: 40000,
              submittedAt: w.createdAt.slice(0, 10),
              status: st,
              confidentialSummary: w.title,
              isOwnRequest: w.subjectUserId === me.id,
            });
          }
        }

        if (disputesRes.status === 'fulfilled') {
          for (const d of disputesRes.value) {
            const st: AppState['disputes'][number]['stage'] =
              d.status === 'resolved'
                ? 'Resolved'
                : d.status === 'mediation'
                  ? 'Voluntary Mediation Scheduled'
                  : 'Neutral Intake';
            liveDisputes.push({
              id: `api-disp-${d.id}`,
              circleId: workspaceId,
              reference: `MED-${workspaceId.toUpperCase()}-${d.id.slice(0, 4).toUpperCase()}`,
              topic: d.summary.slice(0, 64),
              filedAt: d.createdAt.slice(0, 10),
              stage: st,
              mediator: d.reviewerUserId ? 'Assigned Neutral Reviewer' : 'Awaiting Voluntary Mediator Pairing',
              summary: d.summary,
              confidential: true,
            });
          }
        }

        if (projectsRes.status === 'fulfilled') {
          for (const pr of projectsRes.value) {
            liveGoalsProjects.push({
              id: `api-proj-${pr.id}`,
              circleId: workspaceId,
              kind: 'Project',
              title: pr.title,
              owner: 'Circle Project Committee',
              progress: pr.status === 'completed' ? 100 : 60,
              dueDate: '2027-04-30',
              status: pr.status === 'completed' ? 'Completed' : 'On Track',
              description: `${pr.title} (PostgreSQL record).`,
              milestones: [
                { id: `ms-${pr.id}-1`, label: 'Governance resolution & scope sign-off', done: true },
                { id: `ms-${pr.id}-2`, label: 'Execution & milestone verification', done: pr.status === 'completed' },
              ],
            });
          }
        }

        if (goalsRes.status === 'fulfilled') {
          for (const gl of goalsRes.value) {
            liveGoalsProjects.push({
              id: `api-goal-${gl.id}`,
              circleId: workspaceId,
              kind: 'Goal',
              title: gl.title,
              owner: 'Circle Treasury & Committee',
              targetKES: 500000,
              raisedKES: 325000,
              progress: gl.status === 'completed' ? 100 : 65,
              dueDate: '2027-06-30',
              status: gl.status === 'completed' ? 'Completed' : 'On Track',
              description: `${gl.title} (PostgreSQL record).`,
              milestones: [
                { id: `gms-${gl.id}-1`, label: 'Target ratified by Circle sitting', done: true },
                { id: `gms-${gl.id}-2`, label: 'Full reserve threshold reached', done: gl.status === 'completed' },
              ],
            });
          }
        }

        if (meetRes.status === 'fulfilled') {
          for (const mt of meetRes.value) {
            liveMeetings.push({
              id: `api-mtg-${mt.id}`,
              circleId: workspaceId,
              title: mt.title,
              meetingType: 'Monthly Ordinary',
              date: mt.scheduledAt.slice(0, 10),
              timeEAT: mt.scheduledAt.slice(11, 16) + ' EAT',
              location: 'Hybrid · Nairobi & Video',
              quorumRequired: 60,
              attendeesCheckedIn: [],
              totalEligible: 28,
              chairperson: 'David Njoroge',
              secretary: 'Grace Mwangi',
              rsvpStatus: 'Pending',
              status:
                mt.status === 'completed'
                  ? 'Completed'
                  : mt.status === 'postponed'
                    ? 'Postponed'
                    : mt.status === 'cancelled'
                      ? 'Cancelled'
                      : 'Scheduled',
              agendaCount: 4,
            });
          }
        }

        if (minutesRes.status === 'fulfilled') {
          for (const mn of minutesRes.value) {
            const st: AppState['minutes'][number]['status'] =
              mn.stage === 'locked' ? 'Finalised & Locked' : mn.stage === 'reviewed' ? 'Reviewed' : 'Draft';
            liveMinutes.push({
              id: `api-min-${mn.id}`,
              circleId: workspaceId,
              meetingId: `api-mtg-${mn.meetingId}`,
              meetingTitle: `${m.circle.name} Official Sitting Minutes`,
              meetingDate: mn.createdAt.slice(0, 10),
              code: `MIN-${workspaceId.toUpperCase()}-${mn.id.slice(0, 4).toUpperCase()}`,
              status: st,
              chairperson: 'David Njoroge',
              secretary: 'Grace Mwangi',
              quorumRecorded: 'Quorum Verified (PostgreSQL)',
              sections: Array.isArray(mn.sectionsJson) && mn.sectionsJson.length > 0
                ? mn.sectionsJson
                : [{ num: 1, title: 'Meeting Record', content: 'Synced from PostgreSQL.' }],
              amendments: [],
            });
          }
        }

        if (voteRes.status === 'fulfilled') {
          for (const v of voteRes.value) {
            liveVotes.push({
              id: `api-vote-${v.id}`,
              code: `VOTE-${v.id.slice(0, 4).toUpperCase()}`,
              circleId: workspaceId,
              kind: 'Formal Binding Vote',
              title: v.title,
              motionText: `Governance resolution (${v.ballotType} ballot · ${v.quorumPct}% quorum required).`,
              secretBallot: v.ballotType === 'secret',
              status: v.status === 'closed' ? 'Closed & Validated' : 'Open',
              quorumRequired: v.quorumPct,
              eligibleVoters: 28,
              castCount: v.status === 'closed' ? 22 : 14,
              options: [
                { id: 'approve', label: 'Approve Resolution', count: v.status === 'closed' ? 19 : 12 },
                { id: 'reject', label: 'Decline / Defer', count: v.status === 'closed' ? 3 : 2 },
              ],
              closesAt: '2026-12-20 18:00 EAT',
              ruleReference: 'GOV-RULE-KBC-v2.1',
              receiptByPersona: {},
            });
          }
        }

        if (electionsRes.status === 'fulfilled') {
          for (const el of electionsRes.value) {
            const st: AppState['elections'][number]['status'] =
              el.stage === 'closed'
                ? 'Results Published'
                : el.stage === 'open'
                  ? 'Voting Open'
                  : 'Nominations Open';
            const cands = Array.isArray(el.candidatesJson) ? el.candidatesJson : [];
            liveElections.push({
              id: `api-el-${el.id}`,
              circleId: workspaceId,
              officeTitle: el.title,
              termLabel: '2027–2028 Term',
              status: st,
              quorumRequired: 17,
              eligibleVoters: 28,
              castCount: cands.reduce((acc, c) => acc + (c.votes ?? 0), 0),
              closesAt: '2026-12-28 18:00 EAT',
              candidates: cands.map((c, idx) => ({
                id: c.id || `cand-${idx}`,
                name: c.name,
                standing: 'Verified Standing',
                manifesto: `Candidate for ${c.role || 'Office Bearer'}.`,
                nominatedBy: 'Circle Nomination Committee',
                eligibility: c.eligible === false ? 'Pending Review' : 'Verified Eligible',
                votes: c.votes ?? 0,
              })),
              receiptByPersona: {},
            });
          }
        }
      }

      const liveCircles: AppState['circles'] = me.memberships.map((m) => {
        const cfg = (m.circle.configJson ?? {}) as Record<string, unknown>;
        const workspaceId = (cfg.workspaceId as string) || m.circleId;
        const isArchived = m.status === 'archived';
        const circleContribs = liveLedger
          .filter((l) => l.circleId === workspaceId && l.status === 'Sample Reconciled')
          .reduce((sum, l) => sum + l.amountKES, 0);
        const circlePending = liveLedger
          .filter((l) => l.circleId === workspaceId && l.status !== 'Sample Reconciled')
          .reduce((sum, l) => sum + l.amountKES, 0);
        const nextMtg = liveMeetings.find((mt) => mt.circleId === workspaceId && mt.status === 'Scheduled');
        const memCount = (cfg.memberCount as number) ?? 25;
        return {
          id: workspaceId,
          slug: m.circle.slug,
          name: m.circle.name,
          type: (cfg.category as string) || m.circle.type,
          status: isArchived ? 'Archived' : 'Active',
          location: (cfg.region as string) || 'Nairobi, Kenya',
          ruleVersion: `GOV-RULE-${workspaceId.slice(0, 4).toUpperCase()}-v2.1`,
          quorumPercent: 60,
          memberCount: memCount,
          eligibleVoters: memCount,
          treasurySampleKES: circleContribs,
          pendingContributionsKES: circlePending,
          monthlyDueKES: (cfg.monthlyContributionKES as number) ?? 5000,
          nextMeetingDate: nextMtg ? `${nextMtg.date} · ${nextMtg.timeEAT}` : (cfg.meetingCadence as string) || 'Monthly',
          myStanding: isArchived ? 'Read-Only Archive' : 'In Good Standing',
          description: (cfg.description as string) || (cfg.tagline as string) || `${m.circle.name} workspace.`,
        };
      });

      setState((prev) => {
        const nextPersonaId = matchedEntry ? matchedEntry.id : prev.activePersonaId;
        const activeIdStillValid = liveCircles.some((c) => c.id === prev.activeCircleId);
        const nextActiveCircleId = activeIdStillValid
          ? prev.activeCircleId
          : liveCircles.find((c) => c.status === 'Active')?.id ?? liveCircles[0]?.id ?? prev.activeCircleId;

        return {
          ...prev,
          activePersonaId: nextPersonaId,
          activeCircleId: nextActiveCircleId,
          circles: liveCircles,
          circleMemberRoles: liveMemberRoles,
          circleInviteCodes: liveInvites,
          inbox: liveThreads,
          ledger: liveLedger,
          loans: liveLoans,
          welfareRequests: liveWelfare,
          disputes: liveDisputes,
          goalsProjects: liveGoalsProjects,
          opportunities: liveOpportunities,
          skills: liveSkills,
          passportShares: livePassportShares,
          meetings: liveMeetings,
          minutes: liveMinutes,
          votes: liveVotes,
          elections: liveElections,
        };
      });
      return me;
    } catch {
      // Backend offline or user not yet authenticated
      return null;
    }
  }, []);

  const signOutUser = useCallback(async () => {
    try {
      await firebaseSignOut();
    } catch {
      // Ignore Firebase sign-out errors
    }
    setApiUser(null);
    setGuestModeState('off');
    saveGuestMode('off');
    saveGuestLikes([]);
    saveGuestSaves([]);
    setState((prev) => ({
      ...clearDemoState(),
      language: prev.language,
      reducedMotion: prev.reducedMotion,
      experience: 'public',
      publicRoute: '/',
    }));
    syncBrowserUrl('/', false, 'public');
    pushToast('Signed Out', 'Your session has ended safely.', 'info');
  }, [pushToast]);

  const [guestMode, setGuestModeState] = useState<GuestModeLevel>(() => loadGuestMode());
  const [guestLikes, setGuestLikes] = useState<string[]>(() => loadGuestLikes());
  const [guestSaves, setGuestSaves] = useState<string[]>(() => loadGuestSaves());
  const [guestPrompt, setGuestPrompt] = useState<{
    action: GuestRestrictedAction;
    message: string;
  } | null>(null);

  const [progressiveOnboarding, setProgressiveOnboarding] = useState<{
    interests: string[];
    step: 'welcome' | 'interests' | 'profile' | 'completed';
    completed: boolean;
    phone: string;
    discoverable: boolean;
    bannerDismissed: boolean;
  }>(() => {
    try {
      const raw = window.localStorage.getItem('mycircle:progressive-onboarding:active');
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore
    }
    return {
      interests: [],
      step: 'welcome',
      completed: false,
      phone: '',
      discoverable: false,
      bannerDismissed: false,
    };
  });

  // Hydrate progressive onboarding from apiUser when signed in.
  useEffect(() => {
    if (!apiUser) return;
    const key = `mycircle:progressive-onboarding:${apiUser.id}`;
    let local: Partial<typeof progressiveOnboarding> = {};
    try {
      const raw = window.localStorage.getItem(key);
      if (raw) local = JSON.parse(raw);
    } catch {
      // ignore
    }
    const interests =
      Array.isArray(apiUser.interestsJson) && apiUser.interestsJson.length > 0
        ? apiUser.interestsJson
        : local.interests ?? [];
    const step =
      (apiUser.onboardingStep as typeof progressiveOnboarding.step) ||
      local.step ||
      'welcome';
    const completed = Boolean(apiUser.onboardingCompleted ?? local.completed ?? false);
    const next = {
      interests,
      step,
      completed,
      phone: apiUser.phone ?? local.phone ?? '',
      discoverable: Boolean(apiUser.discoverable ?? local.discoverable ?? false),
      bannerDismissed: Boolean(local.bannerDismissed ?? false),
    };
    setProgressiveOnboarding(next);
    try {
      window.localStorage.setItem(key, JSON.stringify(next));
      window.localStorage.setItem('mycircle:progressive-onboarding:active', JSON.stringify(next));
    } catch {
      // ignore
    }
  }, [apiUser]);

  // Turn off guest mode after registration/sign-in and preserve guest saves.
  useEffect(() => {
    if (!apiUser) return;
    if (guestMode !== 'off') {
      setGuestModeState('off');
      saveGuestMode('off');
    }
    if (guestSaves.length > 0) {
      setState((prev) => ({
        ...prev,
        opportunities: prev.opportunities.map((o) =>
          guestSaves.includes(o.id) ? { ...o, saved: true } : o,
        ),
      }));
    }
  }, [apiUser, guestMode, guestSaves]);

  const enterGuestMode = useCallback(
    (level: 'read-only' | 'interactive' = 'interactive') => {
      setGuestModeState(level);
      saveGuestMode(level);
      setState((prev) => ({
        ...prev,
        experience: 'public',
        publicRoute: '/explore',
      }));
      pushToast(
        level === 'read-only' ? 'Read-Only Guest Mode' : 'Interactive Guest Mode',
        level === 'read-only'
          ? 'Browsing public content in read-only mode.'
          : 'You can like and save public items locally on this device.',
        'info',
      );
    },
    [pushToast],
  );

  const exitGuestMode = useCallback(() => {
    setGuestModeState('off');
    saveGuestMode('off');
    saveGuestLikes([]);
    saveGuestSaves([]);
  }, []);

  const dismissGuestPrompt = useCallback(() => {
    setGuestPrompt(null);
  }, []);

  const requireRegisteredAction = useCallback(
    (action: GuestRestrictedAction): boolean => {
      if (apiUser) return true;
      setGuestPrompt({
        action,
        message: getGuestRestrictionMessage(action),
      });
      return false;
    },
    [apiUser],
  );

  const toggleGuestLike = useCallback(
    (itemId: string) => {
      if (!apiUser && !canGuestPerform(guestMode, 'like')) {
        setGuestPrompt({
          action: 'like',
          message: getGuestRestrictionMessage('like'),
        });
        return;
      }
      setGuestLikes((prev) => {
        const next = prev.includes(itemId)
          ? prev.filter((id) => id !== itemId)
          : [...prev, itemId];
        saveGuestLikes(next);
        return next;
      });
    },
    [apiUser, guestMode],
  );

  const toggleGuestSave = useCallback(
    (itemId: string) => {
      if (!apiUser && !canGuestPerform(guestMode, 'save')) {
        setGuestPrompt({
          action: 'save',
          message: getGuestRestrictionMessage('save'),
        });
        return;
      }
      setGuestSaves((prev) => {
        const next = prev.includes(itemId)
          ? prev.filter((id) => id !== itemId)
          : [...prev, itemId];
        saveGuestSaves(next);
        return next;
      });
      pushToast('Saved Locally', 'Your saved item will be preserved when you sign up.', 'info');
    },
    [apiUser, guestMode, pushToast],
  );

  const saveProgressiveOnboarding = useCallback(
    async (patch: {
      interests?: string[];
      step?: 'welcome' | 'interests' | 'profile' | 'completed';
      completed?: boolean;
      phone?: string;
      locale?: 'en' | 'sw';
      discoverable?: boolean;
      bannerDismissed?: boolean;
    }) => {
      setProgressiveOnboarding((prev) => {
        const next = {
          ...prev,
          ...(patch.interests !== undefined ? { interests: patch.interests } : {}),
          ...(patch.step !== undefined ? { step: patch.step } : {}),
          ...(patch.completed !== undefined ? { completed: patch.completed } : {}),
          ...(patch.phone !== undefined ? { phone: patch.phone } : {}),
          ...(patch.discoverable !== undefined ? { discoverable: patch.discoverable } : {}),
          ...(patch.bannerDismissed !== undefined ? { bannerDismissed: patch.bannerDismissed } : {}),
        };
        try {
          const key = apiUser?.id
            ? `mycircle:progressive-onboarding:${apiUser.id}`
            : 'mycircle:progressive-onboarding:active';
          window.localStorage.setItem(key, JSON.stringify(next));
          window.localStorage.setItem('mycircle:progressive-onboarding:active', JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });

      if (patch.locale) {
        setState((prev) => ({ ...prev, language: patch.locale! }));
      }

      if (apiUser) {
        try {
          const client = createNestJsApiClient();
          if (client) {
            const updated = await client.updateUserOnboarding({
              interestsJson: patch.interests,
              onboardingStep: patch.step,
              onboardingCompleted: patch.completed,
              phone: patch.phone,
              locale: patch.locale,
              discoverable: patch.discoverable,
            });
            setApiUser((prev) => (prev ? { ...prev, ...updated } : prev));
          }
        } catch {
          // Persisted locally; will sync when backend is reachable.
        }
      }
    },
    [apiUser],
  );

  useEffect(() => {
    const unsub = subscribeFirebaseAuth((fbUser) => {
      if (fbUser) {
        syncFromBackend();
      } else {
        setApiUser(null);
      }
    });
    return unsub;
  }, [syncFromBackend]);

  const basePersona = PERSONAS[state.activePersonaId];
  const activePersona = React.useMemo(() => {
    if (!apiUser) return basePersona;

    // Overlay real PostgreSQL roles & permissions when authenticated via Firebase
    const rolesByCircle: Record<string, string[]> = {};
    const permSet = new Set<string>();
    for (const m of apiUser.memberships) {
      const key = (m.circle.configJson?.workspaceId as string) || m.circle.slug;
      rolesByCircle[key] = m.roles.map((r) => r.role.name);
      if (m.status === 'active') {
        for (const r of m.roles) {
          if (Array.isArray(r.role.permissionsJson)) {
            r.role.permissionsJson.forEach((p) => permSet.add(p));
          }
        }
      }
    }

    const initials = apiUser.displayName
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((s) => s[0].toUpperCase())
      .join('') || basePersona.initials;

    const hasPerm = (k: PersonaPermissionKey) => permSet.has(k) || permSet.has('*');

    return {
      ...basePersona,
      name: apiUser.displayName || basePersona.name,
      shortName: apiUser.displayName.split(' ')[0] || basePersona.shortName,
      initials,
      email: apiUser.email || basePersona.email,
      phone: apiUser.phone || basePersona.phone,
      rolesByCircle: Object.keys(rolesByCircle).length > 0 ? rolesByCircle : basePersona.rolesByCircle,
      permissions: {
        canScheduleMeetings: hasPerm('canScheduleMeetings'),
        canManageAttendance: hasPerm('canManageAttendance'),
        canReviewProposals: hasPerm('canReviewProposals'),
        canModerateDiscussion: hasPerm('canModerateDiscussion'),
        canCloseVotes: hasPerm('canCloseVotes'),
        canManageElections: hasPerm('canManageElections'),
        canFinaliseMinutes: hasPerm('canFinaliseMinutes'),
        canEditGovRules: hasPerm('canEditGovRules'),
        canReconcileMoney: hasPerm('canReconcileMoney'),
        canReviewWelfare: hasPerm('canReviewWelfare'),
      },
    };
  }, [apiUser, basePersona]);
  const currentCircle = state.circles.find((c) => c.id === state.activeCircleId);

  const writeBlockReason = getWriteBlockReason(state.systemState, currentCircle);
  const isWriteBlocked = Boolean(writeBlockReason);

  const guardWrite = useCallback((): boolean => {
    if (writeBlockReason) {
      pushToast('Action Unavailable in Current State', writeBlockReason, 'warning');
      return false;
    }
    return true;
  }, [writeBlockReason, pushToast]);

  const guardPermission = useCallback(
    (perm: PersonaPermissionKey): boolean => {
      if (!guardWrite()) return false;
      const res = checkPersonaPermission(activePersona, perm);
      if (!res.allowed) {
        pushToast(res.title ?? 'Officer Permission Required', res.reason, 'warning');
        return false;
      }
      return true;
    },
    [guardWrite, activePersona, pushToast]
  );

  const resetDemoData = useCallback(() => {
    setState(clearDemoState());
    pushToast('Demo Data Reset', 'All circles, ballots, ledgers, audit logs, and privacy settings restored to initial seed.', 'info');
  }, [pushToast]);

  const setExperience = useCallback((experience: ExperienceMode) => {
    setState((prev) => ({ ...prev, experience }));
    window.scrollTo({ top: 0, behavior: state.reducedMotion ? 'auto' : 'smooth' });
  }, [state.reducedMotion]);

  const navigatePublic = useCallback((publicRoute: PublicRoute) => {
    setState((prev) => ({ ...prev, experience: 'public', publicRoute }));
    syncBrowserUrl(publicRoute, false, 'public');
    window.scrollTo({ top: 0, behavior: state.reducedMotion ? 'auto' : 'smooth' });
  }, [state.reducedMotion]);

  const enterMemberWorkspace = useCallback((memberTab: MemberPersonalTab = 'home') => {
    setState((prev) => ({
      ...prev,
      experience: 'member',
      workspaceScope: 'personal',
      memberTab,
    }));
    syncBrowserUrl(buildMemberPath({ scope: 'personal', personalTab: memberTab }));
    window.scrollTo({ top: 0, behavior: state.reducedMotion ? 'auto' : 'smooth' });
  }, [state.reducedMotion]);

  const openCircleWorkspace = useCallback((circleId: string, circleTab: CircleWorkspaceTab = 'overview') => {
    setState((prev) => ({
      ...prev,
      experience: 'member',
      workspaceScope: 'circle',
      activeCircleId: circleId,
      circleTab,
      governanceTab: circleTab === 'meetings' ? 'overview' : prev.governanceTab,
    }));
    syncBrowserUrl(
      buildMemberPath({
        scope: 'circle',
        circleId,
        circleTab,
        govTab: circleTab === 'meetings' ? 'overview' : undefined,
      }),
    );
    window.scrollTo({ top: 0, behavior: state.reducedMotion ? 'auto' : 'smooth' });
  }, [state.reducedMotion]);

  const openGovernanceSuite = useCallback((circleId?: string, governanceTab: GovernanceTab = 'overview') => {
    setState((prev) => {
      const targetCircleId = circleId ?? prev.activeCircleId;
      syncBrowserUrl(
        buildMemberPath({
          scope: 'circle',
          circleId: targetCircleId,
          circleTab: 'meetings',
          govTab: governanceTab,
        }),
      );
      return {
        ...prev,
        experience: 'member',
        workspaceScope: 'circle',
        activeCircleId: targetCircleId,
        circleTab: 'meetings',
        governanceTab,
      };
    });
    window.scrollTo({ top: 0, behavior: state.reducedMotion ? 'auto' : 'smooth' });
  }, [state.reducedMotion]);

  const setPersona = useCallback(
    (activePersonaId: PersonaId) => {
      setState((prev) => ({ ...prev, activePersonaId }));
      const p = PERSONAS[activePersonaId];
      pushToast(`Switched Persona: ${p.shortName}`, `${p.rolesByCircle.kbc.join(' · ')}`, 'info');
    },
    [pushToast]
  );

  const setActiveCircle = useCallback((activeCircleId: string) => {
    setState((prev) => ({
      ...prev,
      activeCircleId,
      systemState: activeCircleId === 'ntf' ? 'archived' : prev.systemState === 'archived' ? 'active' : prev.systemState,
    }));
  }, []);

  const setSystemState = useCallback(
    (systemState: SystemStateMode) => {
      setState((prev) => ({ ...prev, systemState }));
      pushToast(`System State: ${systemState.toUpperCase()}`, 'UI guardrails and domain checks updated live.', 'info');
    },
    [pushToast]
  );

  const setLanguage = useCallback((language: LanguageCode) => {
    setState((prev) => ({ ...prev, language }));
  }, []);

  const toggleReducedMotion = useCallback(() => {
    setState((prev) => ({ ...prev, reducedMotion: !prev.reducedMotion }));
  }, []);

  const toggleDemoBar = useCallback(() => {
    setState((prev) => ({ ...prev, demoBarExpanded: !prev.demoBarExpanded }));
  }, []);

  const setCoverageDrawerOpen = useCallback((coverageDrawerOpen: boolean) => {
    setState((prev) => ({ ...prev, coverageDrawerOpen }));
  }, []);

  const startJourney = useCallback((activeJourneyId: string | null) => {
    setState((prev) => ({ ...prev, activeJourneyId }));
  }, []);

  const setSearchOpen = useCallback((searchOpen: boolean) => {
    setState((prev) => ({ ...prev, searchOpen }));
  }, []);

  // --- Member Builders, Invitation Integrity & Onboarding ---
  const createCircle = useCallback(
    async (payload: {
      name: string;
      type: string;
      location: string;
      monthlyDueKES: number;
      quorumPercent: number;
      secretBallotThresholdKES: number;
      description: string;
      visibility?: 'private' | 'discoverable';
      profileName?: string;
      cadence?: string;
      paybillRef?: string;
      noticeDays?: number;
      ordinaryMajorityPercent?: number;
      specialMajorityPercent?: number;
    }): Promise<{ ok: true; circleId: string } | { ok: false; error: string }> => {
      if (!guardWrite()) {
        return { ok: false, error: 'Write actions are currently blocked in Read-Only mode.' };
      }
      const trimmedName = payload.name.trim();
      if (trimmedName.length < 3) {
        const msg = 'Provide a clear circle name (at least 3 characters).';
        pushToast('Circle Name Required', msg, 'warning');
        return { ok: false, error: msg };
      }

      const slug = trimmedName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      const codePrefix =
        trimmedName
          .split(/\s+/)
          .map((w) => w[0])
          .join('')
          .toUpperCase()
          .slice(0, 4) || 'CIR';
      const ruleVersion = `GOV-RULE-${codePrefix}-v1.0`;
      const today = new Date().toISOString().slice(0, 10);
      const visibility = payload.visibility ?? 'private';
      const noticeDays = payload.noticeDays ?? 14;
      const ordinaryMajorityPercent = payload.ordinaryMajorityPercent ?? 51;
      const specialMajorityPercent = payload.specialMajorityPercent ?? 67;
      const location = payload.location.trim() || 'Nairobi, Kenya';
      const description =
        payload.description.trim() || `${trimmedName} — structured non-custodial circle founded on MyCircle.`;

      const backendType: 'chama' | 'welfare' | 'investment' | 'professional' | 'custom' =
        payload.type.includes('Investment')
          ? 'investment'
          : payload.type.includes('Welfare')
            ? 'welfare'
            : payload.type.includes('Professional')
              ? 'professional'
              : payload.type.includes('Chama')
                ? 'chama'
                : 'custom';

      let id = `cir-${Date.now().toString(36)}`;
      let persistedToBackend = false;

      const apiClient = createNestJsApiClient();
      const firebaseToken =
        (await getCurrentFirebaseIdToken()) ||
        (typeof window !== 'undefined' ? window.sessionStorage.getItem('mycircle_firebase_token') : null);

      if (apiClient && firebaseToken) {
        try {
          const created = await apiClient.createCircle({
            name: trimmedName,
            slug,
            type: backendType,
            visibility,
            profileName: payload.profileName?.trim() || activePersona.name,
            configJson: {
              category: payload.type,
              region: location,
              privacy: visibility === 'discoverable' ? 'Public Profile' : 'Private / Invite-Only',
              monthlyContributionKES: Math.max(0, payload.monthlyDueKES),
              meetingCadence: payload.cadence || 'Monthly',
              paybillRef: payload.paybillRef?.trim() || undefined,
              tagline: description,
              description,
              governanceSummary: `${ruleVersion} · ${payload.quorumPercent}% quorum · Secret ballot above KES ${payload.secretBallotThresholdKES.toLocaleString()}`,
              quorumPercent: payload.quorumPercent,
              secretBallotThresholdKES: payload.secretBallotThresholdKES,
              noticeDays,
              ordinaryMajorityPercent,
              specialMajorityPercent,
              foundedYear: new Date().getFullYear(),
              highlights: [ruleVersion, `${payload.quorumPercent}% Quorum`, payload.cadence || 'Monthly'],
            },
          });
          id = created.id;
          persistedToBackend = true;
        } catch (err) {
          const message = (err as Error).message || 'Failed to create circle on backend.';
          pushToast('Circle Creation Failed', message, 'warning');
          return { ok: false, error: message };
        }
      }

      setState((prev) => {
        const audit = createLocalAuditEntry({
          circleId: id,
          actor: activePersona,
          action: 'CIRCLE_CREATED',
          summary: `Founded "${trimmedName}" (${payload.type}, ${visibility}) under ${ruleVersion} (${payload.quorumPercent}% quorum, KES ${payload.monthlyDueKES.toLocaleString()}/${payload.cadence || 'mo'} non-custodial dues).`,
          ruleVersion,
        });
        const existingPersonaRoles = prev.circleMemberRoles[id]?.[activePersona.id] ?? [];
        const founderRoles = Array.from(new Set([...existingPersonaRoles, 'Founder', 'Voting Member']));
        return {
          ...prev,
          circles: [
            {
              id,
              slug,
              name: trimmedName,
              type: payload.type,
              status: 'Active',
              location,
              ruleVersion,
              quorumPercent: payload.quorumPercent,
              memberCount: 1,
              eligibleVoters: 1,
              treasurySampleKES: 0,
              pendingContributionsKES: 0,
              monthlyDueKES: Math.max(0, payload.monthlyDueKES),
              nextMeetingDate: 'Inaugural Sitting — Pending Schedule',
              myStanding: 'In Good Standing',
              description,
            },
            ...prev.circles,
          ],
          ruleSets: {
            ...prev.ruleSets,
            [id]: {
              circleId: id,
              version: ruleVersion,
              effectiveDate: today,
              quorumPercent: payload.quorumPercent,
              ordinaryMajorityPercent,
              specialMajorityPercent,
              noticeDays,
              secretBallotThresholdKES: payload.secretBallotThresholdKES,
              proxyVotingAllowed: false,
              auditTrail: [
                {
                  version: ruleVersion,
                  date: today,
                  summary: `Inaugural circle constitution ratified at founding (${payload.quorumPercent}% quorum, ${noticeDays}d notice, secret ballot threshold KES ${payload.secretBallotThresholdKES.toLocaleString()}).`,
                  approvedBy: payload.profileName?.trim() || activePersona.name,
                },
              ],
            },
          },
          circleMemberRoles: {
            ...prev.circleMemberRoles,
            [id]: {
              ...(prev.circleMemberRoles[id] ?? {}),
              [activePersona.id]: founderRoles,
            },
          },
          onboardingCompletedIds: prev.onboardingCompletedIds.includes('join-or-create')
            ? prev.onboardingCompletedIds
            : [...prev.onboardingCompletedIds, 'join-or-create'],
          activeCircleId: id,
          experience: 'member',
          workspaceScope: 'circle',
          circleTab: 'overview',
          governanceAuditLog: [audit, ...prev.governanceAuditLog],
        };
      });
      pushToast(
        persistedToBackend ? 'Circle Created & Saved to PostgreSQL' : 'New Circle Founded',
        `${trimmedName} is live with inaugural constitution ${ruleVersion}.`,
        'success'
      );
      return { ok: true, circleId: id };
    },
    [guardWrite, activePersona, pushToast]
  );

  const issueCircleInvite = useCallback(
    (
      circleId: string,
      assignedRole: CircleInviteRole,
      targetContact: string,
      expiresInHours: number
    ): string | null => {
      const check = validateIssueInvite(state, circleId, assignedRole, targetContact, expiresInHours);
      if (!check.allowed) {
        pushToast(check.title ?? 'Invite Issuance Blocked', check.reason, 'warning');
        return null;
      }
      const circle = state.circles.find((c) => c.id === circleId);
      if (!circle) return null;
      const prefix = circle.id.toUpperCase().slice(0, 3);
      const code = `INV-${prefix}-${Math.floor(1000 + Math.random() * 9000)}`;
      const now = new Date();
      const expiresAt = new Date(now.getTime() + expiresInHours * 3600 * 1000).toISOString();

      setState((prev) => {
        const audit = createLocalAuditEntry({
          circleId,
          actor: activePersona,
          action: 'INVITE_ISSUED',
          summary: `Issued single-use invite ${code} (${assignedRole}) for ${targetContact.trim()} expiring in ${expiresInHours}h.`,
          ruleVersion: prev.ruleSets[circleId]?.version ?? circle.ruleVersion,
        });
        return {
          ...prev,
          circleInviteCodes: [
            {
              id: `cinv-${Date.now()}`,
              code,
              circleId,
              circleName: circle.name,
              assignedRole,
              issuedByPersonaId: activePersona.id,
              issuedByName: activePersona.name,
              targetContact: targetContact.trim(),
              createdAt: now.toISOString(),
              expiresAt,
              singleUse: true,
              status: 'Active',
            },
            ...prev.circleInviteCodes,
          ],
          governanceAuditLog: [audit, ...prev.governanceAuditLog],
        };
      });
      pushToast('Single-Use Invite Code Issued', `Code ${code} (${assignedRole}) expires in ${expiresInHours} hours.`, 'success');
      const apiClient = createNestJsApiClient();
      const dbCircleId = resolveDbCircleId(circleId);
      if (apiClient && dbCircleId) {
        apiClient.issueInvite(dbCircleId, { assignedRole, ttlHours: expiresInHours }).catch(() => {});
      }
      return code;
    },
    [state, activePersona, pushToast, resolveDbCircleId]
  );

  const revokeCircleInvite = useCallback(
    (inviteId: string) => {
      const check = validateRevokeInvite(state, inviteId);
      if (!check.allowed) {
        pushToast(check.title ?? 'Revocation Blocked', check.reason, 'warning');
        return;
      }
      const target = state.circleInviteCodes.find((i) => i.id === inviteId);
      if (!target) return;
      const nowIso = new Date().toISOString();

      setState((prev) => {
        const audit = createLocalAuditEntry({
          circleId: target.circleId,
          actor: activePersona,
          action: 'INVITE_REVOKED',
          summary: `Revoked single-use invite ${target.code} (${target.assignedRole}) previously issued to ${target.targetContact}.`,
          ruleVersion: prev.ruleSets[target.circleId]?.version ?? 'GOV-RULE-v1.0',
        });
        return {
          ...prev,
          circleInviteCodes: prev.circleInviteCodes.map((i) =>
            i.id === inviteId
              ? { ...i, status: 'Revoked', revokedBy: activePersona.name, revokedAt: nowIso }
              : i
          ),
          governanceAuditLog: [audit, ...prev.governanceAuditLog],
        };
      });
      pushToast('Invite Code Revoked', `${target.code} is permanently invalidated and cannot be redeemed.`, 'info');
      const apiClient = createNestJsApiClient();
      const dbCircleId = resolveDbCircleId(target.circleId);
      if (apiClient && dbCircleId && inviteId.startsWith('api-inv-')) {
        apiClient.revokeInvite(dbCircleId, inviteId.slice('api-inv-'.length)).catch(() => {});
      }
    },
    [state, activePersona, pushToast, resolveDbCircleId]
  );

  const redeemCircleInvite = useCallback(
    (rawCode: string): { ok: boolean; message: string; circleId?: string } => {
      const check = validateRedeemInvite(state, rawCode);
      if (!check.allowed) {
        pushToast(check.title ?? 'Invite Redemption Rejected', check.reason, 'warning');
        return { ok: false, message: check.reason ?? 'Invite code could not be redeemed.' };
      }
      const normalized = rawCode.trim().toUpperCase();
      const apiClient = createNestJsApiClient();
      if (apiClient && apiUser) {
        apiClient.redeemInvite(normalized, activePersona.name).then(() => syncFromBackend()).catch(() => {});
      }
      const invite = state.circleInviteCodes.find((i) => i.code.toUpperCase() === normalized);
      if (!invite) {
        return { ok: false, message: 'Invite record not found.' };
      }
      const nowIso = new Date().toISOString();
      const today = nowIso.slice(0, 10);

      setState((prev) => {
        const existingCircle = prev.circles.find((c) => c.id === invite.circleId);
        const ruleVer = prev.ruleSets[invite.circleId]?.version ?? 'GOV-RULE-RAC-v1.0';
        const audit = createLocalAuditEntry({
          circleId: invite.circleId,
          actor: activePersona,
          action: 'INVITE_REDEEMED',
          summary: `Redeemed single-use invite ${invite.code} joining ${invite.circleName} as ${invite.assignedRole}. Code locked against replay.`,
          ruleVersion: ruleVer,
        });

        const updatedCircles = existingCircle
          ? prev.circles.map((c) =>
              c.id === invite.circleId
                ? { ...c, memberCount: c.memberCount + 1, eligibleVoters: c.eligibleVoters + 1 }
                : c
            )
          : [
              {
                id: invite.circleId,
                slug: invite.circleName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
                name: invite.circleName,
                type: 'Investment & Construction' as const,
                status: 'Active' as const,
                location: 'Ruiru, Kiambu',
                ruleVersion: ruleVer,
                quorumPercent: 60,
                memberCount: 20,
                eligibleVoters: 18,
                treasurySampleKES: 3420000,
                pendingContributionsKES: 30000,
                monthlyDueKES: 10000,
                nextMeetingDate: 'Fri, 31 Jul 2026 · 18:00 EAT',
                myStanding: 'In Good Standing' as const,
                description: `${invite.circleName} — joined via verified single-use invitation ${invite.code}.`,
              },
              ...prev.circles,
            ];

        const updatedRuleSets = prev.ruleSets[invite.circleId]
          ? prev.ruleSets
          : {
              ...prev.ruleSets,
              [invite.circleId]: {
                circleId: invite.circleId,
                version: ruleVer,
                effectiveDate: today,
                quorumPercent: 60,
                ordinaryMajorityPercent: 51,
                specialMajorityPercent: 67,
                noticeDays: 14,
                secretBallotThresholdKES: 250000,
                proxyVotingAllowed: false,
                auditTrail: [
                  {
                    version: ruleVer,
                    date: today,
                    summary: `Active governance rule set for ${invite.circleName}.`,
                    approvedBy: 'Annual General Sitting',
                  },
                ],
              },
            };

        const prevCircleRoles = prev.circleMemberRoles[invite.circleId]?.[activePersona.id] ?? [];
        const nextRoles = Array.from(new Set([...prevCircleRoles, invite.assignedRole]));

        return {
          ...prev,
          circles: updatedCircles,
          ruleSets: updatedRuleSets,
          circleInviteCodes: prev.circleInviteCodes.map((i) =>
            i.id === invite.id
              ? {
                  ...i,
                  status: 'Redeemed',
                  redeemedByPersonaId: activePersona.id,
                  redeemedByName: activePersona.name,
                  redeemedAt: nowIso,
                }
              : i
          ),
          circleMemberRoles: {
            ...prev.circleMemberRoles,
            [invite.circleId]: {
              ...(prev.circleMemberRoles[invite.circleId] ?? {}),
              [activePersona.id]: nextRoles,
            },
          },
          onboardingCompletedIds: prev.onboardingCompletedIds.includes('join-or-create')
            ? prev.onboardingCompletedIds
            : [...prev.onboardingCompletedIds, 'join-or-create'],
          governanceAuditLog: [audit, ...prev.governanceAuditLog],
        };
      });

      const msg = `Joined ${invite.circleName} as ${invite.assignedRole}. Single-use code ${invite.code} is now permanently consumed.`;
      pushToast('Invite Code Redeemed', msg, 'success');
      return { ok: true, message: msg, circleId: invite.circleId };
    },
    [state, activePersona, pushToast]
  );

  const toggleOnboardingStep = useCallback((stepId: string) => {
    setState((prev) => {
      const exists = prev.onboardingCompletedIds.includes(stepId);
      return {
        ...prev,
        onboardingCompletedIds: exists
          ? prev.onboardingCompletedIds.filter((id) => id !== stepId)
          : [...prev.onboardingCompletedIds, stepId],
      };
    });
  }, []);

  const setOnboardingDismissed = useCallback((onboardingDismissed: boolean) => {
    setState((prev) => ({ ...prev, onboardingDismissed }));
  }, []);

  // --- Member Actions ---
  const respondInvitation = useCallback(
    (invId: string, decision: 'Accepted' | 'Declined') => {
      if (!guardWrite()) return;
      setState((prev) => ({
        ...prev,
        invitations: prev.invitations.map((inv) => (inv.id === invId ? { ...inv, status: decision } : inv)),
      }));
      pushToast(
        decision === 'Accepted' ? 'Invitation Accepted' : 'Invitation Declined',
        decision === 'Accepted'
          ? 'Your membership onboarding notice has been sent to the circle Secretary.'
          : 'You declined this circle invitation.',
        decision === 'Accepted' ? 'success' : 'info'
      );
    },
    [guardWrite, pushToast]
  );

  const submitContribution = useCallback(
    (payload: {
      circleId: string;
      amountKES: number;
      type: 'Contribution' | 'Loan Repayment' | 'Welfare Levy';
      channel: 'M-Pesa Paybill (External)' | 'Bank EFT (External)' | 'Sacco Standing Order';
      referenceCode: string;
      note: string;
    }) => {
      if (!guardWrite()) return;
      const newEntry = {
        id: `led-${Date.now()}`,
        circleId: payload.circleId,
        memberName: activePersona.name,
        type: payload.type,
        amountKES: payload.amountKES,
        date: new Date().toISOString().slice(0, 10),
        channel: payload.channel,
        referenceCode: payload.referenceCode.toUpperCase(),
        status: 'Member-Submitted Pending' as const,
        note: payload.note || 'Logged by member for external statement verification',
      };
      setState((prev) => ({
        ...prev,
        ledger: [newEntry, ...prev.ledger],
        circles: prev.circles.map((c) =>
          c.id === payload.circleId
            ? { ...c, pendingContributionsKES: c.pendingContributionsKES + payload.amountKES }
            : c
        ),
      }));
      pushToast(
        'External Payment Declared (Pending)',
        `Ref ${newEntry.referenceCode} for KES ${payload.amountKES.toLocaleString()} awaits Treasurer reconciliation.`,
        'success'
      );

      // Persist to NestJS backend when authenticated
      const apiClient = createNestJsApiClient();
      if (apiClient && apiUser) {
        const matchedMembership = apiUser.memberships.find(
          (m) => (m.circle.configJson?.workspaceId as string) === payload.circleId || m.circleId === payload.circleId,
        );
        if (matchedMembership) {
          apiClient
            .recordContribution(matchedMembership.circleId, {
              amountKes: payload.amountKES,
              reconciliationType: 'manual',
            })
            .catch(() => {
              // Local state remains intact if offline
            });
        }
      }
    },
    [guardWrite, activePersona.name, pushToast, apiUser]
  );

  const reconcileLedgerEntry = useCallback(
    (entryId: string) => {
      if (!guardPermission('canReconcileMoney')) return;
      setState((prev) => {
        const target = prev.ledger.find((l) => l.id === entryId);
        if (!target || target.status === 'Sample Reconciled') return prev;
        const audit = createLocalAuditEntry({
          circleId: target.circleId,
          actor: activePersona,
          action: 'LEDGER_ENTRY_RECONCILED',
          summary: `Reconciled external ref ${target.referenceCode} (KES ${target.amountKES.toLocaleString()}) from Pending to Sample Reconciled.`,
          ruleVersion: prev.ruleSets[target.circleId]?.version ?? 'GOV-RULE-v2.1',
        });
        return {
          ...prev,
          ledger: prev.ledger.map((l) => (l.id === entryId ? { ...l, status: 'Sample Reconciled' } : l)),
          circles: prev.circles.map((c) =>
            c.id === target.circleId
              ? {
                  ...c,
                  treasurySampleKES: c.treasurySampleKES + target.amountKES,
                  pendingContributionsKES: Math.max(0, c.pendingContributionsKES - target.amountKES),
                }
              : c
          ),
          governanceAuditLog: [audit, ...prev.governanceAuditLog],
        };
      });
      pushToast('Declaration Reconciled', 'Entry moved from Member-Submitted Pending to Sample Reconciled.', 'success');
      const target = state.ledger.find((l) => l.id === entryId);
      const apiClient = createNestJsApiClient();
      const dbCircleId = target ? resolveDbCircleId(target.circleId) : null;
      if (apiClient && dbCircleId && entryId.startsWith('api-led-')) {
        apiClient.reconcileContribution(dbCircleId, entryId.slice('api-led-'.length)).catch(() => {});
      }
    },
    [guardPermission, activePersona, pushToast, state.ledger, resolveDbCircleId]
  );

  const toggleSaveOpportunity = useCallback((oppId: string) => {
    setState((prev) => ({
      ...prev,
      opportunities: prev.opportunities.map((o) => (o.id === oppId ? { ...o, saved: !o.saved } : o)),
    }));
  }, []);

  const applyOpportunity = useCallback(
    (oppId: string, note: string) => {
      if (!guardWrite()) return;
      setState((prev) => ({
        ...prev,
        opportunities: prev.opportunities.map((o) =>
          o.id === oppId ? { ...o, applicationStatus: 'Submitted', applicationNote: note, saved: true } : o
        ),
      }));
      pushToast('Application Submitted', 'Your verified circle standing was attached to this application.', 'success');
    },
    [guardWrite, pushToast]
  );

  const withdrawOpportunity = useCallback(
    (oppId: string) => {
      if (!guardWrite()) return;
      setState((prev) => ({
        ...prev,
        opportunities: prev.opportunities.map((o) =>
          o.id === oppId ? { ...o, applicationStatus: 'Withdrawn' } : o
        ),
      }));
      pushToast('Application Withdrawn', 'You can reapply any time before the deadline.', 'info');
    },
    [guardWrite, pushToast]
  );

  const createPassportShare = useCallback(
    (recipient: string, purpose: string) => {
      if (!guardWrite()) return;
      const cats: string[] = [];
      if (state.privacy.passportCategories.contributions) cats.push('Contributions');
      if (state.privacy.passportCategories.loanStanding) cats.push('Loan Standing');
      if (state.privacy.passportCategories.attendance) cats.push('Attendance');
      if (state.privacy.passportCategories.roles) cats.push('Officer Roles');
      const tokenCode = `MC-PASS-${Math.floor(1000 + Math.random() * 9000)}-KE`;
      setState((prev) => ({
        ...prev,
        passportShares: [
          {
            id: `ps-${Date.now()}`,
            recipient,
            purpose,
            createdAt: new Date().toISOString().slice(0, 10),
            expiresAt: '2026-07-30',
            categories: cats.length ? cats : ['Standing Summary'],
            status: 'Active',
            tokenCode,
          },
          ...prev.passportShares,
        ],
      }));
      pushToast('Revocable Passport Share Created', `Verification token ${tokenCode} is active for ${recipient}.`, 'success');
      const apiClient = createNestJsApiClient();
      if (apiClient && apiUser) {
        apiClient.createPassportShare({ recipient, purpose }).catch(() => {});
      }
    },
    [guardWrite, state.privacy.passportCategories, pushToast, apiUser]
  );

  const revokePassportShare = useCallback(
    (shareId: string) => {
      setState((prev) => ({
        ...prev,
        passportShares: prev.passportShares.map((s) => (s.id === shareId ? { ...s, status: 'Revoked' } : s)),
      }));
      pushToast('Share Revoked Immediately', 'Recipient link is now invalidated.', 'info');
      const apiClient = createNestJsApiClient();
      if (apiClient && apiUser && shareId.startsWith('api-ps-')) {
        apiClient.revokePassportShare(shareId.slice('api-ps-'.length)).catch(() => {});
      }
    },
    [pushToast, apiUser]
  );

  const replyInboxThread = useCallback(
    (threadId: string, body: string) => {
      if (!guardWrite()) return;
      setState((prev) => ({
        ...prev,
        inbox: prev.inbox.map((t) =>
          t.id === threadId
            ? {
                ...t,
                unread: false,
                timestamp: 'Just now',
                messages: [
                  ...t.messages,
                  {
                    id: `msg-${Date.now()}`,
                    author: activePersona.name,
                    time: 'Just now · EAT',
                    body,
                    isSelf: true,
                  },
                ],
              }
            : t
        ),
      }));
      pushToast('Reply Sent', 'Your message has been delivered in-thread.', 'success');
    },
    [guardWrite, activePersona.name, pushToast]
  );

  const markThreadRead = useCallback((threadId: string) => {
    setState((prev) => ({
      ...prev,
      inbox: prev.inbox.map((t) => (t.id === threadId ? { ...t, unread: false } : t)),
    }));
  }, []);

  const submitWelfareRequest = useCallback(
    (payload: {
      circleId: string;
      category: 'Medical Support' | 'Bereavement' | 'Emergency Relocation' | 'Education Hardship';
      requestedKES: number;
      summary: string;
    }) => {
      if (!guardWrite()) return;
      setState((prev) => ({
        ...prev,
        welfareRequests: [
          {
            id: `wel-${Date.now()}`,
            circleId: payload.circleId,
            requesterName: activePersona.name,
            category: payload.category,
            requestedKES: payload.requestedKES,
            submittedAt: new Date().toISOString().slice(0, 10),
            status: 'Private Intake',
            confidentialSummary: payload.summary,
            isOwnRequest: true,
          },
          ...prev.welfareRequests,
        ],
      }));
      pushToast('Private Welfare Request Logged', 'Visible strictly to you and designated Welfare Officers.', 'success');
      const apiClient = createNestJsApiClient();
      const dbCircleId = resolveDbCircleId(payload.circleId);
      if (apiClient && dbCircleId) {
        apiClient
          .submitWelfareCase(dbCircleId, {
            title: `${payload.category} — KES ${payload.requestedKES.toLocaleString()} · ${payload.summary}`,
            confidentialityTier: 'restricted',
          })
          .catch(() => {});
      }
    },
    [guardWrite, activePersona.name, pushToast, resolveDbCircleId]
  );

  const advanceWelfareStatus = useCallback(
    (reqId: string, status: 'Under Officer Review' | 'Approved for Support' | 'Closed', note: string) => {
      if (!guardPermission('canReviewWelfare')) return;
      setState((prev) => ({
        ...prev,
        welfareRequests: prev.welfareRequests.map((w) =>
          w.id === reqId ? { ...w, status, officerNote: note } : w
        ),
      }));
      pushToast('Welfare Status Updated', `Case moved to ${status} privately.`, 'success');
      const target = state.welfareRequests.find((w) => w.id === reqId);
      const apiClient = createNestJsApiClient();
      const dbCircleId = target ? resolveDbCircleId(target.circleId) : null;
      if (apiClient && dbCircleId && reqId.startsWith('api-wel-')) {
        const backendStatus =
          status === 'Approved for Support' ? 'approved' : status === 'Closed' ? 'closed' : 'under_review';
        apiClient.updateWelfareStatus(dbCircleId, reqId.slice('api-wel-'.length), backendStatus).catch(() => {});
      }
    },
    [guardPermission, pushToast, state.welfareRequests, resolveDbCircleId]
  );

  const submitDispute = useCallback(
    (payload: { circleId: string; topic: string; summary: string }) => {
      if (!guardWrite()) return;
      const code = `MED-${payload.circleId.toUpperCase()}-2026-0${Math.floor(3 + Math.random() * 6)}`;
      setState((prev) => ({
        ...prev,
        disputes: [
          {
            id: `disp-${Date.now()}`,
            circleId: payload.circleId,
            reference: code,
            topic: payload.topic,
            filedAt: new Date().toISOString().slice(0, 10),
            stage: 'Neutral Intake',
            mediator: 'Awaiting Voluntary Mediator Pairing',
            summary: payload.summary,
            confidential: true,
          },
          ...prev.disputes,
        ],
      }));
      pushToast('Neutral Dispute Logged', `Case ${code} entered confidential voluntary mediation intake.`, 'success');
      const apiClient = createNestJsApiClient();
      const dbCircleId = resolveDbCircleId(payload.circleId);
      if (apiClient && dbCircleId) {
        apiClient.fileDispute(dbCircleId, { summary: `${payload.topic}: ${payload.summary}` }).catch(() => {});
      }
    },
    [guardWrite, pushToast, resolveDbCircleId]
  );

  const toggleProjectMilestone = useCallback(
    (itemId: string, milestoneId: string) => {
      if (!guardWrite()) return;
      setState((prev) => ({
        ...prev,
        goalsProjects: prev.goalsProjects.map((gp) => {
          if (gp.id !== itemId) return gp;
          const milestones = gp.milestones.map((m) => (m.id === milestoneId ? { ...m, done: !m.done } : m));
          const doneCount = milestones.filter((m) => m.done).length;
          const progress = milestones.length ? Math.round((doneCount / milestones.length) * 100) : gp.progress;
          return { ...gp, milestones, progress, status: progress === 100 ? 'Completed' : 'On Track' };
        }),
      }));
    },
    [guardWrite]
  );

  // --- Governance Actions (All 10 RBAC Flags & Spec 04 Invariants Enforced) ---
  const rsvpMeeting = useCallback(
    (meetingId: string, status: 'Attending' | 'Apologies') => {
      if (!guardWrite()) return;
      setState((prev) => ({
        ...prev,
        meetings: prev.meetings.map((m) => (m.id === meetingId ? { ...m, rsvpStatus: status } : m)),
      }));
      pushToast('RSVP Updated', `Recorded as "${status}" for this sitting.`, 'success');
    },
    [guardWrite, pushToast]
  );

  const scheduleMeeting = useCallback(
    (payload: Omit<GovMeeting, 'id' | 'status' | 'rsvpStatus' | 'attendeesCheckedIn' | 'agendaCount'>) => {
      if (!guardPermission('canScheduleMeetings')) return;
      setState((prev) => {
        const audit = createLocalAuditEntry({
          circleId: payload.circleId,
          actor: activePersona,
          action: 'MEETING_SCHEDULED',
          summary: `Published formal sitting notice "${payload.title}" for ${payload.date} (${payload.timeEAT}).`,
          ruleVersion: prev.ruleSets[payload.circleId]?.version ?? 'GOV-RULE-v2.1',
        });
        return {
          ...prev,
          meetings: [
            {
              ...payload,
              id: `mtg-${Date.now()}`,
              status: 'Scheduled',
              rsvpStatus: 'Attending',
              attendeesCheckedIn: [activePersona.name],
              agendaCount: 1,
            },
            ...prev.meetings,
          ],
          governanceAuditLog: [audit, ...prev.governanceAuditLog],
        };
      });
      pushToast('Meeting Scheduled', `Formal notice published for ${payload.date} (${payload.timeEAT}).`, 'success');
      const apiClient = createNestJsApiClient();
      const dbCircleId = resolveDbCircleId(payload.circleId);
      if (apiClient && dbCircleId) {
        const isoDate = `${payload.date}T10:00:00.000Z`;
        apiClient.scheduleMeeting(dbCircleId, { title: payload.title, scheduledAt: isoDate }).catch(() => {});
      }
    },
    [guardPermission, activePersona, pushToast, resolveDbCircleId]
  );

  const toggleAttendeeCheckIn = useCallback(
    (meetingId: string, memberName: string) => {
      if (!guardPermission('canManageAttendance')) return;
      setState((prev) => ({
        ...prev,
        meetings: prev.meetings.map((m) => {
          if (m.id !== meetingId) return m;
          const exists = m.attendeesCheckedIn.includes(memberName);
          const attendeesCheckedIn = exists
            ? m.attendeesCheckedIn.filter((n) => n !== memberName)
            : [...m.attendeesCheckedIn, memberName];
          return { ...m, attendeesCheckedIn };
        }),
      }));
    },
    [guardPermission]
  );

  const updateMeetingStatus = useCallback(
    (meetingId: string, status: 'Postponed' | 'Cancelled', reason: string) => {
      if (!guardPermission('canScheduleMeetings')) return;
      setState((prev) => {
        const target = prev.meetings.find((m) => m.id === meetingId);
        const audit = target
          ? createLocalAuditEntry({
              circleId: target.circleId,
              actor: activePersona,
              action: `MEETING_${status.toUpperCase()}`,
              summary: `Marked "${target.title}" as ${status}: ${reason}`,
              ruleVersion: prev.ruleSets[target.circleId]?.version ?? 'GOV-RULE-v2.1',
            })
          : null;
        return {
          ...prev,
          meetings: prev.meetings.map((m) =>
            m.id === meetingId
              ? {
                  ...m,
                  status,
                  historyNote: `${status} by ${activePersona.shortName}: ${reason}`,
                }
              : m
          ),
          governanceAuditLog: audit ? [audit, ...prev.governanceAuditLog] : prev.governanceAuditLog,
        };
      });
      pushToast(`Meeting Marked ${status}`, 'Original notice and audit trail preserved.', 'warning');
      const target = state.meetings.find((m) => m.id === meetingId);
      const apiClient = createNestJsApiClient();
      const dbCircleId = target ? resolveDbCircleId(target.circleId) : null;
      if (apiClient && dbCircleId && meetingId.startsWith('api-mtg-')) {
        apiClient.updateMeetingStatus(dbCircleId, meetingId.slice('api-mtg-'.length), status.toLowerCase()).catch(() => {});
      }
    },
    [guardPermission, activePersona, pushToast, state.meetings, resolveDbCircleId]
  );

  const reorderAgendaItem = useCallback(
    (itemId: string, direction: 'up' | 'down') => {
      if (!guardPermission('canScheduleMeetings')) return;
      setState((prev) => {
        const target = prev.agendas.find((a) => a.id === itemId);
        if (!target) return prev;
        const siblings = prev.agendas
          .filter((a) => a.meetingId === target.meetingId)
          .sort((a, b) => a.order - b.order);
        const idx = siblings.findIndex((a) => a.id === itemId);
        const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
        if (swapIdx < 0 || swapIdx >= siblings.length) return prev;
        const swapItem = siblings[swapIdx];
        return {
          ...prev,
          agendas: prev.agendas.map((a) => {
            if (a.id === target.id) return { ...a, order: swapItem.order };
            if (a.id === swapItem.id) return { ...a, order: target.order };
            return a;
          }),
        };
      });
    },
    [guardPermission]
  );

  const addAgendaItem = useCallback(
    (item: Omit<AgendaItem, 'id' | 'order'>) => {
      if (!guardPermission('canScheduleMeetings')) return;
      setState((prev) => {
        const maxOrder = prev.agendas
          .filter((a) => a.meetingId === item.meetingId)
          .reduce((acc, a) => Math.max(acc, a.order), 0);
        return {
          ...prev,
          agendas: [...prev.agendas, { ...item, id: `ag-${Date.now()}`, order: maxOrder + 1 }],
        };
      });
      pushToast('Agenda Item Added', `"${item.title}" appended to structured order.`, 'success');
    },
    [guardPermission, pushToast]
  );

  const addProposalAmendment = useCallback(
    (proposalId: string, changeSummary: string) => {
      if (!guardWrite()) return;
      setState((prev) => ({
        ...prev,
        proposals: prev.proposals.map((p) => {
          if (p.id !== proposalId) return p;
          const nextMinor = p.amendmentHistory.length;
          const nextVer = `v1.${nextMinor}`;
          return {
            ...p,
            revision: nextVer,
            amendmentHistory: [
              ...p.amendmentHistory,
              {
                version: nextVer,
                date: new Date().toISOString().slice(0, 10),
                author: activePersona.name,
                changeSummary,
              },
            ],
          };
        }),
      }));
      pushToast('Revision Amendment Logged', 'Previous versions remain intact for comparison.', 'success');
    },
    [guardWrite, activePersona.name, pushToast]
  );

  const addProposalComment = useCallback(
    (proposalId: string, body: string) => {
      if (!guardWrite()) return;
      setState((prev) => ({
        ...prev,
        proposals: prev.proposals.map((p) =>
          p.id === proposalId
            ? {
                ...p,
                comments: [
                  ...p.comments,
                  {
                    id: `c-${Date.now()}`,
                    author: activePersona.name,
                    role: activePersona.rolesByCircle[p.circleId]?.[0] ?? 'Member',
                    timestamp: 'Just now · EAT',
                    body,
                  },
                ],
              }
            : p
        ),
      }));
      pushToast('Comment Added', 'Posted to structured proposal discussion.', 'success');
    },
    [guardWrite, activePersona, pushToast]
  );

  const togglePinComment = useCallback(
    (proposalId: string, commentId: string) => {
      if (!guardPermission('canModerateDiscussion')) return;
      setState((prev) => ({
        ...prev,
        proposals: prev.proposals.map((p) =>
          p.id === proposalId
            ? {
                ...p,
                comments: p.comments.map((c) => (c.id === commentId ? { ...c, pinned: !c.pinned } : c)),
              }
            : p
        ),
      }));
    },
    [guardPermission]
  );

  const moderateComment = useCallback(
    (proposalId: string, commentId: string, reason: string) => {
      if (!guardPermission('canModerateDiscussion')) return;
      setState((prev) => {
        const prop = prev.proposals.find((p) => p.id === proposalId);
        const audit = prop
          ? createLocalAuditEntry({
              circleId: prop.circleId,
              actor: activePersona,
              action: 'DISCUSSION_MODERATED',
              summary: `Moderated comment on ${prop.code} (non-destructive history preserved): ${reason}`,
              ruleVersion: prev.ruleSets[prop.circleId]?.version ?? 'GOV-RULE-v2.1',
            })
          : null;
        return {
          ...prev,
          proposals: prev.proposals.map((p) =>
            p.id === proposalId
              ? {
                  ...p,
                  comments: p.comments.map((c) =>
                    c.id === commentId ? { ...c, moderated: true, moderationReason: reason } : c
                  ),
                }
              : p
          ),
          governanceAuditLog: audit ? [audit, ...prev.governanceAuditLog] : prev.governanceAuditLog,
        };
      });
      pushToast('Comment Moderated (History Preserved)', 'Audit marker recorded without deleting thread integrity.', 'info');
    },
    [guardPermission, activePersona, pushToast]
  );

  const advanceProposalStage = useCallback(
    (proposalId: string, nextStage: 'Open Discussion' | 'Voting' | 'Decided', officerNote: string) => {
      if (!guardWrite()) return;
      const target = state.proposals.find((p) => p.id === proposalId);
      const check = validateProposalStageTransition(activePersona, target, nextStage);
      if (!check.allowed) {
        pushToast(check.title ?? 'Transition Blocked', check.reason, 'warning');
        return;
      }
      setState((prev) => {
        const audit = target
          ? createLocalAuditEntry({
              circleId: target.circleId,
              actor: activePersona,
              action: 'PROPOSAL_STAGE_ADVANCED',
              summary: `Advanced ${target.code} from ${target.stage} to ${nextStage}.`,
              ruleVersion: prev.ruleSets[target.circleId]?.version ?? 'GOV-RULE-v2.1',
            })
          : null;
        return {
          ...prev,
          proposals: prev.proposals.map((p) =>
            p.id === proposalId ? { ...p, stage: nextStage, officerReviewNote: officerNote || p.officerReviewNote } : p
          ),
          governanceAuditLog: audit ? [audit, ...prev.governanceAuditLog] : prev.governanceAuditLog,
        };
      });
      pushToast(`Proposal Advanced to ${nextStage}`, 'Lifecycle stepper updated.', 'success');
    },
    [guardWrite, state.proposals, activePersona, pushToast]
  );

  const castSecretBallot = useCallback(
    (voteId: string, optionId: string): string | null => {
      const check = validateSecretBallotSubmission(state, voteId, optionId);
      if (!check.allowed) {
        pushToast(check.title ?? 'Ballot Rejected', check.reason, 'warning');
        return null;
      }
      const receiptHash = generateNonIdentifyingReceipt('SB', voteId);
      setState((prev) => ({
        ...prev,
        votes: prev.votes.map((v) => {
          if (v.id !== voteId || v.receiptByPersona[prev.activePersonaId]) return v;
          return {
            ...v,
            castCount: v.castCount + 1,
            options: v.options.map((o) => (o.id === optionId ? { ...o, count: o.count + 1 } : o)),
            // Decoupled participation receipt ONLY — never stores chosen option
            receiptByPersona: {
              ...v.receiptByPersona,
              [prev.activePersonaId]: { receiptHash, castAt: 'Just now · EAT' },
            },
          };
        }),
      }));
      pushToast(
        'Secret Ballot Sealed (Demo)',
        `Non-identifying receipt ${receiptHash} issued. Choice is decoupled and excluded from officer logs.`,
        'success'
      );
      return receiptHash;
    },
    [state, pushToast]
  );

  const castInformalPoll = useCallback(
    (voteId: string, optionId: string) => {
      if (!guardWrite()) return;
      setState((prev) => ({
        ...prev,
        votes: prev.votes.map((v) => {
          if (v.id !== voteId) return v;
          const prevChoice = v.informalChoiceByPersona?.[prev.activePersonaId];
          if (prevChoice === optionId) return v;
          return {
            ...v,
            castCount: prevChoice ? v.castCount : v.castCount + 1,
            options: v.options.map((o) => {
              if (o.id === optionId) return { ...o, count: o.count + 1 };
              if (o.id === prevChoice) return { ...o, count: Math.max(0, o.count - 1) };
              return o;
            }),
            informalChoiceByPersona: {
              ...(v.informalChoiceByPersona ?? {}),
              [prev.activePersonaId]: optionId,
            },
          };
        }),
      }));
      pushToast('Informal Poll Response Recorded', 'Remember: Informal polls are non-binding temperature checks.', 'info');
    },
    [guardWrite, pushToast]
  );

  const closeAndValidateVote = useCallback(
    (voteId: string) => {
      const check = validateVoteClosure(state, voteId);
      if (!check.allowed) {
        pushToast(check.title ?? 'Vote Closure Blocked', check.reason, 'warning');
        return;
      }
      const target = state.votes.find((v) => v.id === voteId);
      if (!target) return;
      const quorumMet = Boolean(check.quorumMet);
      const passed = Boolean(check.passed);

      setState((prev) => {
        const ruleVer = prev.ruleSets[target.circleId]?.version ?? 'GOV-RULE-v2.1';
        const outcome = !quorumMet ? 'Deferred' : passed ? 'Passed' : 'Not Carried';
        const audit = createLocalAuditEntry({
          circleId: target.circleId,
          actor: activePersona,
          action: 'VOTE_CLOSED_VALIDATED',
          summary: `Closed ${target.code} (${outcome}) · Turnout ${target.castCount}/${target.eligibleVoters} (${quorumMet ? 'Quorum Met' : 'Quorum NOT Met'}). Individual ballots remained anonymous.`,
          ruleVersion: ruleVer,
        });
        return {
          ...prev,
          votes: prev.votes.map((v) => (v.id === voteId ? { ...v, status: 'Closed & Validated' } : v)),
          decisions: [
            {
              id: `dec-${Date.now()}`,
              code: `DEC-${target.circleId.toUpperCase()}-0${prev.decisions.length + 12}`,
              circleId: target.circleId,
              title: target.title,
              outcome,
              decidedDate: new Date().toISOString().slice(0, 10),
              voteTallyLabel: target.options.map((o) => `${o.count} ${o.label.split(' ')[0]}`).join(' · '),
              quorumMet,
              quorumSnapshot: `${target.castCount} / ${target.eligibleVoters} Voters (${quorumMet ? 'Quorum Met' : 'Quorum NOT Met'})`,
              ruleVersion: ruleVer,
              summary: quorumMet
                ? 'Validated aggregate tally logged to Decisions Ledger without exposing individual secret ballots.'
                : 'Quorum guardrail triggered: deferred because participation did not reach constitutional threshold.',
            },
            ...prev.decisions,
          ],
          governanceAuditLog: [audit, ...prev.governanceAuditLog],
        };
      });
      pushToast(
        quorumMet ? 'Vote Closed & Logged to Decisions' : 'Quorum Guardrail Triggered — Deferred',
        quorumMet
          ? 'Aggregate tally validated. Individual secret ballots remain anonymous.'
          : 'Participation fell below quorum threshold; recorded as Deferred.',
        quorumMet ? 'success' : 'warning'
      );
      const apiClient = createNestJsApiClient();
      const dbCircleId = resolveDbCircleId(target.circleId);
      if (apiClient && dbCircleId && voteId.startsWith('api-vote-')) {
        apiClient.closeVote(dbCircleId, voteId.slice('api-vote-'.length)).catch(() => {});
      }
    },
    [state, activePersona, pushToast, resolveDbCircleId]
  );

  const createVoteOrPoll = useCallback(
    (
      circleId: string,
      payload: {
        kind: 'Formal Binding Vote' | 'Non-Binding Informal Poll';
        title: string;
        motionText: string;
        closesAt: string;
        secretBallot: boolean;
        options: string[];
      }
    ): boolean => {
      const check = validateCreateVoteOrPoll(state, circleId, payload);
      if (!check.allowed) {
        pushToast(check.title ?? 'Cannot Publish Vote', check.reason, 'warning');
        return false;
      }
      const circle = state.circles.find((c) => c.id === circleId);
      if (!circle) return false;
      const cleanOptions = Array.from(new Set(payload.options.map((o) => o.trim()).filter(Boolean)));
      const prefix = payload.kind === 'Formal Binding Vote' ? 'VOTE' : 'POLL';
      const code = `${prefix}-${circle.id.toUpperCase()}-0${state.votes.length + 15}`;
      const quorumRequired = Math.max(1, Math.ceil((circle.eligibleVoters * circle.quorumPercent) / 100));

      setState((prev) => {
        const ruleVer = prev.ruleSets[circleId]?.version ?? circle.ruleVersion;
        const audit = createLocalAuditEntry({
          circleId,
          actor: activePersona,
          action: payload.kind === 'Formal Binding Vote' ? 'FORMAL_VOTE_CREATED' : 'INFORMAL_POLL_CREATED',
          summary: `Published ${payload.kind} ${code}: "${payload.title.trim()}" (${cleanOptions.length} options, closes ${payload.closesAt.trim()}).`,
          ruleVersion: ruleVer,
        });
        return {
          ...prev,
          votes: [
            {
              id: `vote-${Date.now()}`,
              code,
              circleId,
              title: payload.title.trim(),
              kind: payload.kind,
              secretBallot: payload.kind === 'Formal Binding Vote' ? payload.secretBallot : false,
              status: 'Open',
              closesAt: payload.closesAt.trim(),
              quorumRequired,
              eligibleVoters: Math.max(1, circle.eligibleVoters),
              castCount: 0,
              ruleReference: ruleVer,
              motionText: payload.motionText.trim(),
              options: cleanOptions.map((label, idx) => ({
                id: `opt-${Date.now()}-${idx}`,
                label,
                count: 0,
              })),
              receiptByPersona: {},
              informalChoiceByPersona: {},
            },
            ...prev.votes,
          ],
          governanceAuditLog: [audit, ...prev.governanceAuditLog],
        };
      });
      pushToast(
        payload.kind === 'Formal Binding Vote' ? 'Formal Binding Vote Opened' : 'Informal Poll Published',
        `${code} is now open for eligible circle members.`,
        'success'
      );
      const apiClient = createNestJsApiClient();
      const dbCircleId = resolveDbCircleId(circleId);
      if (apiClient && dbCircleId) {
        apiClient
          .createVote(dbCircleId, {
            title: payload.title.trim(),
            ballotType: payload.kind === 'Formal Binding Vote' && payload.secretBallot ? 'secret' : 'open',
            quorumPct: circle.quorumPercent,
          })
          .catch(() => {});
      }
      return true;
    },
    [state, activePersona, pushToast, resolveDbCircleId]
  );

  const createElection = useCallback(
    (
      circleId: string,
      payload: {
        officeTitle: string;
        termLabel: string;
        closesAt: string;
        quorumPercent: number;
        initialStatus: 'Nominations Open' | 'Voting Open';
        initialCandidates?: { name: string; manifesto: string }[];
      }
    ): boolean => {
      const check = validateCreateElection(state, circleId, payload);
      if (!check.allowed) {
        pushToast(check.title ?? 'Cannot Create Election', check.reason, 'warning');
        return false;
      }
      const circle = state.circles.find((c) => c.id === circleId);
      if (!circle) return false;
      const quorumRequired = Math.max(1, Math.ceil((circle.eligibleVoters * payload.quorumPercent) / 100));
      const seededCandidates = (payload.initialCandidates ?? [])
        .filter((c) => c.name.trim().length > 1)
        .map((c, idx) => ({
          id: `cand-${Date.now()}-${idx}`,
          name: c.name.trim(),
          standing:
            payload.initialStatus === 'Voting Open'
              ? 'Verified Standing · Cleared by Election Admin'
              : 'Good Standing · Pending Election Admin Check',
          manifesto: c.manifesto.trim() || 'Committed to transparent, rule-bound circle stewardship.',
          nominatedBy: activePersona.name,
          eligibility:
            payload.initialStatus === 'Voting Open'
              ? ('Verified Eligible' as const)
              : ('Pending Review' as const),
          votes: 0,
        }));

      setState((prev) => {
        const ruleVer = prev.ruleSets[circleId]?.version ?? circle.ruleVersion;
        const audit = createLocalAuditEntry({
          circleId,
          actor: activePersona,
          action: 'ELECTION_CREATED',
          summary: `Initiated election "${payload.officeTitle.trim()}" (${payload.termLabel.trim()}) in stage "${payload.initialStatus}" with ${quorumRequired}/${circle.eligibleVoters} voter quorum.`,
          ruleVersion: ruleVer,
        });
        return {
          ...prev,
          elections: [
            {
              id: `el-${Date.now()}`,
              circleId,
              officeTitle: payload.officeTitle.trim(),
              termLabel: payload.termLabel.trim(),
              status: payload.initialStatus,
              closesAt: payload.closesAt.trim(),
              eligibleVoters: Math.max(1, circle.eligibleVoters),
              quorumRequired,
              castCount: 0,
              candidates: seededCandidates,
              receiptByPersona: {},
            },
            ...prev.elections,
          ],
          governanceAuditLog: [audit, ...prev.governanceAuditLog],
        };
      });
      pushToast(
        'Ceremonial Election Created',
        `"${payload.officeTitle.trim()}" launched in ${payload.initialStatus} stage.`,
        'success'
      );
      const apiClient = createNestJsApiClient();
      const dbCircleId = resolveDbCircleId(circleId);
      if (apiClient && dbCircleId) {
        apiClient
          .createElection(dbCircleId, {
            title: payload.officeTitle.trim(),
            candidates: seededCandidates,
            quorumPct: payload.quorumPercent,
          })
          .catch(() => {});
      }
      return true;
    },
    [state, activePersona, pushToast, resolveDbCircleId]
  );

  const openElectionVoting = useCallback(
    (electionId: string) => {
      const check = validateElectionTransition(state, electionId, 'Voting Open');
      if (!check.allowed) {
        pushToast(check.title ?? 'Cannot Open Voting', check.reason, 'warning');
        return;
      }
      setState((prev) => {
        const el = prev.elections.find((e) => e.id === electionId);
        const audit = el
          ? createLocalAuditEntry({
              circleId: el.circleId,
              actor: activePersona,
              action: 'ELECTION_VOTING_OPENED',
              summary: `Opened secret ballot voting for "${el.officeTitle}" with ${el.candidates.filter((c) => c.eligibility === 'Verified Eligible').length} verified candidates.`,
              ruleVersion: prev.ruleSets[el.circleId]?.version ?? 'GOV-RULE-v2.1',
            })
          : null;
        return {
          ...prev,
          elections: prev.elections.map((e) => (e.id === electionId ? { ...e, status: 'Voting Open' } : e)),
          governanceAuditLog: audit ? [audit, ...prev.governanceAuditLog] : prev.governanceAuditLog,
        };
      });
      pushToast('Election Voting Opened', 'Eligible members may now cast single secret election ballots.', 'success');
      const el = state.elections.find((e) => e.id === electionId);
      const apiClient = createNestJsApiClient();
      const dbCircleId = el ? resolveDbCircleId(el.circleId) : null;
      if (apiClient && dbCircleId && electionId.startsWith('api-el-')) {
        apiClient.transitionElection(dbCircleId, electionId.slice('api-el-'.length), 'open').catch(() => {});
      }
    },
    [state, activePersona, pushToast, resolveDbCircleId]
  );

  const nominateCandidate = useCallback(
    (electionId: string, name: string, manifesto: string) => {
      const check = validateElectionNomination(state, electionId, name, manifesto);
      if (!check.allowed) {
        pushToast(check.title ?? 'Nomination Blocked', check.reason, 'warning');
        return;
      }
      setState((prev) => {
        const el = prev.elections.find((e) => e.id === electionId);
        const audit = el
          ? createLocalAuditEntry({
              circleId: el.circleId,
              actor: activePersona,
              action: 'CANDIDATE_NOMINATED',
              summary: `Nominated ${name.trim()} for ${el.officeTitle} (queued for Election Admin vetting).`,
              ruleVersion: prev.ruleSets[el.circleId]?.version ?? 'GOV-RULE-v2.1',
            })
          : null;
        return {
          ...prev,
          elections: prev.elections.map((e) =>
            e.id === electionId
              ? {
                  ...e,
                  candidates: [
                    ...e.candidates,
                    {
                      id: `cand-${Date.now()}`,
                      name: name.trim(),
                      standing: 'Good Standing · Pending Election Admin Check',
                      manifesto: manifesto.trim(),
                      nominatedBy: activePersona.name,
                      eligibility: 'Pending Review',
                      votes: 0,
                    },
                  ],
                }
              : e
          ),
          governanceAuditLog: audit ? [audit, ...prev.governanceAuditLog] : prev.governanceAuditLog,
        };
      });
      pushToast('Nomination Submitted', `${name.trim()} added to Election Admin eligibility queue.`, 'success');
    },
    [state, activePersona, pushToast]
  );

  const setCandidateEligibility = useCallback(
    (electionId: string, candidateId: string, eligibility: 'Verified Eligible' | 'Ineligible') => {
      const check = validateElectionEligibilityChange(state, electionId, candidateId);
      if (!check.allowed) {
        pushToast(check.title ?? 'Eligibility Update Blocked', check.reason, 'warning');
        return;
      }
      setState((prev) => {
        const el = prev.elections.find((e) => e.id === electionId);
        const cand = el?.candidates.find((c) => c.id === candidateId);
        const audit = el && cand
          ? createLocalAuditEntry({
              circleId: el.circleId,
              actor: activePersona,
              action: 'CANDIDATE_ELIGIBILITY_SET',
              summary: `Marked candidate ${cand.name} as ${eligibility} for ${el.officeTitle}.`,
              ruleVersion: prev.ruleSets[el.circleId]?.version ?? 'GOV-RULE-v2.1',
            })
          : null;
        return {
          ...prev,
          elections: prev.elections.map((e) =>
            e.id === electionId
              ? {
                  ...e,
                  candidates: e.candidates.map((c) => (c.id === candidateId ? { ...c, eligibility } : c)),
                }
              : e
          ),
          governanceAuditLog: audit ? [audit, ...prev.governanceAuditLog] : prev.governanceAuditLog,
        };
      });
      pushToast('Candidate Eligibility Updated', `Status set to ${eligibility}.`, 'success');
    },
    [state, activePersona, pushToast]
  );

  const castElectionBallot = useCallback(
    (electionId: string, candidateId: string): string | null => {
      const check = validateElectionBallotSubmission(state, electionId, candidateId);
      if (!check.allowed) {
        pushToast(check.title ?? 'Election Ballot Rejected', check.reason, 'warning');
        return null;
      }
      const receiptHash = generateNonIdentifyingReceipt('EL', electionId);
      setState((prev) => ({
        ...prev,
        elections: prev.elections.map((el) => {
          if (el.id !== electionId || el.receiptByPersona[prev.activePersonaId]) return el;
          return {
            ...el,
            castCount: el.castCount + 1,
            candidates: el.candidates.map((c) => (c.id === candidateId ? { ...c, votes: c.votes + 1 } : c)),
            receiptByPersona: {
              ...el.receiptByPersona,
              [prev.activePersonaId]: { receiptHash, castAt: 'Just now · EAT' },
            },
          };
        }),
      }));
      pushToast('Secret Election Ballot Sealed (Demo)', `Non-identifying receipt ${receiptHash} issued.`, 'success');
      const el = state.elections.find((e) => e.id === electionId);
      const apiClient = createNestJsApiClient();
      const dbCircleId = el ? resolveDbCircleId(el.circleId) : null;
      if (apiClient && dbCircleId && electionId.startsWith('api-el-')) {
        apiClient.castElectionBallot(dbCircleId, electionId.slice('api-el-'.length), candidateId).catch(() => {});
      }
      return receiptHash;
    },
    [state, pushToast, resolveDbCircleId]
  );

  const publishElectionResults = useCallback(
    (electionId: string) => {
      const check = validateElectionTransition(state, electionId, 'Results Published');
      if (!check.allowed) {
        pushToast(check.title ?? 'Cannot Publish Results', check.reason, 'warning');
        return;
      }
      setState((prev) => {
        const el = prev.elections.find((e) => e.id === electionId);
        const audit = el
          ? createLocalAuditEntry({
              circleId: el.circleId,
              actor: activePersona,
              action: 'ELECTION_RESULTS_PUBLISHED',
              summary: `Published aggregate results for ${el.officeTitle} (${el.castCount}/${el.eligibleVoters} voters). Election locked against reopening.`,
              ruleVersion: prev.ruleSets[el.circleId]?.version ?? 'GOV-RULE-v2.1',
            })
          : null;
        return {
          ...prev,
          elections: prev.elections.map((e) => (e.id === electionId ? { ...e, status: 'Results Published' } : e)),
          governanceAuditLog: audit ? [audit, ...prev.governanceAuditLog] : prev.governanceAuditLog,
        };
      });
      pushToast('Official Election Results Published', 'Aggregate candidate tallies locked. Log Appointment Record separately.', 'success');
      const el = state.elections.find((e) => e.id === electionId);
      const apiClient = createNestJsApiClient();
      const dbCircleId = el ? resolveDbCircleId(el.circleId) : null;
      if (apiClient && dbCircleId && electionId.startsWith('api-el-')) {
        apiClient.transitionElection(dbCircleId, electionId.slice('api-el-'.length), 'closed').catch(() => {});
      }
    },
    [state, activePersona, pushToast, resolveDbCircleId]
  );

  const recordElectionAppointment = useCallback(
    (electionId: string, appointeeName: string) => {
      const check = validateElectionTransition(state, electionId, 'Appointment Recorded');
      if (!check.allowed) {
        pushToast(check.title ?? 'Cannot Record Appointment', check.reason, 'warning');
        return;
      }
      const recordCode = `APPT-2026-${Math.floor(100 + Math.random() * 899)}`;
      setState((prev) => {
        const el = prev.elections.find((e) => e.id === electionId);
        const audit = el
          ? createLocalAuditEntry({
              circleId: el.circleId,
              actor: activePersona,
              action: 'ELECTION_APPOINTMENT_RECORDED',
              summary: `Recorded separate Official Appointment ${recordCode} for ${appointeeName} (${el.officeTitle}). Election permanently sealed.`,
              ruleVersion: prev.ruleSets[el.circleId]?.version ?? 'GOV-RULE-v2.1',
            })
          : null;
        return {
          ...prev,
          elections: prev.elections.map((e) =>
            e.id === electionId
              ? {
                  ...e,
                  status: 'Appointment Recorded',
                  appointmentRecord: {
                    appointeeName,
                    effectiveDate: '2026-08-01',
                    recordedBy: activePersona.name,
                    recordCode,
                  },
                }
              : e
          ),
          governanceAuditLog: audit ? [audit, ...prev.governanceAuditLog] : prev.governanceAuditLog,
        };
      });
      pushToast('Separate Appointment Record Logged', `${appointeeName} recorded under ${recordCode}.`, 'success');
    },
    [state, activePersona, pushToast]
  );

  const toggleResolutionCriterion = useCallback(
    (resId: string, criterionId: string) => {
      if (!guardWrite()) return;
      setState((prev) => ({
        ...prev,
        resolutions: prev.resolutions.map((r) => {
          if (r.id !== resId) return r;
          const criteria = r.criteria.map((c) => (c.id === criterionId ? { ...c, completed: !c.completed } : c));
          const allDone = criteria.every((c) => c.completed);
          return { ...r, criteria, status: allDone ? 'Completed' : 'In Progress' };
        }),
      }));
    },
    [guardWrite]
  );

  const addResolutionEvidence = useCallback(
    (resId: string, fileName: string) => {
      if (!guardWrite()) return;
      setState((prev) => ({
        ...prev,
        resolutions: prev.resolutions.map((r) =>
          r.id === resId
            ? {
                ...r,
                evidenceFiles: [
                  ...r.evidenceFiles,
                  {
                    id: `ev-${Date.now()}`,
                    name: fileName,
                    uploadedBy: activePersona.name,
                    date: new Date().toISOString().slice(0, 10),
                  },
                ],
              }
            : r
        ),
      }));
      pushToast('Evidence Attached', `${fileName} logged to resolution audit pack.`, 'success');
    },
    [guardWrite, activePersona.name, pushToast]
  );

  const bridgeResolutionToProject = useCallback(
    (resId: string) => {
      if (!guardWrite()) return;
      const target = state.resolutions.find((r) => r.id === resId);
      if (!target || target.linkedProjectId) return;
      const newProjId = `gp-bridge-${Date.now()}`;
      setState((prev) => {
        const audit = createLocalAuditEntry({
          circleId: target.circleId,
          actor: activePersona,
          action: 'RESOLUTION_BRIDGED_TO_PROJECT',
          summary: `Bridged resolution ${target.code} (${target.decisionCode}) live into Circle Goals & Projects.`,
          ruleVersion: prev.ruleSets[target.circleId]?.version ?? 'GOV-RULE-v2.1',
        });
        return {
          ...prev,
          resolutions: prev.resolutions.map((r) => (r.id === resId ? { ...r, linkedProjectId: newProjId } : r)),
          goalsProjects: [
            {
              id: newProjId,
              circleId: target.circleId,
              kind: 'Project',
              title: target.title,
              owner: target.assignee,
              progress: Math.round(
                (target.criteria.filter((c) => c.completed).length / Math.max(1, target.criteria.length)) * 100
              ),
              dueDate: target.dueDate,
              status: 'On Track',
              linkedResolutionId: target.code,
              description: `Automatically bridged from passed Governance Resolution ${target.code} (${target.decisionCode}).`,
              milestones: target.criteria.map((c) => ({ id: `bm-${c.id}`, label: c.label, done: c.completed })),
            },
            ...prev.goalsProjects,
          ],
          governanceAuditLog: [audit, ...prev.governanceAuditLog],
        };
      });
      pushToast(
        'Linked Project Created in Circle Workspace',
        `${target.code} is now live inside Goals & Projects.`,
        'success'
      );
    },
    [guardWrite, state.resolutions, activePersona, pushToast]
  );

  const createMinutesDraft = useCallback(
    (circleId: string, meetingId: string, openingSummary: string): string | null => {
      const check = validateCreateMinutesDraft(state, circleId, meetingId);
      if (!check.allowed) {
        pushToast(check.title ?? 'Cannot Draft Minutes', check.reason, 'warning');
        return null;
      }
      const meeting = state.meetings.find((m) => m.id === meetingId && m.circleId === circleId);
      const circle = state.circles.find((c) => c.id === circleId);
      if (!meeting || !circle) return null;

      const id = `min-${circleId}-${Date.now()}`;
      const code = `MIN-${circleId.toUpperCase()}-${meeting.date.slice(0, 7)}-${String(state.minutes.length + 1).padStart(2, '0')}`;
      const quorumPct = Math.round((meeting.attendeesCheckedIn.length / Math.max(1, meeting.totalEligible)) * 100);
      const quorumMet = meeting.attendeesCheckedIn.length >= meeting.quorumRequired;
      const quorumRecorded = `${meeting.attendeesCheckedIn.length} / ${meeting.totalEligible} Eligible Voters Present (${quorumPct}% — ${quorumMet ? 'Quorum Met' : 'Below Quorum'})`;
      const ruleVer = state.ruleSets[circleId]?.version ?? circle.ruleVersion;

      setState((prev) => {
        const audit = createLocalAuditEntry({
          circleId,
          actor: activePersona,
          action: 'MINUTES_DRAFT_CREATED',
          summary: `Created 13-section Draft minutes ${code} linked to sitting "${meeting.title}" (${quorumRecorded}).`,
          ruleVersion: ruleVer,
        });
        return {
          ...prev,
          minutes: [
            {
              id,
              circleId,
              meetingId: meeting.id,
              meetingTitle: meeting.title,
              meetingDate: meeting.date,
              code,
              status: 'Draft',
              chairperson: meeting.chairperson || 'David Njoroge',
              secretary: activePersona.name,
              quorumRecorded,
              sections: [
                { num: 1, title: 'Meeting Header & Authority', content: `${meeting.meetingType} convened under ${ruleVer} on ${meeting.date} at ${meeting.timeEAT} (${meeting.location}).` },
                { num: 2, title: 'Attendance & Quorum Verification', content: `${quorumRecorded}. Checked-in members: ${meeting.attendeesCheckedIn.join(', ') || 'Pending roll call'}.` },
                { num: 3, title: 'Opening Remarks & Conflict Disclosures', content: openingSummary.trim() || `Sitting opened at ${meeting.timeEAT}. Members invited to disclose any pecuniary conflicts.` },
                { num: 4, title: 'Confirmation of Previous Minutes', content: 'Previous sitting minutes circulated and tabled for confirmation.' },
                { num: 5, title: 'Treasurer Non-Custodial Financial Report', content: `Reconciled sample equity pool KES ${circle.treasurySampleKES.toLocaleString()}; pending declarations KES ${circle.pendingContributionsKES.toLocaleString()}.` },
                { num: 6, title: 'Matters Arising & Previous Resolutions', content: 'Progress review of open circle resolutions and linked projects.' },
                { num: 7, title: 'Proposals & Structured Deliberation', content: 'Summary of tabled proposals, revision diffs, and moderated member deliberations.' },
                { num: 8, title: 'Formal Votes & Ballots Summary', content: 'Aggregate outcomes of formal binding votes (individual secret ballots excluded).' },
                { num: 9, title: 'Adopted Decisions & Resolutions', content: 'Actionable resolutions assigned with completion criteria and due dates.' },
                { num: 10, title: 'Welfare & Member Care (Aggregate Only)', content: 'Aggregate solidarity notice only. Confidential household cases remain strictly isolated.' },
                { num: 11, title: 'Upcoming Elections & Committee Notices', content: 'Updates from independent Election Admin and sub-committees.' },
                { num: 12, title: 'Any Other Business (AOB)', content: 'Additional member items logged for subsequent sitting agenda.' },
                { num: 13, title: 'Adjournment & Sign-Off Block', content: `Drafted by ${activePersona.name}. Pending officer review and final Chairperson/Secretary lock.` },
              ],
              amendments: [],
            },
            ...prev.minutes,
          ],
          governanceAuditLog: [audit, ...prev.governanceAuditLog],
        };
      });
      pushToast('13-Section Minutes Draft Created', `${code} linked to sitting with preserved quorum snapshot.`, 'success');
      const apiClient = createNestJsApiClient();
      const dbCircleId = resolveDbCircleId(circleId);
      if (apiClient && dbCircleId && meetingId.startsWith('api-mtg-')) {
        apiClient
          .createMinutes(dbCircleId, meetingId.slice('api-mtg-'.length), [
            { num: 1, title: 'Meeting Header & Authority', content: openingSummary.trim() || meeting.title },
          ])
          .catch(() => {});
      }
      return id;
    },
    [state, activePersona, pushToast, resolveDbCircleId]
  );

  const markMinutesReviewed = useCallback(
    (minutesId: string) => {
      if (!guardWrite()) return;
      const target = state.minutes.find((m) => m.id === minutesId);
      const check = validateMinutesReview(activePersona, target);
      if (!check.allowed) {
        pushToast(check.title ?? 'Review Blocked', check.reason, 'warning');
        return;
      }
      const reviewedAt = new Date().toISOString().slice(0, 10);
      setState((prev) => {
        const audit = target
          ? createLocalAuditEntry({
              circleId: target.circleId,
              actor: activePersona,
              action: 'MINUTES_REVIEWED',
              summary: `Marked 13-section minutes ${target.code} as Reviewed (ready for final immutability lock).`,
              ruleVersion: prev.ruleSets[target.circleId]?.version ?? 'GOV-RULE-v2.1',
            })
          : null;
        return {
          ...prev,
          minutes: prev.minutes.map((m) =>
            m.id === minutesId
              ? { ...m, status: 'Reviewed', reviewedBy: activePersona.name, reviewedAt }
              : m
          ),
          governanceAuditLog: audit ? [audit, ...prev.governanceAuditLog] : prev.governanceAuditLog,
        };
      });
      pushToast('Minutes Marked Reviewed', 'Record moved to Reviewed stage; ready for Finalise & Lock.', 'success');
      const apiClient = createNestJsApiClient();
      const dbCircleId = target ? resolveDbCircleId(target.circleId) : null;
      if (apiClient && dbCircleId && minutesId.startsWith('api-min-')) {
        apiClient.transitionMinutes(dbCircleId, minutesId.slice('api-min-'.length), 'reviewed').catch(() => {});
      }
    },
    [guardWrite, state.minutes, activePersona, pushToast, resolveDbCircleId]
  );

  const updateMinutesSection = useCallback(
    (minutesId: string, sectionNum: number, content: string) => {
      if (!guardWrite()) return;
      const target = state.minutes.find((m) => m.id === minutesId);
      const check = validateMinutesSectionEdit(activePersona, target);
      if (!check.allowed) {
        pushToast(check.title ?? 'Edit Blocked', check.reason, 'warning');
        return;
      }
      setState((prev) => ({
        ...prev,
        minutes: prev.minutes.map((m) =>
          m.id === minutesId && m.status !== 'Finalised & Locked'
            ? {
                ...m,
                sections: m.sections.map((s) => (s.num === sectionNum ? { ...s, content } : s)),
              }
            : m
        ),
      }));
      pushToast('Draft Section Saved', `Section ${sectionNum} updated before final lock.`, 'success');
    },
    [guardWrite, state.minutes, activePersona, pushToast]
  );

  const finaliseMinutes = useCallback(
    (minutesId: string) => {
      if (!guardWrite()) return;
      const target = state.minutes.find((m) => m.id === minutesId);
      const check = validateMinutesFinalisation(activePersona, target);
      if (!check.allowed) {
        pushToast(check.title ?? 'Finalisation Blocked', check.reason, 'warning');
        return;
      }
      setState((prev) => {
        const audit = target
          ? createLocalAuditEntry({
              circleId: target.circleId,
              actor: activePersona,
              action: 'MINUTES_FINALISED_LOCKED',
              summary: `Finalised and locked 13-section official minutes ${target.code} (immutable original preserved; sitting & quorum refs sealed).`,
              ruleVersion: prev.ruleSets[target.circleId]?.version ?? 'GOV-RULE-v2.1',
            })
          : null;
        return {
          ...prev,
          minutes: prev.minutes.map((m) => (m.id === minutesId ? { ...m, status: 'Finalised & Locked' } : m)),
          governanceAuditLog: audit ? [audit, ...prev.governanceAuditLog] : prev.governanceAuditLog,
        };
      });
      pushToast('Minutes Finalised & Locked', 'Original record is now immutable. Future clarifications use Formal Amendments.', 'success');
      const apiClient = createNestJsApiClient();
      const dbCircleId = target ? resolveDbCircleId(target.circleId) : null;
      if (apiClient && dbCircleId && minutesId.startsWith('api-min-')) {
        apiClient.transitionMinutes(dbCircleId, minutesId.slice('api-min-'.length), 'locked').catch(() => {});
      }
    },
    [guardWrite, state.minutes, activePersona, pushToast, resolveDbCircleId]
  );

  const addMinutesAmendment = useCallback(
    (minutesId: string, sectionNum: number, note: string) => {
      if (!guardPermission('canFinaliseMinutes')) return;
      setState((prev) => {
        const target = prev.minutes.find((m) => m.id === minutesId);
        const audit = target
          ? createLocalAuditEntry({
              circleId: target.circleId,
              actor: activePersona,
              action: 'MINUTES_FORMAL_AMENDMENT',
              summary: `Appended non-destructive Formal Amendment to Section ${sectionNum} of ${target.code}.`,
              ruleVersion: prev.ruleSets[target.circleId]?.version ?? 'GOV-RULE-v2.1',
            })
          : null;
        return {
          ...prev,
          minutes: prev.minutes.map((m) =>
            m.id === minutesId
              ? {
                  ...m,
                  amendments: [
                    ...m.amendments,
                    {
                      id: `am-${Date.now()}`,
                      date: new Date().toISOString().slice(0, 10),
                      author: activePersona.name,
                      sectionNum,
                      note,
                    },
                  ],
                }
              : m
          ),
          governanceAuditLog: audit ? [audit, ...prev.governanceAuditLog] : prev.governanceAuditLog,
        };
      });
      pushToast('Formal Amendment Logged', `Non-destructive amendment appended for Section ${sectionNum}.`, 'success');
    },
    [guardPermission, activePersona, pushToast]
  );

  const publishNewRuleVersion = useCallback(
    (circleId: string, quorumPercent: number, secretThresholdKES: number, summary: string) => {
      if (!guardPermission('canEditGovRules')) return;
      setState((prev) => {
        const current = prev.ruleSets[circleId];
        if (!current) return prev;
        const parts = current.version.split('v');
        const nextVer = `${parts[0]}v${(parseFloat(parts[1] || '2.1') + 0.1).toFixed(1)}`;
        const audit = createLocalAuditEntry({
          circleId,
          actor: activePersona,
          action: 'GOVERNANCE_RULES_PUBLISHED',
          summary: `Published ${nextVer} (Quorum ${quorumPercent}%, Secret Ballot Cap KES ${secretThresholdKES.toLocaleString()}): ${summary}`,
          ruleVersion: nextVer,
        });
        return {
          ...prev,
          circles: prev.circles.map((c) =>
            c.id === circleId ? { ...c, ruleVersion: nextVer, quorumPercent } : c
          ),
          ruleSets: {
            ...prev.ruleSets,
            [circleId]: {
              ...current,
              version: nextVer,
              effectiveDate: new Date().toISOString().slice(0, 10),
              quorumPercent,
              secretBallotThresholdKES: secretThresholdKES,
              auditTrail: [
                {
                  version: nextVer,
                  date: new Date().toISOString().slice(0, 10),
                  summary,
                  approvedBy: activePersona.name,
                },
                ...current.auditTrail,
              ],
            },
          },
          governanceAuditLog: [audit, ...prev.governanceAuditLog],
        };
      });
      pushToast('New Governance Rule Version Published', 'Historical versions remain archived in the audit trail.', 'success');
    },
    [guardPermission, activePersona, pushToast]
  );

  return (
    <AppContext.Provider
      value={{
        state,
        toasts,
        dismissToast,
        pushToast,
        updateState,
        resetDemoData,
        setExperience,
        navigatePublic,
        enterMemberWorkspace,
        openCircleWorkspace,
        openGovernanceSuite,
        setPersona,
        setActiveCircle,
        setSystemState,
        setLanguage,
        toggleReducedMotion,
        toggleDemoBar,
        setCoverageDrawerOpen,
        startJourney,
        setSearchOpen,
        activePersona,
        apiUser,
        syncFromBackend,
        signOutUser,
        guestMode,
        enterGuestMode,
        progressiveOnboarding,
        saveProgressiveOnboarding,
        exitGuestMode,
        guestLikes,
        guestSaves,
        toggleGuestLike,
        toggleGuestSave,
        guestPrompt,
        requireRegisteredAction,
        dismissGuestPrompt,
        isWriteBlocked,
        writeBlockReason,
        respondInvitation,
        submitContribution,
        reconcileLedgerEntry,
        toggleSaveOpportunity,
        applyOpportunity,
        withdrawOpportunity,
        createPassportShare,
        revokePassportShare,
        replyInboxThread,
        markThreadRead,
        submitWelfareRequest,
        advanceWelfareStatus,
        submitDispute,
        toggleProjectMilestone,
        createCircle,
        issueCircleInvite,
        revokeCircleInvite,
        redeemCircleInvite,
        toggleOnboardingStep,
        setOnboardingDismissed,
        rsvpMeeting,
        scheduleMeeting,
        toggleAttendeeCheckIn,
        updateMeetingStatus,
        reorderAgendaItem,
        addAgendaItem,
        addProposalAmendment,
        addProposalComment,
        togglePinComment,
        moderateComment,
        advanceProposalStage,
        createVoteOrPoll,
        createElection,
        openElectionVoting,
        createMinutesDraft,
        markMinutesReviewed,
        castSecretBallot,
        castInformalPoll,
        closeAndValidateVote,
        nominateCandidate,
        setCandidateEligibility,
        castElectionBallot,
        publishElectionResults,
        recordElectionAppointment,
        toggleResolutionCriterion,
        addResolutionEvidence,
        bridgeResolutionToProject,
        updateMinutesSection,
        finaliseMinutes,
        addMinutesAmendment,
        publishNewRuleVersion,
        repositoryAdapterId: repository.adapterId,
        simulateSignIn: async (params) => {
          const res = await repository.authKyc.simulateSignIn(state, params);
          if (!res.ok) {
            pushToast(res.error.title, res.error.message, 'warning');
            return false;
          }
          exitGuestMode();
          setState(res.nextState);
          pushToast(
            'Simulated Demo Sign-In Active',
            `Signed in as ${PERSONAS[res.data.personaId].name} (${params.method}) — simulated browser session only.`,
            'success'
          );
          return true;
        },
        togglePasskeyDemoEnrollment: async (enrolled) => {
          const res = await repository.authKyc.togglePasskeyDemoEnrollment(state, enrolled);
          if (!res.ok) {
            pushToast(res.error.title, res.error.message, 'warning');
            return false;
          }
          setState(res.nextState);
          pushToast(
            enrolled ? 'Passkey Preview Enabled (Simulated)' : 'Passkey Preview Disabled',
            'Real WebAuthn cryptographic attestation will be wired on the backend.',
            'info'
          );
          return true;
        },
        submitFictionalKyc: async (params) => {
          const res = await repository.authKyc.submitFictionalKyc(state, params);
          if (!res.ok) {
            pushToast(res.error.title, res.error.message, 'warning');
            return false;
          }
          setState(res.nextState);
          pushToast(
            'Fictional KYC Submitted for Mock Review',
            `Synthetic ref ${res.data.syntheticIdRef} queued. Zero real IDs or biometrics stored.`,
            'success'
          );
          return true;
        },
        reviewFictionalKyc: async (params) => {
          const res = await repository.authKyc.reviewFictionalKyc(state, params);
          if (!res.ok) {
            pushToast(res.error.title, res.error.message, 'warning');
            return false;
          }
          setState(res.nextState);
          pushToast(
            `Mock KYC Updated: ${res.data.status}`,
            `${PERSONAS[params.targetPersonaId].name} (${res.data.syntheticIdRef}) reviewed in demonstration workflow.`,
            'success'
          );
          return true;
        },
        ingestStatementBatch: async (params) => {
          const res = await repository.reconciliation.ingestStatementBatch(state, params);
          if (!res.ok) {
            pushToast(res.error.title, res.error.message, 'warning');
            return false;
          }
          setState(res.nextState);
          const apiClient = createNestJsApiClient();
          const dbCircleId = resolveDbCircleId(params.circleId);
          if (apiClient && dbCircleId) {
            apiClient
              .ingestStatementBatch(dbCircleId, {
                sourceLabel: params.sourceLabel,
                rows: res.data.rows.map((r) => ({ refCode: r.parsedRefCode, amountKes: r.parsedAmountKES })),
              })
              .catch(() => {});
          }
          pushToast(
            'Stage 1 Suggested Matches Parsed',
            `${res.data.rows.length} statement row(s) parsed locally. Review and confirm in Stage 2 before reconciliation.`,
            'info'
          );
          return true;
        },
        reviewStatementMatch: async (params) => {
          const res = await repository.reconciliation.reviewStatementMatch(state, params);
          if (!res.ok) {
            pushToast(res.error.title, res.error.message, 'warning');
            return false;
          }
          setState(res.nextState);
          pushToast(
            res.data.stage === 'Treasurer Reviewed' ? 'Stage 2 Match Confirmed' : 'Returned to Stage 1 Suggested',
            `Reference ${res.data.parsedRefCode} (${res.data.stage}).`,
            'info'
          );
          return true;
        },
        commitReviewedMatches: async (params) => {
          const res = await repository.reconciliation.commitReviewedMatches(state, params);
          if (!res.ok) {
            pushToast(res.error.title, res.error.message, 'warning');
            return false;
          }
          setState(res.nextState);
          const dupMsg =
            res.data.skippedDuplicates.length > 0
              ? ` Skipped duplicate(s): ${res.data.skippedDuplicates.join(', ')}.`
              : '';
          pushToast(
            'Stage 3 Reconciled Demonstration Records Committed',
            `${res.data.reconciledCount} Treasurer-reviewed receipt(s) reconciled while preserving original declarations.${dupMsg}`,
            'success'
          );
          return true;
        },
        applyConstitutionTemplate: async (circleId, templateKey) => {
          const res = await repository.constitution.applyTemplateToDraft(state, { circleId, templateKey });
          if (!res.ok) {
            pushToast(res.error.title, res.error.message, 'warning');
            return false;
          }
          setState(res.nextState);
          pushToast(
            'Draft Constitution Loaded',
            `${res.data.templateName} loaded into Working Draft (active adopted version unchanged).`,
            'info'
          );
          return true;
        },
        saveConstitutionDraftClause: async (circleId, clause) => {
          const res = await repository.constitution.saveDraftClause(state, { circleId, clause });
          if (!res.ok) {
            pushToast(res.error.title, res.error.message, 'warning');
            return false;
          }
          setState(res.nextState);
          pushToast('Draft Clause Saved', `${clause.articleNumber} updated in Working Draft (not yet adopted).`, 'info');
          return true;
        },
        updateConstitutionNoticePolicy: async (circleId, noticeDays, frameworkLabel) => {
          const res = await repository.constitution.updateDraftNoticePolicy(state, {
            circleId,
            noticeDays,
            frameworkLabel,
          });
          if (!res.ok) {
            pushToast(res.error.title, res.error.message, 'warning');
            return false;
          }
          setState(res.nextState);
          pushToast(
            'Draft Notice Policy Updated',
            `${noticeDays}-day notice requirement staged in Working Draft until formal adoption.`,
            'info'
          );
          return true;
        },
        adoptConstitutionVersion: async (circleId, adoptionSummary) => {
          const res = await repository.constitution.adoptConstitutionVersion(state, { circleId, adoptionSummary });
          if (!res.ok) {
            pushToast(res.error.title, res.error.message, 'warning');
            return false;
          }
          setState(res.nextState);
          const apiClient = createNestJsApiClient();
          const dbCircleId = resolveDbCircleId(circleId);
          if (apiClient && dbCircleId) {
            apiClient.adoptConstitution(dbCircleId, adoptionSummary).catch(() => {});
          }
          pushToast(
            `Formally Adopted ${res.data.activeVersion}`,
            'New constitutional version sealed; all previous versions remain immutably archived.',
            'success'
          );
          return true;
        },
        assembleAgmArchivePack: async (params): Promise<AgmArchivePackDocument | null> => {
          const res: RepoResult<AgmArchivePackDocument> = await repository.archiveNotice.assembleAgmArchivePack(
            state,
            params
          );
          if (!res.ok) {
            pushToast(res.error.title, res.error.message, 'warning');
            return null;
          }
          return res.data;
        },
        dispatchSittingNotice: async (params) => {
          const res = await repository.archiveNotice.dispatchSittingNotice(state, params);
          if (!res.ok) {
            pushToast(res.error.title, res.error.message, 'warning');
            return false;
          }
          setState(res.nextState);
          const apiClient = createNestJsApiClient();
          const dbCircleId = resolveDbCircleId(params.circleId);
          if (apiClient && dbCircleId) {
            apiClient
              .dispatchSittingNotice(dbCircleId, {
                meetingId: params.meetingId,
                noticeType: res.data.noticeType,
                channel: res.data.channel,
                language: state.language,
                daysBeforeSitting: res.data.daysBeforeSitting,
                previewText: res.data.previewText,
              })
              .catch(() => {});
          }
          pushToast(
            'Sitting Notice Logged (Demo Dispatch)',
            `${res.data.noticeType} via ${res.data.channel} (${res.data.meetsConstitutionalWindow ? 'meets' : 'below'} ${res.data.configuredNoticeDays}d constitutional rule).`,
            res.data.meetsConstitutionalWindow ? 'success' : 'warning'
          );
          return true;
        },
        updateMediationStage: async (dossierId, nextStage, note) => {
          const res = await repository.mediation.updateMediationStage(state, { dossierId, nextStage, note });
          if (!res.ok) {
            pushToast(res.error.title, res.error.message, 'warning');
            return false;
          }
          setState(res.nextState);
          pushToast('Mediation Dossier Updated', `${res.data.caseCode} moved to "${res.data.stage}" (simulated).`, 'success');
          return true;
        },
        toggleMediationChecklistItem: async (dossierId, itemId) => {
          const res = await repository.mediation.toggleMediationChecklistItem(state, { dossierId, itemId });
          if (!res.ok) {
            pushToast(res.error.title, res.error.message, 'warning');
            return false;
          }
          setState(res.nextState);
          return true;
        },
        addNeutralMediationNote: async (dossierId, body) => {
          const res = await repository.mediation.addNeutralMediationNote(state, { dossierId, body });
          if (!res.ok) {
            pushToast(res.error.title, res.error.message, 'warning');
            return false;
          }
          setState(res.nextState);
          pushToast('Neutral Note Recorded', `Added to anonymized dossier ${res.data.caseCode}.`, 'info');
          return true;
        },
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
