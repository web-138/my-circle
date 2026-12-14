import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowRight,
  Calendar as CalendarIcon,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  List,
  Mail,
  MapPin,
  Megaphone,
  Plus,
  Send,
  ShieldCheck,
  UserCheck,
  Users,
  XCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  AnimatedProgressBar,
  CascadeItem,
  PageMotionShell,
  SlidingTabBar,
  StaggerCascade,
} from '../../components/ui/MotionPrimitives';
import { IntegrityBadge, MetricStrip, ModalDialog, StatusBadge } from '../../components/ui/Primitives';
import { CeremonialBackdropSVG } from '../../components/ui/EditorialArt';
import { DispatchedSittingNotice, GovMeeting, LanguageCode } from '../../types/mycircle';

const SAMPLE_ROSTER = [
  'Amina Ochieng',
  'David Njoroge',
  'Grace Mwangi',
  'Sarah Wanjiku',
  'Brian Kamau',
  'Samuel Kariuki',
  'Mercy Otieno',
  'Peter Kimani',
  'Lydia Muthoni',
  'Josephine Achieng',
  'Daniel Kiprop',
  'Esther Wairimu',
  'Kevin Omondi',
  'Faith Wambui',
  'John Mwenda',
  'Rose Nyambura',
  'Victor Odhiambo',
  'Beatrice Chebet',
];

export function GovernanceOverviewView() {
  const { state, activePersona, openGovernanceSuite } = useApp();
  const circle = state.circles.find((c) => c.id === state.activeCircleId) ?? state.circles[0];
  const roles = activePersona.rolesByCircle[circle.id] ?? ['Voting Member'];

  const meetings = state.meetings.filter((m) => m.circleId === circle.id);
  const openVotes = state.votes.filter((v) => v.circleId === circle.id && v.status === 'Open');
  const openProposals = state.proposals.filter((p) => p.circleId === circle.id && p.stage !== 'Decided');
  const activeRes = state.resolutions.filter((r) => r.circleId === circle.id && r.status !== 'Completed');

  const roleAdaptiveCTA = activePersona.permissions.canManageElections
    ? { label: 'Review Candidate Eligibility & Election', tab: 'votes' as const, badge: 'Election Admin View' }
    : activePersona.permissions.canFinaliseMinutes && !activePersona.permissions.canCloseVotes
      ? { label: 'Schedule Sitting or Finalise Minutes', tab: 'minutes' as const, badge: 'Secretary Workspace' }
      : activePersona.permissions.canCloseVotes
        ? { label: 'Review Proposals & Validate Ballots', tab: 'proposals' as const, badge: 'Chairperson Oversight' }
        : { label: 'Cast Open Secret Ballot', tab: 'votes' as const, badge: 'Voting Member View' };

  return (
    <PageMotionShell motionKey={`gov-ov-${circle.id}-${activePersona.id}`} combo="deckLift" className="space-y-6">
      {/* Role-Adaptive Hero Banner */}
      <div className="mc-card-forest rounded-3xl p-6 sm:p-8 text-paper relative overflow-hidden">
        <CeremonialBackdropSVG />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge tone="amber">{roleAdaptiveCTA.badge}</StatusBadge>
              <span className="text-xs font-mono text-paper/80">{circle.ruleVersion}</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold">
              Meetings, Governance & Collective Decisions
            </h1>
            <p className="text-sm text-paper/80 max-w-2xl">
              Signed in as <strong>{activePersona.name}</strong> ({roles.join(' · ')}). Constitutional quorum requires{' '}
              <strong className="tabular-nums">{circle.quorumPercent}%</strong> of {circle.eligibleVoters} eligible voters.
            </p>
          </div>
          <button
            onClick={() => openGovernanceSuite(circle.id, roleAdaptiveCTA.tab)}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-amber text-forest-ink font-bold text-sm hover:bg-amber/90 whitespace-nowrap self-start lg:self-auto cursor-pointer"
          >
            {roleAdaptiveCTA.label}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <MetricStrip
        items={[
          { label: 'Upcoming Sittings', value: `${meetings.filter((m) => m.status === 'Scheduled').length}`, hint: 'EAT timezone notices' },
          { label: 'Open Formal / Informal', value: `${openVotes.length}`, accent: 'amber', hint: 'Quorum snapshot active' },
          { label: 'Proposals in Deliberation', value: `${openProposals.length}`, hint: 'Revision-tracked motions' },
          { label: 'Active Resolutions', value: `${activeRes.length}`, accent: 'approved', hint: 'Bridgeable to Projects' },
        ]}
      />

      {/* Role-Aware Attention Queue */}
      <section className="space-y-3">
        <h2 className="font-serif text-2xl font-semibold text-forest-ink">Governance Attention Queue</h2>
        <StaggerCascade className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {openVotes.map((v) => {
            const pct = Math.round((v.castCount / Math.max(1, v.eligibleVoters)) * 100);
            const hasReceipt = Boolean(v.receiptByPersona[state.activePersonaId]);
            return (
              <CascadeItem key={v.id} combo="rise">
                <div className={`${v.kind === 'Formal Binding Vote' ? 'mc-formal-vote-card' : 'mc-informal-poll-card'} rounded-2xl p-5 space-y-3`}>
                  <div className="flex items-center justify-between gap-2">
                    <StatusBadge tone={v.kind === 'Formal Binding Vote' ? 'forest' : 'amber'}>{v.kind}</StatusBadge>
                    <span className="text-xs font-mono text-forest-ink/60">{v.code}</span>
                  </div>
                  <h3 className="font-serif text-lg font-semibold text-forest-ink">{v.title}</h3>
                  {v.kind === 'Formal Binding Vote' && (
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span>Quorum Progress</span>
                        <span className="font-bold tabular-nums">{v.castCount} / {v.quorumRequired} required</span>
                      </div>
                      <AnimatedProgressBar
                        percent={pct}
                        thresholdPercent={Math.round((v.quorumRequired / v.eligibleVoters) * 100)}
                        tone={v.castCount >= v.quorumRequired ? 'approved' : 'amber'}
                      />
                    </div>
                  )}
                  <div className="flex items-center justify-between pt-2">
                    <span className="text-xs text-forest-ink/65">
                      {hasReceipt ? 'Receipt Sealed ✓' : `Closes ${v.closesAt}`}
                    </span>
                    <button
                      onClick={() => openGovernanceSuite(circle.id, 'votes')}
                      className="text-xs font-bold text-forest hover:underline cursor-pointer"
                    >
                      Open Ballot →
                    </button>
                  </div>
                </div>
              </CascadeItem>
            );
          })}
        </StaggerCascade>
      </section>
    </PageMotionShell>
  );
}

export function GovernanceMeetingsView() {
  const {
    state,
    activePersona,
    rsvpMeeting,
    scheduleMeeting,
    toggleAttendeeCheckIn,
    updateMeetingStatus,
    dispatchSittingNotice,
    openGovernanceSuite,
    isWriteBlocked,
  } = useApp();

  const circle = state.circles.find((c) => c.id === state.activeCircleId) ?? state.circles[0];
  const meetings = state.meetings.filter((m) => m.circleId === circle.id);
  const circleNotices = state.dispatchedNotices.filter((n) => n.circleId === circle.id);
  const configuredNoticeDays =
    state.constitutions[circle.id]?.adoptedHistory[0]?.noticeDays ??
    state.ruleSets[circle.id]?.noticeDays ??
    14;

  const [viewMode, setViewMode] = useState<'list' | 'calendar' | 'notices'>('list');
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [attendanceMtgId, setAttendanceMtgId] = useState<string | null>(null);
  const [statusMtgId, setStatusMtgId] = useState<string | null>(null);
  const [statusReason, setStatusReason] = useState('');

  // Stage 5B: Configurable EAT Sitting Notices Composer state
  const [noticeMtgId, setNoticeMtgId] = useState<string>(meetings[0]?.id ?? '');
  const [noticeType, setNoticeType] = useState<DispatchedSittingNotice['noticeType']>('Statutory Sitting Notice');
  const [noticeChannel, setNoticeChannel] = useState<DispatchedSittingNotice['channel']>('WhatsApp Share');
  const [noticeLang, setNoticeLang] = useState<LanguageCode>(state.language);
  const [daysBefore, setDaysBefore] = useState<number>(configuredNoticeDays);
  const [copiedNotice, setCopiedNotice] = useState(false);
  const [dispatchingNotice, setDispatchingNotice] = useState(false);

  const selectedNoticeMeeting = meetings.find((m) => m.id === noticeMtgId) ?? meetings[0];
  const meetsWindow = daysBefore >= configuredNoticeDays;

  const composedNoticePreview = (() => {
    const title = selectedNoticeMeeting?.title ?? `${circle.name} Sitting`;
    const dateStr = selectedNoticeMeeting?.date ?? '2026-07-18';
    const timeStr = selectedNoticeMeeting?.timeEAT ?? '10:00 – 12:00 EAT';
    const venueStr = selectedNoticeMeeting?.location ?? 'Verified Hybrid Venue';
    if (noticeType === 'Redacted Welfare Alert') {
      return noticeLang === 'sw'
        ? `[TAARIFA YA SIRI · ${circle.name}] Ombi la ustawi linahitaji mapitio ya Afisa wa Ustawi pekee. Hakuna maelezo ya familia yanayoshirikiwa hadharani. (Kikao: ${dateStr}, ${timeStr})`
        : `[CONFIDENTIAL WELFARE NOTICE · ${circle.name}] A private household support case is awaiting vetted Welfare Officer review. Zero personal medical or family details are disclosed here. (Ref sitting: ${dateStr}, ${timeStr})`;
    }
    if (noticeLang === 'sw') {
      return `[ILANI RASMI · ${circle.name}] ${noticeType}: "${title}" itafanyika tarehe ${dateStr} (${timeStr}) — ${venueStr}. Akidi ya kikatiba: ${circle.quorumPercent}%. Tafadhali thibitisha mahudhurio (RSVP). (${circle.ruleVersion})`;
    }
    return `[OFFICIAL NOTICE · ${circle.name}] ${noticeType}: "${title}" scheduled for ${dateStr} (${timeStr}) at ${venueStr}. Constitutional quorum: ${circle.quorumPercent}% of ${circle.eligibleVoters} eligible voters. Please confirm RSVP under ${circle.ruleVersion}.`;
  })();

  const handleCopyNotice = async () => {
    try {
      await navigator.clipboard.writeText(composedNoticePreview);
      setCopiedNotice(true);
      setTimeout(() => setCopiedNotice(false), 2200);
    } catch {
      setCopiedNotice(false);
    }
  };

  const handleDispatchNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedNoticeMeeting) return;
    setDispatchingNotice(true);
    await dispatchSittingNotice({
      circleId: circle.id,
      meetingId: selectedNoticeMeeting.id,
      noticeType,
      channel: noticeChannel,
      language: noticeLang,
      daysBeforeSitting: daysBefore,
      previewText: composedNoticePreview,
    });
    setDispatchingNotice(false);
  };

  // Schedule wizard form
  const [newTitle, setNewTitle] = useState('');
  const [newType, setNewType] = useState<GovMeeting['meetingType']>('Monthly Ordinary');
  const [newDate, setNewDate] = useState('2026-08-01');
  const [newTime, setNewTime] = useState('10:00 – 12:00 EAT');
  const [newLoc, setNewLoc] = useState('Kilimani Civic Hall + Verified Zoom Bridge');

  // Monthly grid calendar state (0-indexed month: 6 = July 2026)
  const [calYear, setCalYear] = useState(2026);
  const [calMonth, setCalMonth] = useState(6);

  const shiftMonth = (delta: number) => {
    const d = new Date(calYear, calMonth + delta, 1);
    setCalYear(d.getFullYear());
    setCalMonth(d.getMonth());
  };

  const monthLabel = new Date(calYear, calMonth, 1).toLocaleDateString('en-KE', {
    month: 'long',
    year: 'numeric',
  });
  const firstDow = (new Date(calYear, calMonth, 1).getDay() + 6) % 7; // Mon = 0 .. Sun = 6
  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
  const calendarCells: (number | null)[] = [
    ...Array.from({ length: firstDow }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  while (calendarCells.length % 7 !== 0) {
    calendarCells.push(null);
  }
  const monthPrefix = `${calYear}-${String(calMonth + 1).padStart(2, '0')}`;
  const monthMeetings = meetings.filter((m) => m.date.startsWith(monthPrefix));

  const attendanceMeeting = meetings.find((m) => m.id === attendanceMtgId);
  const statusMeeting = meetings.find((m) => m.id === statusMtgId);

  const handleSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    scheduleMeeting({
      circleId: circle.id,
      title: newTitle.trim(),
      meetingType: newType,
      date: newDate,
      timeEAT: newTime,
      location: newLoc,
      quorumRequired: Math.ceil((circle.eligibleVoters * circle.quorumPercent) / 100),
      totalEligible: circle.eligibleVoters,
      chairperson: 'David Njoroge',
      secretary: 'Grace Mwangi',
    });
    setNewTitle('');
    setScheduleOpen(false);
  };

  return (
    <PageMotionShell motionKey={`gov-mtg-${circle.id}`} combo="slideLeft" className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-forest-ink">Meetings & Sittings</h1>
          <p className="text-sm text-forest-ink/70 mt-1">
            All times in East Africa Time (EAT / UTC+3). Attendance roll call calculates constitutional quorum live.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <SlidingTabBar
            layoutGroup="mtg-view"
            active={viewMode}
            onChange={setViewMode}
            tabs={[
              { id: 'list', label: 'List View' },
              { id: 'calendar', label: 'Calendar' },
              { id: 'notices', label: `Sitting Notices (${circleNotices.length})` },
            ]}
          />
          {activePersona.permissions.canScheduleMeetings && (
            <button
              disabled={isWriteBlocked}
              onClick={() => setScheduleOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-forest text-paper text-sm font-semibold hover:bg-forest-mid disabled:opacity-50 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Schedule Meeting
            </button>
          )}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {viewMode === 'list' ? (
          <motion.div
            key="list-view"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-4"
          >
            {meetings.map((mtg) => {
              const checked = mtg.attendeesCheckedIn.length;
              const quorumMet = checked >= mtg.quorumRequired;
              const pct = Math.round((checked / Math.max(1, mtg.totalEligible)) * 100);
              return (
                <div key={mtg.id} className="mc-card rounded-2xl p-5 sm:p-6 space-y-4">
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge
                          tone={
                            mtg.status === 'Completed'
                              ? 'approved'
                              : mtg.status === 'Postponed' || mtg.status === 'Cancelled'
                                ? 'danger'
                                : 'forest'
                          }
                        >
                          {mtg.status}
                        </StatusBadge>
                        <StatusBadge tone="neutral">{mtg.meetingType}</StatusBadge>
                        <StatusBadge tone={mtg.rsvpStatus === 'Attending' ? 'approved' : mtg.rsvpStatus === 'Apologies' ? 'warn' : 'info'}>
                          Your RSVP: {mtg.rsvpStatus}
                        </StatusBadge>
                      </div>
                      <h2 className="font-serif text-xl sm:text-2xl font-semibold text-forest-ink">{mtg.title}</h2>
                      <p className="text-xs sm:text-sm text-forest-ink/70 flex flex-wrap gap-x-4 gap-y-1">
                        <span className="inline-flex items-center gap-1 tabular-nums"><CalendarIcon className="w-3.5 h-3.5 text-forest" /> {mtg.date}</span>
                        <span className="inline-flex items-center gap-1 tabular-nums"><Clock className="w-3.5 h-3.5 text-forest" /> {mtg.timeEAT}</span>
                        <span className="inline-flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-forest" /> {mtg.location}</span>
                      </p>
                    </div>

                    {/* RSVP Controls */}
                    {mtg.status === 'Scheduled' && (
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          disabled={isWriteBlocked}
                          onClick={() => rsvpMeeting(mtg.id, 'Attending')}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                            mtg.rsvpStatus === 'Attending'
                              ? 'bg-forest text-paper'
                              : 'bg-ivory border border-forest/20 text-forest-ink'
                          }`}
                        >
                          Attending
                        </button>
                        <button
                          disabled={isWriteBlocked}
                          onClick={() => rsvpMeeting(mtg.id, 'Apologies')}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                            mtg.rsvpStatus === 'Apologies'
                              ? 'bg-amber text-forest-ink'
                              : 'bg-ivory border border-forest/20 text-forest-ink'
                          }`}
                        >
                          Apologies
                        </button>
                      </div>
                    )}
                  </div>

                  {mtg.historyNote && (
                    <div className="p-3 rounded-xl bg-status-warn-bg/70 border border-amber-700/20 text-xs text-status-warn-ink">
                      <strong>Preserved Notice History:</strong> {mtg.historyNote}
                    </div>
                  )}

                  {/* Quorum Bar */}
                  <div className="rounded-xl bg-ivory p-3.5 border border-forest/10 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-semibold inline-flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-forest" />
                        Verified Check-In Attendance
                      </span>
                      <span className={`font-bold tabular-nums ${quorumMet ? 'text-status-approved-ink' : 'text-amber-ink'}`}>
                        {checked} / {mtg.totalEligible} Eligible ({pct}% · {quorumMet ? 'Quorum Met ✓' : `Need ${mtg.quorumRequired - checked} more`})
                      </span>
                    </div>
                    <AnimatedProgressBar
                      percent={pct}
                      thresholdPercent={Math.round((mtg.quorumRequired / Math.max(1, mtg.totalEligible)) * 100)}
                      tone={quorumMet ? 'approved' : 'amber'}
                    />
                  </div>

                  {/* Footer Actions */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
                    <span className="text-forest-ink/65">
                      Chair: <strong>{mtg.chairperson}</strong> · Secretary: <strong>{mtg.secretary}</strong>
                    </span>
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => openGovernanceSuite(circle.id, 'agendas')}
                        className="px-3 py-1.5 rounded-lg bg-forest-tint text-forest font-bold hover:bg-forest hover:text-paper transition-colors cursor-pointer"
                      >
                        <List className="w-3.5 h-3.5 inline mr-1" />
                        Open Agenda
                      </button>
                      <button
                        onClick={() => setAttendanceMtgId(mtg.id)}
                        className="px-3 py-1.5 rounded-lg bg-ivory-warm border border-forest/15 font-bold hover:border-forest cursor-pointer"
                      >
                        <UserCheck className="w-3.5 h-3.5 inline mr-1" />
                        Attendance & Quorum
                      </button>
                      {activePersona.permissions.canScheduleMeetings && mtg.status === 'Scheduled' && (
                        <button
                          disabled={isWriteBlocked}
                          onClick={() => {
                            setStatusMtgId(mtg.id);
                            setStatusReason('');
                          }}
                          className="px-3 py-1.5 rounded-lg border border-red-700/25 text-status-danger-ink font-semibold hover:bg-status-danger-bg disabled:opacity-50 cursor-pointer"
                        >
                          Postpone / Cancel
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </motion.div>
        ) : viewMode === 'calendar' ? (
          /* FULL 7-COLUMN MONTHLY GRID CALENDAR VIEW */
          <motion.div
            key="cal-view"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="mc-card rounded-2xl p-5 sm:p-6 space-y-5"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-serif text-xl sm:text-2xl font-semibold text-forest-ink">
                  {monthLabel} · Governance Calendar (EAT)
                </h2>
                <p className="text-xs text-forest-ink/65 mt-0.5">
                  Click any sitting badge to inspect live attendance roll call and constitutional quorum.
                </p>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <div className="inline-flex items-center rounded-xl border border-forest/15 bg-ivory p-0.5">
                  <button
                    type="button"
                    onClick={() => shiftMonth(-1)}
                    aria-label="Previous month"
                    className="p-1.5 rounded-lg hover:bg-paper text-forest-ink cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="px-3 text-xs font-bold tabular-nums text-forest-ink">
                    {monthLabel}
                  </span>
                  <button
                    type="button"
                    onClick={() => shiftMonth(1)}
                    aria-label="Next month"
                    className="p-1.5 rounded-lg hover:bg-paper text-forest-ink cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
                <StatusBadge tone="info">
                  {monthMeetings.length} Sitting{monthMeetings.length === 1 ? '' : 's'} This Month
                </StatusBadge>
              </div>
            </div>

            {/* Quick Month Jump Chips */}
            <div className="flex items-center gap-1.5 flex-wrap text-[11px]">
              <span className="text-forest-ink/60 font-semibold mr-1">Jump to sitting month:</span>
              {[
                { label: 'May 2026', y: 2026, m: 4 },
                { label: 'Jun 2026', y: 2026, m: 5 },
                { label: 'Jul 2026', y: 2026, m: 6 },
                { label: 'Aug 2026', y: 2026, m: 7 },
              ].map((opt) => {
                const isSel = calYear === opt.y && calMonth === opt.m;
                const countInMonth = meetings.filter((mt) =>
                  mt.date.startsWith(`${opt.y}-${String(opt.m + 1).padStart(2, '0')}`)
                ).length;
                return (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => {
                      setCalYear(opt.y);
                      setCalMonth(opt.m);
                    }}
                    className={`px-2.5 py-1 rounded-lg font-semibold border transition-colors cursor-pointer ${
                      isSel
                        ? 'bg-forest text-paper border-forest'
                        : 'bg-ivory text-forest-ink border-forest/15 hover:border-forest/40'
                    }`}
                  >
                    {opt.label} {countInMonth > 0 && <span className="tabular-nums">({countInMonth})</span>}
                  </button>
                );
              })}
            </div>

            {/* 7-Column Mon–Sun Monthly Grid */}
            <div className="overflow-x-auto">
              <div className="min-w-[640px]">
                <div className="grid grid-cols-7 gap-1.5 mb-1.5 text-center text-[11px] font-bold uppercase tracking-wider text-forest-ink/60">
                  {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
                    <div key={d} className="py-1.5">
                      {d}
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-7 gap-1.5">
                  {calendarCells.map((dayNum, idx) => {
                    if (dayNum === null) {
                      return (
                        <div
                          key={`empty-${idx}`}
                          className="min-h-[92px] rounded-xl bg-ivory/40 border border-forest/5"
                        />
                      );
                    }
                    const isoDate = `${monthPrefix}-${String(dayNum).padStart(2, '0')}`;
                    const dayMeetings = meetings.filter((m) => m.date === isoDate);
                    const hasSitting = dayMeetings.length > 0;
                    return (
                      <div
                        key={isoDate}
                        className={`min-h-[92px] rounded-xl p-2 border flex flex-col justify-between transition-colors ${
                          hasSitting
                            ? 'bg-forest-tint/45 border-forest/35'
                            : 'bg-paper border-forest/10'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span
                            className={`text-xs font-bold tabular-nums ${
                              hasSitting
                                ? 'w-6 h-6 rounded-full bg-forest text-paper inline-flex items-center justify-center'
                                : 'text-forest-ink/70'
                            }`}
                          >
                            {dayNum}
                          </span>
                          {hasSitting && (
                            <span className="text-[10px] font-bold uppercase tracking-wider text-forest">
                              EAT
                            </span>
                          )}
                        </div>
                        <div className="space-y-1 mt-1.5">
                          {dayMeetings.map((m) => (
                            <button
                              key={m.id}
                              type="button"
                              onClick={() => setAttendanceMtgId(m.id)}
                              className={`w-full text-left px-2 py-1.5 rounded-lg text-[10.5px] leading-tight font-semibold transition-colors cursor-pointer ${
                                m.status === 'Completed'
                                  ? 'bg-emerald-100/90 text-emerald-950 hover:bg-emerald-200/80'
                                  : m.status === 'Postponed' || m.status === 'Cancelled'
                                  ? 'bg-amber-tint text-amber-ink hover:bg-amber/25'
                                  : 'bg-forest text-paper hover:bg-forest-mid'
                              }`}
                              title={`${m.title} · ${m.timeEAT} (${m.attendeesCheckedIn.length}/${m.quorumRequired} quorum)`}
                            >
                              <div className="truncate font-bold">{m.title}</div>
                              <div className="opacity-85 tabular-nums mt-0.5">
                                {m.timeEAT.split(' ')[0]} · {m.attendeesCheckedIn.length}/{m.quorumRequired} Q
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* All Circle Sittings Quick Strip */}
            <div className="pt-3 border-t border-forest/10 space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-forest-ink/65">
                All Logged Circle Sittings ({meetings.length})
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {meetings.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setAttendanceMtgId(m.id)}
                    className="text-left rounded-xl bg-ivory hover:bg-ivory-warm border border-forest/12 p-3 space-y-1 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-bold text-forest">{m.date}</span>
                      <StatusBadge tone={m.status === 'Completed' ? 'approved' : m.status === 'Scheduled' ? 'forest' : 'danger'}>
                        {m.status}
                      </StatusBadge>
                    </div>
                    <div className="text-xs font-bold text-forest-ink truncate">{m.title}</div>
                    <div className="text-[11px] text-forest-ink/65 tabular-nums">
                      {m.timeEAT} · Check-in {m.attendeesCheckedIn.length}/{m.quorumRequired} quorum
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        ) : (
          /* STAGE 5B: CONFIGURABLE EAT SITTING NOTICES COMPOSER & REGISTER */
          <motion.div
            key="notices-view"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-5"
          >
            <div className="mc-card rounded-2xl p-5 sm:p-6 space-y-5">
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-forest flex items-center gap-1.5">
                    <Megaphone className="w-3.5 h-3.5 text-amber-ink" />
                    Configurable EAT Sitting Notices &amp; Share Composer
                  </div>
                  <h2 className="font-serif text-xl sm:text-2xl font-semibold text-forest-ink">
                    Constitutional Notice Validation &amp; Zero-Cost Channel Dispatch
                  </h2>
                  <p className="text-xs text-forest-ink/75 max-w-3xl">
                    Validates notice lead time against {circle.name}’s active adopted constitution (<strong>{configuredNoticeDays} days</strong>). Uses browser copy &amp; mailto links on Spark free tier; automated SMS/WhatsApp API dispatch is wired in backend phase.
                  </p>
                </div>
                <IntegrityBadge classification="Demonstrated Concept" label="Mock Dispatch Log" />
              </div>

              <form onSubmit={handleDispatchNotice} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-forest-ink/70 mb-1">
                      Target Sitting
                    </label>
                    <select
                      value={selectedNoticeMeeting?.id ?? ''}
                      onChange={(e) => setNoticeMtgId(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-ivory border border-forest/20 text-xs"
                    >
                      {meetings.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.date} — {m.title}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-forest-ink/70 mb-1">
                      Notice Type
                    </label>
                    <select
                      value={noticeType}
                      onChange={(e) => setNoticeType(e.target.value as DispatchedSittingNotice['noticeType'])}
                      className="w-full px-3 py-2 rounded-xl bg-ivory border border-forest/20 text-xs"
                    >
                      <option>Statutory Sitting Notice</option>
                      <option>RSVP Reminder</option>
                      <option>Redacted Welfare Alert</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-forest-ink/70 mb-1">
                      Channel &amp; Language
                    </label>
                    <div className="grid grid-cols-2 gap-1.5">
                      <select
                        value={noticeChannel}
                        onChange={(e) => setNoticeChannel(e.target.value as DispatchedSittingNotice['channel'])}
                        className="px-2 py-2 rounded-xl bg-ivory border border-forest/20 text-xs"
                      >
                        <option>WhatsApp Share</option>
                        <option>SMS Copy</option>
                        <option>Email Draft</option>
                      </select>
                      <select
                        value={noticeLang}
                        onChange={(e) => setNoticeLang(e.target.value as LanguageCode)}
                        className="px-2 py-2 rounded-xl bg-ivory border border-forest/20 text-xs"
                      >
                        <option value="en">EN</option>
                        <option value="sw">SW</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-forest-ink/70 mb-1">
                      Lead Time (Days Before Sitting)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={60}
                      value={daysBefore}
                      onChange={(e) => setDaysBefore(Number(e.target.value) || 1)}
                      className="w-full px-3 py-2 rounded-xl bg-ivory border border-forest/20 text-xs tabular-nums"
                    />
                  </div>
                </div>

                {/* Live Constitutional Notice Window Check */}
                <div
                  className={`rounded-xl px-3.5 py-2.5 text-xs flex items-start gap-2 border ${
                    meetsWindow
                      ? 'bg-status-approved-bg border-emerald-700/20 text-status-approved-ink'
                      : 'bg-amber-tint/75 border-amber/40 text-forest-ink'
                  }`}
                >
                  {meetsWindow ? (
                    <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-amber-ink shrink-0 mt-0.5" />
                  )}
                  <span>
                    {meetsWindow ? (
                      <>
                        <strong>Meets Constitutional Notice Window:</strong> {daysBefore} days meets or exceeds{' '}
                        {circle.name}’s adopted <strong>{configuredNoticeDays}-day</strong> requirement.
                      </>
                    ) : (
                      <>
                        <strong>Short-Notice Flag ({daysBefore}d &lt; {configuredNoticeDays}d):</strong> Below {circle.name}’s adopted{' '}
                        <strong>{configuredNoticeDays}-day</strong> policy. Notice will be logged with a short-notice constitutional flag for audit review.
                      </>
                    )}
                  </span>
                </div>

                {/* Composed Preview */}
                <div className="space-y-1.5">
                  <div className="text-[11px] font-bold uppercase text-forest-ink/65">
                    Composed Message Preview ({noticeLang.toUpperCase()} · {noticeChannel})
                  </div>
                  <div className="rounded-xl bg-ivory border border-forest/15 p-3.5 text-xs text-forest-ink font-mono leading-relaxed">
                    {composedNoticePreview}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={handleCopyNotice}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-forest/20 bg-ivory text-forest-ink text-xs font-bold hover:border-forest cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      {copiedNotice ? 'Copied Notice ✓' : 'Copy Notice Copy'}
                    </button>
                    <a
                      href={`mailto:?subject=${encodeURIComponent(`${circle.name} — ${noticeType}`)}&body=${encodeURIComponent(composedNoticePreview)}`}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-forest/20 bg-ivory text-forest-ink text-xs font-bold hover:border-forest"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      Open Email Draft
                    </a>
                  </div>
                  <button
                    type="submit"
                    disabled={isWriteBlocked || dispatchingNotice || !selectedNoticeMeeting}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-forest text-paper text-xs font-bold hover:bg-forest-mid disabled:opacity-50 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5 text-amber" />
                    {dispatchingNotice ? 'Logging...' : 'Log Notice Dispatch (Demo)'}
                  </button>
                </div>
              </form>
            </div>

            {/* Dispatched Notices Audit Register */}
            <div className="mc-card rounded-2xl p-5 sm:p-6 space-y-3">
              <h3 className="font-serif text-xl font-semibold text-forest-ink">
                Logged Sitting Notice Register ({circleNotices.length})
              </h3>
              {circleNotices.length === 0 ? (
                <p className="text-xs text-forest-ink/65">No notices dispatched yet for {circle.name}.</p>
              ) : (
                <div className="divide-y divide-forest/10 border border-forest/12 rounded-xl overflow-hidden bg-paper">
                  {circleNotices.map((n) => (
                    <div key={n.id} className="p-4 space-y-1.5 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <StatusBadge tone="forest">{n.noticeType}</StatusBadge>
                          <StatusBadge tone="neutral">{n.channel} · {n.language.toUpperCase()}</StatusBadge>
                          <StatusBadge tone={n.meetsConstitutionalWindow ? 'approved' : 'warn'}>
                            {n.meetsConstitutionalWindow
                              ? `Compliant (${n.daysBeforeSitting}d / ${n.configuredNoticeDays}d)`
                              : `Short Notice (${n.daysBeforeSitting}d < ${n.configuredNoticeDays}d)`}
                          </StatusBadge>
                        </div>
                        <span className="font-mono text-[11px] text-forest-ink/60 tabular-nums">
                          {n.dispatchedAt.slice(0, 10)} · {n.dispatchedBy}
                        </span>
                      </div>
                      <div className="font-semibold text-forest-ink">{n.meetingTitle}</div>
                      <p className="text-forest-ink/75 font-mono text-[11px] bg-ivory p-2.5 rounded-lg border border-forest/10">
                        {n.previewText}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Schedule Meeting Wizard Modal */}
      <ModalDialog
        open={scheduleOpen}
        onClose={() => setScheduleOpen(false)}
        title="Schedule Formal Circle Sitting"
        subtitle={`Publishes formal EAT notice under ${circle.ruleVersion}.`}
      >
        <form onSubmit={handleSchedule} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase text-forest-ink/70 mb-1">Sitting Title *</label>
            <input
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="e.g. August Ordinary Sitting — Geotechnical Report"
              className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-forest/20 text-sm"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase text-forest-ink/70 mb-1">Sitting Type</label>
              <select
                value={newType}
                onChange={(e) => setNewType(e.target.value as GovMeeting['meetingType'])}
                className="w-full px-3 py-2.5 rounded-xl bg-ivory border border-forest/20 text-sm"
              >
                <option>Monthly Ordinary</option>
                <option>Special General Meeting</option>
                <option>Annual General Meeting</option>
                <option>Committee Review</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-forest-ink/70 mb-1">Date *</label>
              <input
                type="date"
                required
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-ivory border border-forest/20 text-sm tabular-nums"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase text-forest-ink/70 mb-1">Time Window (EAT)</label>
              <input
                value={newTime}
                onChange={(e) => setNewTime(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-ivory border border-forest/20 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-forest-ink/70 mb-1">Venue / Bridge</label>
              <input
                value={newLoc}
                onChange={(e) => setNewLoc(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-ivory border border-forest/20 text-sm"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setScheduleOpen(false)} className="px-4 py-2 rounded-xl border border-forest/20 text-sm font-semibold cursor-pointer">
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-forest text-paper text-sm font-semibold cursor-pointer">
              Publish Sitting Notice
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* Live Attendance & Quorum Roll-Call Modal */}
      <ModalDialog
        open={Boolean(attendanceMeeting)}
        onClose={() => setAttendanceMtgId(null)}
        title="Attendance Roll Call & Live Quorum"
        subtitle={attendanceMeeting?.title}
      >
        {attendanceMeeting && (
          <div className="space-y-4">
            <div className="rounded-xl bg-ivory p-4 border border-forest/15 space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-bold">Live Quorum Meter</span>
                <span
                  className={`font-bold tabular-nums ${
                    attendanceMeeting.attendeesCheckedIn.length >= attendanceMeeting.quorumRequired
                      ? 'text-status-approved-ink'
                      : 'text-amber-ink'
                  }`}
                >
                  {attendanceMeeting.attendeesCheckedIn.length} / {attendanceMeeting.quorumRequired} Required
                </span>
              </div>
              <AnimatedProgressBar
                percent={Math.round((attendanceMeeting.attendeesCheckedIn.length / Math.max(1, attendanceMeeting.totalEligible)) * 100)}
                thresholdPercent={Math.round((attendanceMeeting.quorumRequired / Math.max(1, attendanceMeeting.totalEligible)) * 100)}
                tone={attendanceMeeting.attendeesCheckedIn.length >= attendanceMeeting.quorumRequired ? 'approved' : 'amber'}
              />
              {!activePersona.permissions.canManageAttendance && (
                <p className="text-xs text-forest-ink/65">
                  Switch persona to Secretary (Grace M.) or Chair (David N.) in Demo Controls to check members in/out.
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-72 overflow-y-auto pr-1">
              {SAMPLE_ROSTER.map((name) => {
                const present = attendanceMeeting.attendeesCheckedIn.includes(name);
                return (
                  <button
                    key={name}
                    disabled={!activePersona.permissions.canManageAttendance || isWriteBlocked}
                    onClick={() => toggleAttendeeCheckIn(attendanceMeeting.id, name)}
                    className={`flex items-center justify-between px-3 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer disabled:cursor-default ${
                      present
                        ? 'bg-status-approved-bg border-emerald-700/25 text-status-approved-ink'
                        : 'bg-paper border-forest/12 text-forest-ink/70 hover:border-forest/35'
                    }`}
                  >
                    <span>{name}</span>
                    {present ? <CheckCircle2 className="w-4 h-4" /> : <span className="text-[10px]">Check In</span>}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </ModalDialog>

      {/* Non-Destructive Postpone / Cancel Modal */}
      <ModalDialog
        open={Boolean(statusMeeting)}
        onClose={() => setStatusMtgId(null)}
        title="Postpone or Cancel Sitting (Preserves History)"
        subtitle="Original meeting notice remains in the permanent governance record."
      >
        {statusMeeting && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase text-forest-ink/70 mb-1">
                Official Reason for Record *
              </label>
              <textarea
                rows={3}
                value={statusReason}
                onChange={(e) => setStatusReason(e.target.value)}
                placeholder="e.g. Shifted by 7 days to await licensed surveyor beacon report."
                className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-forest/20 text-sm"
              />
            </div>
            <div className="flex flex-wrap justify-end gap-2">
              <button
                onClick={() => {
                  updateMeetingStatus(statusMeeting.id, 'Postponed', statusReason || 'Rescheduled by officer notice.');
                  setStatusMtgId(null);
                }}
                className="px-4 py-2 rounded-xl bg-amber text-forest-ink text-sm font-bold cursor-pointer"
              >
                Mark Postponed
              </button>
              <button
                onClick={() => {
                  updateMeetingStatus(statusMeeting.id, 'Cancelled', statusReason || 'Cancelled by formal officer notice.');
                  setStatusMtgId(null);
                }}
                className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-status-danger-bg text-status-danger-ink text-sm font-bold cursor-pointer"
              >
                <XCircle className="w-4 h-4" /> Cancel Sitting
              </button>
            </div>
          </div>
        )}
      </ModalDialog>
    </PageMotionShell>
  );
}
