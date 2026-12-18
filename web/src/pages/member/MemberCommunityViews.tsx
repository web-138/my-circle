import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  Eye,
  EyeOff,
  Fingerprint,
  Lock,
  Mail,
  Phone,
  Plus,
  Send,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  UserCheck,
  WifiOff,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ONBOARDING_INTERESTS, scoreByInterests } from '../../data/onboardingInterests';
import { UnifiedInboxWorkspace } from '../../components/UnifiedInboxWorkspace';
import { PERSONAS } from '../../data/seedData';
import { PersonaId } from '../../types/mycircle';
import {
  PageMotionShell,
  SlidingTabBar,
  TactileCard,
} from '../../components/ui/MotionPrimitives';
import { ModalDialog, StatusBadge } from '../../components/ui/Primitives';

export function MemberOpportunitiesView() {
  const {
    state,
    progressiveOnboarding,
    toggleSaveOpportunity,
    applyOpportunity,
    withdrawOpportunity,
    isWriteBlocked,
  } = useApp();
  const [tab, setTab] = useState<'explore' | 'saved' | 'applications'>('explore');
  const [applyTargetId, setApplyTargetId] = useState<string | null>(null);
  const [note, setNote] = useState('');

  const items = state.opportunities
    .filter((o) => {
      if (tab === 'saved') return o.saved;
      if (tab === 'applications') return Boolean(o.applicationStatus);
      return true;
    })
    .sort((a, b) => {
      const scoreA = scoreByInterests(
        `${a.title} ${a.category}`,
        progressiveOnboarding.interests,
      );
      const scoreB = scoreByInterests(
        `${b.title} ${b.category}`,
        progressiveOnboarding.interests,
      );
      return scoreB - scoreA;
    });

  const targetOpp = state.opportunities.find((o) => o.id === applyTargetId);

  return (
    <PageMotionShell motionKey="member-opportunities" combo="slideLeft" className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-forest-ink">Opportunities Hub</h1>
        <p className="text-sm text-forest-ink/70 mt-1">
          Vetted tenders, co-investments, grants, and advisory roles shared across trusted Kenyan circles.
        </p>
      </div>

      <SlidingTabBar
        layoutGroup="opp-tabs"
        active={tab}
        onChange={setTab}
        tabs={[
          { id: 'explore', label: 'Explore', count: state.opportunities.length },
          { id: 'saved', label: 'Saved', count: state.opportunities.filter((o) => o.saved).length },
          { id: 'applications', label: 'My Applications', count: state.opportunities.filter((o) => o.applicationStatus).length },
        ]}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {items.map((opp) => {
          const interestMatch =
            scoreByInterests(
              `${opp.title} ${opp.category}`,
              progressiveOnboarding.interests,
            ) > 0;
          return (
          <TactileCard key={opp.id} className="p-5 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              {interestMatch && (
                <div>
                  <StatusBadge tone="amber">Matches your interests</StatusBadge>
                </div>
              )}
              <div className="flex items-start justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                  <StatusBadge tone="info">{opp.category}</StatusBadge>
                  {opp.applicationStatus && (
                    <StatusBadge tone={opp.applicationStatus === 'Withdrawn' ? 'neutral' : 'approved'}>
                      {opp.applicationStatus}
                    </StatusBadge>
                  )}
                </div>
                <button
                  onClick={() => toggleSaveOpportunity(opp.id)}
                  aria-label={opp.saved ? 'Remove bookmark' : 'Save opportunity'}
                  className={`p-1.5 rounded-lg border cursor-pointer ${
                    opp.saved
                      ? 'bg-amber-tint border-amber text-amber-ink'
                      : 'border-forest/15 text-forest-ink/55 hover:text-forest-ink'
                  }`}
                >
                  <Bookmark className="w-4 h-4" />
                </button>
              </div>
              <div>
                <h2 className="font-serif text-xl font-semibold text-forest-ink">{opp.title}</h2>
                <p className="text-xs text-forest-ink/65 mt-0.5">
                  {opp.organization} · {opp.location} · Deadline: <strong className="tabular-nums">{opp.deadline}</strong>
                </p>
              </div>
              <p className="text-xs sm:text-sm text-forest-ink/80 leading-relaxed">{opp.description}</p>
              <div className="flex flex-wrap gap-1.5">
                {opp.requirements.map((r) => (
                  <span key={r} className="text-[11px] px-2 py-0.5 rounded bg-ivory border border-forest/10 text-forest-ink/75">
                    {r}
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-forest/10 flex items-center justify-between gap-2">
              <span className="text-sm font-bold tabular-nums text-forest">{opp.valueLabel}</span>
              {opp.applicationStatus && opp.applicationStatus !== 'Withdrawn' ? (
                <button
                  disabled={isWriteBlocked}
                  onClick={() => withdrawOpportunity(opp.id)}
                  className="px-3 py-1.5 rounded-lg border border-forest/20 text-xs font-semibold hover:bg-ivory-warm disabled:opacity-50 cursor-pointer"
                >
                  Withdraw
                </button>
              ) : (
                <button
                  disabled={isWriteBlocked}
                  onClick={() => {
                    setApplyTargetId(opp.id);
                    setNote('');
                  }}
                  className="px-4 py-1.5 rounded-lg bg-forest text-paper text-xs font-semibold hover:bg-forest-mid disabled:opacity-50 cursor-pointer"
                >
                  Apply with Standing
                </button>
              )}
            </div>
          </TactileCard>
          );
        })}
      </div>

      <ModalDialog
        open={Boolean(targetOpp)}
        onClose={() => setApplyTargetId(null)}
        title={targetOpp ? `Apply — ${targetOpp.title}` : 'Apply'}
        subtitle="Your active circle standing summary is attached automatically."
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!targetOpp) return;
            applyOpportunity(targetOpp.id, note);
            setApplyTargetId(null);
          }}
          className="space-y-4"
        >
          <div>
            <label className="block text-xs font-bold uppercase text-forest-ink/70 mb-1.5">
              Supporting Statement & Relevant Credentials *
            </label>
            <textarea
              required
              rows={4}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Summarize your track record, registration number, or proposal..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-forest/20 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setApplyTargetId(null)} className="px-4 py-2 rounded-xl border border-forest/20 text-sm font-semibold cursor-pointer">
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-forest text-paper text-sm font-semibold cursor-pointer">
              Submit Application
            </button>
          </div>
        </form>
      </ModalDialog>
    </PageMotionShell>
  );
}

export function MemberSkillsView() {
  const { state, updateState, pushToast, isWriteBlocked } = useApp();
  const [tab, setTab] = useState<'my-skills' | 'directory' | 'mentorship' | 'exchanges'>('my-skills');
  const [newSkill, setNewSkill] = useState('');
  const [newCategory, setNewCategory] = useState('Built Environment');

  const addSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSkill.trim() || isWriteBlocked) return;
    updateState((prev) => ({
      ...prev,
      skills: [
        ...prev.skills,
        {
          id: `sk-${Date.now()}`,
          name: newSkill.trim(),
          category: newCategory,
          level: 'Practitioner',
          offeringExchange: true,
        },
      ],
    }));
    setNewSkill('');
    pushToast('Skill Added', 'Visible in member directory according to your Privacy toggles.', 'success');
  };

  const handleMentorship = (id: string, status: 'Accepted' | 'Declined') => {
    if (isWriteBlocked) return;
    updateState((prev) => ({
      ...prev,
      mentorshipRequests: prev.mentorshipRequests.map((m) => (m.id === id ? { ...m, status } : m)),
    }));
    pushToast(`Mentorship Request ${status}`, 'Counterpart notified in-app.', status === 'Accepted' ? 'success' : 'info');
  };

  return (
    <PageMotionShell motionKey="member-skills" combo="rise" className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-forest-ink">Skills & Mentorship</h1>
        <p className="text-sm text-forest-ink/70 mt-1">
          Exchange expertise, offer peer mentorship, and discover vetted professionals across your circles.
        </p>
      </div>

      <SlidingTabBar
        layoutGroup="skills-tabs"
        active={tab}
        onChange={setTab}
        tabs={[
          { id: 'my-skills', label: 'My Skills', count: state.skills.length },
          { id: 'directory', label: 'Directory' },
          { id: 'mentorship', label: 'Mentorship Requests', count: state.mentorshipRequests.filter((m) => m.status === 'Pending').length },
          { id: 'exchanges', label: 'Skill Exchanges', count: state.skillExchanges.length },
        ]}
      />

      {tab === 'my-skills' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-3">
            {state.skills.map((sk) => (
              <div key={sk.id} className="mc-card rounded-2xl p-4 flex items-center justify-between gap-3">
                <div>
                  <span className="text-[11px] font-bold uppercase text-amber-ink">{sk.category}</span>
                  <h3 className="font-semibold text-forest-ink">{sk.name}</h3>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge tone="approved">{sk.level}</StatusBadge>
                  <button
                    onClick={() =>
                      updateState((prev) => ({
                        ...prev,
                        skills: prev.skills.map((s) => (s.id === sk.id ? { ...s, offeringExchange: !s.offeringExchange } : s)),
                      }))
                    }
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                      sk.offeringExchange ? 'bg-forest text-paper' : 'bg-ivory-warm text-forest-ink/70'
                    }`}
                  >
                    {sk.offeringExchange ? 'Exchange Open' : 'Private'}
                  </button>
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={addSkill} className="lg:col-span-5 mc-card rounded-2xl p-5 space-y-3 h-fit">
            <h3 className="font-serif text-xl font-semibold text-forest-ink">Add Skill to Profile</h3>
            <input
              required
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
              placeholder="e.g. Solar Sizing & Procurement"
              className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-forest/20 text-sm"
            />
            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-forest/20 text-sm"
            >
              <option>Built Environment</option>
              <option>Finance & Governance</option>
              <option>Legal & Land Law</option>
              <option>Agribusiness & Supply Chain</option>
            </select>
            <button
              type="submit"
              disabled={isWriteBlocked}
              className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-forest text-paper text-sm font-semibold disabled:opacity-50 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Add Skill
            </button>
          </form>
        </div>
      )}

      {tab === 'directory' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { name: 'David Njoroge', circle: 'Kilimani Builders', specialty: 'Real Estate SPV Structuring & Land Law', mentor: true },
            { name: 'Grace Mwangi', circle: 'Umoja Welfare Group', specialty: 'Corporate Secretarial & Benevolence Ops', mentor: true },
            { name: 'Brian Kamau', circle: 'Kilimani Builders', specialty: 'Civil Contracting & Borehole Engineering', mentor: false },
          ].map((p) => (
            <TactileCard key={p.name} className="p-5 space-y-3">
              <div className="flex items-center justify-between">
                <StatusBadge tone="neutral">{p.circle}</StatusBadge>
                {p.mentor && <StatusBadge tone="approved">Mentor</StatusBadge>}
              </div>
              <h3 className="font-serif text-xl font-semibold text-forest-ink">{p.name}</h3>
              <p className="text-xs text-forest-ink/75">{p.specialty}</p>
              <button
                onClick={() => pushToast('Mentorship Intro Sent', `Request delivered to ${p.name}.`, 'success')}
                className="w-full py-2 rounded-xl bg-forest-tint text-forest text-xs font-bold hover:bg-forest hover:text-paper transition-colors cursor-pointer"
              >
                Request 30-Min Mentorship
              </button>
            </TactileCard>
          ))}
        </div>
      )}

      {tab === 'mentorship' && (
        <div className="space-y-3">
          {state.mentorshipRequests.map((m) => (
            <div key={m.id} className="mc-card rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge tone={m.direction === 'Incoming' ? 'amber' : 'info'}>{m.direction}</StatusBadge>
                  <StatusBadge tone={m.status === 'Accepted' ? 'approved' : m.status === 'Declined' ? 'neutral' : 'warn'}>
                    {m.status}
                  </StatusBadge>
                  <span className="text-xs text-forest-ink/55">{m.date}</span>
                </div>
                <h3 className="font-serif text-lg font-semibold text-forest-ink">{m.topic}</h3>
                <p className="text-xs font-semibold text-forest">{m.counterpartName} · {m.counterpartRole}</p>
                <p className="text-xs text-forest-ink/75">{m.message}</p>
              </div>
              {m.direction === 'Incoming' && m.status === 'Pending' && (
                <div className="flex gap-2 shrink-0">
                  <button
                    onClick={() => handleMentorship(m.id, 'Declined')}
                    className="px-3 py-1.5 rounded-lg border border-forest/20 text-xs font-semibold cursor-pointer"
                  >
                    Decline
                  </button>
                  <button
                    onClick={() => handleMentorship(m.id, 'Accepted')}
                    className="px-3.5 py-1.5 rounded-lg bg-forest text-paper text-xs font-semibold cursor-pointer"
                  >
                    Accept
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {tab === 'exchanges' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {state.skillExchanges.map((ex) => (
            <div key={ex.id} className="mc-card rounded-2xl p-5 flex flex-col justify-between space-y-4">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-amber-ink">{ex.circleName}</span>
                  <Sparkles className="w-4 h-4 text-amber" />
                </div>
                <h3 className="font-serif text-lg font-semibold text-forest-ink">{ex.memberName}</h3>
                <div className="text-xs space-y-1.5">
                  <p><strong className="text-forest">Offering:</strong> {ex.offering}</p>
                  <p><strong className="text-amber-ink">Seeking:</strong> {ex.seeking}</p>
                </div>
              </div>
              <button
                onClick={() => {
                  updateState((prev) => ({
                    ...prev,
                    skillExchanges: prev.skillExchanges.map((x) => (x.id === ex.id ? { ...x, requested: true } : x)),
                  }));
                  pushToast('Exchange Proposed', `Your offer was sent to ${ex.memberName}.`, 'success');
                }}
                disabled={ex.requested}
                className="w-full py-2 rounded-xl bg-forest text-paper text-xs font-semibold disabled:bg-status-approved-bg disabled:text-status-approved-ink cursor-pointer"
              >
                {ex.requested ? 'Exchange Requested ✓' : 'Propose Skill Exchange'}
              </button>
            </div>
          ))}
        </div>
      )}
    </PageMotionShell>
  );
}

export function MemberInboxView() {
  const { state, replyInboxThread, markThreadRead, isWriteBlocked } = useApp();
  const [selectedId, setSelectedId] = useState<string>(state.inbox[0]?.id ?? '');
  const [mobileShowDetail, setMobileShowDetail] = useState(false);
  const [revealedConfidential, setRevealedConfidential] = useState<Record<string, boolean>>({});
  const [replyText, setReplyText] = useState('');

  const activeThread = state.inbox.find((t) => t.id === selectedId) ?? state.inbox[0];

  const selectThread = (id: string) => {
    setSelectedId(id);
    setMobileShowDetail(true);
    markThreadRead(id);
  };

  const handleReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim() || !activeThread) return;
    replyInboxThread(activeThread.id, replyText.trim());
    setReplyText('');
  };

  return (
    <PageMotionShell motionKey="member-inbox" combo="rise" className="space-y-5">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-forest-ink">Unified Inbox &amp; Confidential Threads</h1>
        <p className="text-sm text-forest-ink/70 mt-1">
          Centralized messaging across personal 1:1 chats, circle groups, business enquiries, opportunities, and privacy-redacted welfare threads.
        </p>
      </div>

      <UnifiedInboxWorkspace />

      <div className="hidden">
        <div className="mc-card rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[520px]">
        {/* Thread List */}
        <div className={`lg:col-span-5 border-r border-forest/10 divide-y divide-forest/10 ${mobileShowDetail ? 'hidden lg:block' : 'block'}`}>
          {state.inbox.map((thread) => {
            const active = thread.id === activeThread?.id;
            return (
              <button
                key={thread.id}
                onClick={() => selectThread(thread.id)}
                className={`w-full text-left p-4 transition-colors cursor-pointer ${
                  active ? 'bg-forest-tint/70' : 'hover:bg-ivory/70'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <StatusBadge tone={thread.confidential ? 'amber' : 'neutral'}>
                    {thread.confidential && <Lock className="w-3 h-3" />}
                    {thread.category}
                  </StatusBadge>
                  <span className="text-[11px] text-forest-ink/55">{thread.timestamp}</span>
                </div>
                <p className={`text-sm font-semibold text-forest-ink line-clamp-1 ${thread.unread ? 'font-bold' : ''}`}>
                  {thread.unread && <span className="inline-block w-2 h-2 rounded-full bg-amber mr-1.5" />}
                  {thread.subject}
                </p>
                <p className="text-xs text-forest-ink/65 mt-0.5">{thread.senderName} · {thread.circleName}</p>
                <p className="text-xs text-forest-ink/70 mt-1.5 line-clamp-2 italic">
                  {thread.safePreview}
                </p>
              </button>
            );
          })}
        </div>

        {/* Thread Detail */}
        <div className={`lg:col-span-7 flex flex-col bg-paper ${mobileShowDetail ? 'flex' : 'hidden lg:flex'}`}>
          {activeThread ? (
            <>
              <div className="px-5 py-4 border-b border-forest/10 bg-ivory/60 flex items-start justify-between gap-3">
                <div>
                  <button
                    onClick={() => setMobileShowDetail(false)}
                    className="lg:hidden inline-flex items-center gap-1 text-xs font-bold text-forest mb-2 cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" /> Back to Inbox
                  </button>
                  <h2 className="font-serif text-xl font-semibold text-forest-ink">{activeThread.subject}</h2>
                  <p className="text-xs text-forest-ink/65">
                    {activeThread.senderName} ({activeThread.senderRole})
                  </p>
                </div>
                {activeThread.confidential && <StatusBadge tone="amber"><Lock className="w-3 h-3" /> Private Shield</StatusBadge>}
              </div>

              <div className="flex-1 p-5 space-y-4 overflow-y-auto">
                {activeThread.confidential && !revealedConfidential[activeThread.id] ? (
                  <div className="rounded-2xl bg-amber-tint/70 border border-amber/40 p-6 text-center space-y-3 my-8">
                    <ShieldAlert className="w-9 h-9 text-amber-ink mx-auto" />
                    <h3 className="font-serif text-xl font-semibold text-forest-ink">Confidential Welfare Thread</h3>
                    <p className="text-xs sm:text-sm text-forest-ink/80 max-w-md mx-auto">
                      Preview redacted to protect household privacy on shared screens. Click below to reveal messages.
                    </p>
                    <button
                      onClick={() => setRevealedConfidential((prev) => ({ ...prev, [activeThread.id]: true }))}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-forest text-paper text-xs font-semibold cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" /> Reveal Confidential Thread
                    </button>
                  </div>
                ) : (
                  <AnimatePresence initial={false}>
                    {activeThread.messages.map((m) => (
                      <motion.div
                        key={m.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`rounded-2xl p-4 max-w-[90%] ${
                          m.isSelf
                            ? 'ml-auto bg-forest text-paper'
                            : 'bg-ivory border border-forest/12 text-forest-ink'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-4 text-[11px] opacity-75 mb-1">
                          <span className="font-bold">{m.author}</span>
                          <span>{m.time}</span>
                        </div>
                        <p className="text-sm leading-relaxed">{m.body}</p>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                )}
              </div>

              <form onSubmit={handleReply} className="p-4 border-t border-forest/10 bg-ivory/40 flex gap-2">
                <input
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  disabled={isWriteBlocked}
                  placeholder="Write a reply in this thread..."
                  className="flex-1 px-3.5 py-2.5 rounded-xl bg-paper border border-forest/20 text-sm focus:outline-none focus:border-forest"
                />
                <button
                  type="submit"
                  disabled={isWriteBlocked || !replyText.trim()}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-forest text-paper text-sm font-semibold disabled:opacity-50 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span className="hidden sm:inline">Reply</span>
                </button>
              </form>
            </>
          ) : null}
        </div>
      </div>
      </div>
    </PageMotionShell>
  );
}

export function MemberProfilePrivacyView() {
  const {
    state,
    activePersona,
    progressiveOnboarding,
    saveProgressiveOnboarding,
    pushToast,
    updateState,
    setLanguage,
    toggleReducedMotion,
    setSystemState,
    togglePasskeyDemoEnrollment,
    submitFictionalKyc,
    reviewFictionalKyc,
    isWriteBlocked,
  } = useApp();

  const p = state.privacy;
  const myKyc = state.kycRecords[activePersona.id];
  const canVetKyc =
    activePersona.permissions.canReviewProposals ||
    activePersona.permissions.canManageElections ||
    activePersona.permissions.canEditGovRules;

  const [syntheticIdRef, setSyntheticIdRef] = useState(
    myKyc?.syntheticIdRef ?? `SYN-KE-••••${Math.floor(1000 + Math.random() * 9000)}`
  );
  const [fictionalCounty, setFictionalCounty] = useState(
    myKyc?.fictionalCounty ?? 'Nairobi City County (Demo)'
  );
  const [fictionalWard, setFictionalWard] = useState(
    myKyc?.fictionalWard ?? 'Kilimani Ward (Demo)'
  );
  const [standingDeclaration, setStandingDeclaration] = useState(
    myKyc?.standingDeclaration ?? 'Fictional member standing declaration for MyCircle UI validation.'
  );
  const [confirmedSyntheticOnly, setConfirmedSyntheticOnly] = useState(true);
  const [vettingNotes, setVettingNotes] = useState<Record<string, string>>({});

  const togglePrivacy = (key: keyof Omit<typeof p, 'passportCategories'>) => {
    updateState((prev) => ({
      ...prev,
      privacy: {
        ...prev.privacy,
        [key]: !prev.privacy[key],
      },
    }));
  };

  const handleKycSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitFictionalKyc({
      syntheticIdRef,
      fictionalCounty,
      fictionalWard,
      standingDeclaration,
      confirmedSyntheticOnly,
    });
  };

  const kycTone = (status: string): 'approved' | 'warn' | 'danger' | 'neutral' => {
    if (status === 'Mock Review Approved') return 'approved';
    if (status === 'Mock Review Pending') return 'warn';
    if (status === 'Resubmission Requested') return 'danger';
    return 'neutral';
  };

  return (
    <PageMotionShell motionKey="profile-privacy" combo="scaleSoft" className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-forest-ink">Profile, Privacy &amp; Identity Review</h1>
        <p className="text-sm text-forest-ink/70 mt-1">
          Manage directory visibility, simulated Passkey UX preview, and fictional Kenyan KYC vetting workflows.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-5">
          {/* Progressive Onboarding: Interests & Profile Completion */}
          <div className="mc-card rounded-2xl p-5 space-y-3" data-testid="profile-interests-card">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="font-serif text-xl font-semibold text-forest-ink">
                  My Interests &amp; Onboarding
                </h2>
                <p className="text-xs text-forest-ink/70 mt-0.5">
                  Personalizes your Opportunities Hub and Discover feed. Saved across sessions.
                </p>
              </div>
              <StatusBadge tone={progressiveOnboarding.completed ? 'approved' : 'amber'}>
                {progressiveOnboarding.completed ? 'Completed' : 'In Progress'}
              </StatusBadge>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
              {ONBOARDING_INTERESTS.map((opt) => {
                const selected = progressiveOnboarding.interests.includes(opt.id);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      const next = selected
                        ? progressiveOnboarding.interests.filter((i) => i !== opt.id)
                        : [...progressiveOnboarding.interests, opt.id];
                      saveProgressiveOnboarding({
                        interests: next,
                        step: 'completed',
                        completed: true,
                      });
                    }}
                    className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border text-left text-xs font-semibold transition-colors cursor-pointer ${
                      selected
                        ? 'bg-forest text-paper border-forest'
                        : 'bg-ivory border-forest/15 text-forest-ink hover:border-forest/40'
                    }`}
                  >
                    <span>{state.language === 'sw' ? opt.swLabel : opt.label}</span>
                    {selected && <CheckCircle2 className="w-3.5 h-3.5 text-amber shrink-0" />}
                  </button>
                );
              })}
            </div>

            <div className="pt-2 flex items-center justify-between border-t border-forest/10 text-xs">
              <span className="text-forest-ink/65">
                {progressiveOnboarding.interests.length} interest(s) selected
              </span>
              <button
                type="button"
                onClick={async () => {
                  await saveProgressiveOnboarding({
                    step: 'completed',
                    completed: true,
                    bannerDismissed: true,
                  });
                  pushToast('Interests Saved', 'Your personalized feed preferences are updated.', 'success');
                }}
                className="px-3 py-1.5 rounded-lg bg-forest text-paper font-bold hover:bg-forest-deep cursor-pointer"
              >
                Save Preferences
              </button>
            </div>
          </div>

          {/* Privacy Toggles */}
          <div className="mc-card rounded-2xl p-5 space-y-3">
            <h2 className="font-serif text-xl font-semibold text-forest-ink">Directory Visibility Controls</h2>
            {(
              [
                { key: 'showPhoneInDirectory', label: 'Show Kenyan Phone Number (+254)', desc: 'Visible only to members sharing an active circle.' },
                { key: 'showEmailInDirectory', label: 'Show Email Address', desc: 'Allows officers and peers to send formal notices.' },
                { key: 'showSkillsPublicly', label: 'Display Professional Skills', desc: 'Helps circles discover your Quantity Surveying & Treasury skills.' },
                { key: 'showAttendanceStanding', label: 'Display Attendance Standing Badge', desc: 'Shows verified sitting participation rate in directory.' },
                { key: 'allowMentorshipRequests', label: 'Accept Incoming Mentorship Requests', desc: 'Let junior members request 30-min sessions.' },
              ] as const
            ).map((row) => (
              <label
                key={row.key}
                className="flex items-start justify-between gap-3 p-3.5 rounded-xl bg-ivory border border-forest/10 cursor-pointer"
              >
                <div>
                  <span className="text-sm font-semibold text-forest-ink block">{row.label}</span>
                  <span className="text-xs text-forest-ink/65">{row.desc}</span>
                </div>
                <input
                  type="checkbox"
                  checked={p[row.key]}
                  onChange={() => togglePrivacy(row.key)}
                  className="mt-1 w-4 h-4 accent-forest cursor-pointer"
                />
              </label>
            ))}
          </div>

          {/* Simulated Auth Session & Passkey Preview */}
          <div className="mc-card rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="font-serif text-xl font-semibold text-forest-ink">
                  Simulated Sign-In &amp; Passkey UX Preview
                </h2>
                <p className="text-xs text-forest-ink/70 mt-0.5">
                  Active session: <strong>{state.simulatedAuth.method}</strong> · {state.simulatedAuth.scope}
                </p>
              </div>
              <StatusBadge tone="warn">Simulated Auth Only</StatusBadge>
            </div>
            <div className="rounded-xl bg-ivory border border-forest/12 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="text-sm font-semibold text-forest-ink flex items-center gap-1.5">
                  <Fingerprint className="w-4 h-4 text-forest" />
                  WebAuthn Passkey Enrollment Preview
                </div>
                <p className="text-xs text-forest-ink/70">
                  Models passwordless enrollment UX for Firebase Spark + Vercel. Real WebAuthn challenge verification is reserved for backend integration.
                </p>
              </div>
              <button
                type="button"
                onClick={() => togglePasskeyDemoEnrollment(!state.simulatedAuth.passkeyDemoEnrolled)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                  state.simulatedAuth.passkeyDemoEnrolled
                    ? 'bg-emerald-50 border border-emerald-200 text-emerald-900'
                    : 'bg-forest text-paper hover:bg-forest-mid'
                }`}
              >
                {state.simulatedAuth.passkeyDemoEnrolled ? 'Passkey Preview Active' : 'Enable Passkey Preview'}
              </button>
            </div>
          </div>

          {/* Fictional Kenyan KYC Verification Desk (Safeguard 2: Zero Real PII / Biometrics) */}
          <div className="mc-card rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="font-serif text-xl font-semibold text-forest-ink">
                  Fictional Kenyan Identity Review (Mock KYC)
                </h2>
                <p className="text-xs text-forest-ink/70 mt-0.5">
                  Explicitly separates <strong>Mock Identity Review</strong> from <strong>Actual Verified Identity</strong>.
                </p>
              </div>
              <StatusBadge tone={kycTone(myKyc?.status ?? 'Not Submitted')}>
                {myKyc?.status ?? 'Not Submitted'}
              </StatusBadge>
            </div>

            <div className="rounded-xl bg-amber-tint/75 border border-amber/35 px-4 py-3 text-xs text-forest-ink flex items-start gap-2.5">
              <ShieldAlert className="w-4 h-4 text-amber-ink shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                <strong>Strict PII &amp; Biometric Prohibition:</strong> Never enter a real Kenyan National ID number, upload actual ID photos, or capture selfies/biometrics in this mock phase. Only synthetic references prefixed with <code className="font-mono font-bold">SYN-KE-</code> are accepted.
              </p>
            </div>

            <form onSubmit={handleKycSubmit} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-forest-ink/75 mb-1">
                    Fictional Synthetic ID Ref *
                  </label>
                  <input
                    required
                    value={syntheticIdRef}
                    onChange={(e) => setSyntheticIdRef(e.target.value)}
                    placeholder="SYN-KE-••••5821"
                    className="w-full px-3 py-2 rounded-xl bg-ivory border border-forest/20 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-forest-ink/75 mb-1">
                    Fictional Kenyan County *
                  </label>
                  <select
                    value={fictionalCounty}
                    onChange={(e) => setFictionalCounty(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-ivory border border-forest/20 text-sm"
                  >
                    <option>Nairobi City County (Demo)</option>
                    <option>Kiambu County (Demo)</option>
                    <option>Nakuru County (Demo)</option>
                    <option>Mombasa County (Demo)</option>
                    <option>Kisumu County (Demo)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-forest-ink/75 mb-1">Fictional Ward *</label>
                  <input
                    required
                    value={fictionalWard}
                    onChange={(e) => setFictionalWard(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-ivory border border-forest/20 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-forest-ink/75 mb-1">Standing Declaration</label>
                  <input
                    value={standingDeclaration}
                    onChange={(e) => setStandingDeclaration(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-ivory border border-forest/20 text-sm"
                  />
                </div>
              </div>

              <label className="flex items-start gap-2.5 text-xs text-forest-ink cursor-pointer">
                <input
                  type="checkbox"
                  checked={confirmedSyntheticOnly}
                  onChange={(e) => setConfirmedSyntheticOnly(e.target.checked)}
                  className="mt-0.5 accent-forest cursor-pointer"
                />
                <span>
                  I confirm this submission uses <strong>fictional demonstration data only</strong> (zero real ID documents, selfies, or biometrics) and does not represent actual verified Kenyan identity.
                </span>
              </label>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <span className="text-[11px] text-forest-ink/60">
                  Actual Verified Identity Status: <strong>Not Yet Wired (Backend Milestone)</strong>
                </span>
                <button
                  type="submit"
                  disabled={isWriteBlocked}
                  className="px-4 py-2 rounded-xl bg-forest text-paper text-xs font-semibold hover:bg-forest-mid disabled:opacity-50 cursor-pointer whitespace-nowrap"
                >
                  Submit for Mock Identity Review
                </button>
              </div>
            </form>

            {/* Officer Dual-Control Mock Vetting Queue */}
            <div className="pt-4 border-t border-forest/10 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xs font-bold text-forest flex items-center gap-1.5">
                  <UserCheck className="w-3.5 h-3.5" />
                  Officer Mock KYC Review Queue (Dual-Control — Self-Vetting Blocked)
                </h3>
                {!canVetKyc && (
                  <span className="text-[11px] text-amber-ink font-semibold">
                    Switch to Secretary, Chair, or Election Admin to vet others
                  </span>
                )}
              </div>

              <div className="space-y-2">
                {(Object.keys(PERSONAS) as PersonaId[]).map((pid) => {
                  const rec = state.kycRecords[pid];
                  if (!rec) return null;
                  const isSelf = pid === activePersona.id;
                  return (
                    <div
                      key={pid}
                      className="p-3 rounded-xl bg-ivory border border-forest/12 flex flex-col gap-2 text-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="font-bold text-forest-ink">{PERSONAS[pid].name}</span>
                          <span className="text-forest-ink/60 ml-2 font-mono">{rec.syntheticIdRef}</span>
                          <span className="text-forest-ink/55 ml-2">· {rec.fictionalCounty}</span>
                        </div>
                        <StatusBadge tone={kycTone(rec.status)}>{rec.status}</StatusBadge>
                      </div>
                      {rec.officerNote && (
                        <p className="text-[11px] text-forest-ink/70">
                          Review note ({rec.reviewedBy ?? 'Officer'}): {rec.officerNote}
                        </p>
                      )}
                      {canVetKyc && !isSelf && rec.status !== 'Not Submitted' && (
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <input
                            value={vettingNotes[pid] ?? ''}
                            onChange={(e) => setVettingNotes((prev) => ({ ...prev, [pid]: e.target.value }))}
                            placeholder="Optional officer mock review note..."
                            className="flex-1 min-w-[180px] px-2.5 py-1.5 rounded-lg bg-paper border border-forest/15 text-xs"
                          />
                          <button
                            type="button"
                            disabled={isWriteBlocked}
                            onClick={() =>
                              reviewFictionalKyc({
                                targetPersonaId: pid,
                                decision: 'Mock Review Approved',
                                officerNote: vettingNotes[pid] ?? '',
                              })
                            }
                            className="px-3 py-1.5 rounded-lg bg-forest text-paper font-semibold text-[11px] hover:bg-forest-mid disabled:opacity-50 cursor-pointer whitespace-nowrap"
                          >
                            Approve Mock Review
                          </button>
                          <button
                            type="button"
                            disabled={isWriteBlocked}
                            onClick={() =>
                              reviewFictionalKyc({
                                targetPersonaId: pid,
                                decision: 'Resubmission Requested',
                                officerNote: vettingNotes[pid] ?? '',
                              })
                            }
                            className="px-3 py-1.5 rounded-lg border border-amber/50 bg-amber-tint text-amber-ink font-semibold text-[11px] disabled:opacity-50 cursor-pointer whitespace-nowrap"
                          >
                            Request Resubmission
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Language, Motion & Offline Preferences */}
          <div className="mc-card rounded-2xl p-5 space-y-4">
            <h2 className="font-serif text-xl font-semibold text-forest-ink">Workspace Preferences</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                onClick={() => setLanguage(state.language === 'en' ? 'sw' : 'en')}
                className="p-3.5 rounded-xl bg-ivory border border-forest/15 text-left hover:border-forest cursor-pointer"
              >
                <span className="text-[11px] font-bold uppercase text-amber-ink block">Language</span>
                <span className="text-sm font-bold text-forest-ink">{state.language === 'en' ? 'English (EN)' : 'Kiswahili (SW)'}</span>
              </button>

              <button
                onClick={toggleReducedMotion}
                className="p-3.5 rounded-xl bg-ivory border border-forest/15 text-left hover:border-forest cursor-pointer"
              >
                <span className="text-[11px] font-bold uppercase text-amber-ink block">Animations</span>
                <span className="text-sm font-bold text-forest-ink">{state.reducedMotion ? 'Reduced Motion' : 'Full Motion'}</span>
              </button>

              <button
                onClick={() => setSystemState(state.systemState === 'offline' ? 'active' : 'offline')}
                className="p-3.5 rounded-xl bg-ivory border border-forest/15 text-left hover:border-forest cursor-pointer"
              >
                <span className="text-[11px] font-bold uppercase text-amber-ink flex items-center gap-1">
                  <WifiOff className="w-3 h-3" /> Offline Demo
                </span>
                <span className="text-sm font-bold text-forest-ink">{state.systemState === 'offline' ? 'Simulated Offline' : 'Online'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Live Directory Card Preview */}
        <div className="lg:col-span-5">
          <div className="mc-card rounded-3xl p-6 space-y-4 sticky top-28 border-forest/20">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-ink">Live Directory Preview</span>
              <StatusBadge tone="approved">What Peers See</StatusBadge>
            </div>
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-forest text-amber font-bold flex items-center justify-center">
                {activePersona.initials}
              </div>
              <div>
                <h3 className="font-serif text-xl font-semibold text-forest-ink">{activePersona.name}</h3>
                <p className="text-xs text-forest-ink/65">{activePersona.location}</p>
              </div>
            </div>
            <p className="text-xs text-forest-ink/80 leading-relaxed">{activePersona.bio}</p>

            <div className="space-y-2 pt-2 border-t border-forest/10 text-xs">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-forest-ink/65"><Phone className="w-3.5 h-3.5" /> Phone</span>
                {p.showPhoneInDirectory ? (
                  <span className="font-bold tabular-nums">{activePersona.phone}</span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-forest-ink/45 italic"><EyeOff className="w-3 h-3" /> Hidden by member</span>
                )}
              </div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-forest-ink/65"><Mail className="w-3.5 h-3.5" /> Email</span>
                {p.showEmailInDirectory ? (
                  <span className="font-semibold">{activePersona.email}</span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-forest-ink/45 italic"><EyeOff className="w-3 h-3" /> Hidden by member</span>
                )}
              </div>
              <div className="flex items-center justify-between">
                <span className="text-forest-ink/65">Mock KYC Review</span>
                <StatusBadge tone={kycTone(myKyc?.status ?? 'Not Submitted')}>
                  <ShieldCheck className="w-3 h-3" /> {myKyc?.status ?? 'Not Submitted'}
                </StatusBadge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-forest-ink/65">Standing Badge</span>
                {p.showAttendanceStanding ? (
                  <StatusBadge tone="approved"><CheckCircle2 className="w-3 h-3" /> 96% Good Standing</StatusBadge>
                ) : (
                  <span className="text-forest-ink/45 italic">Private</span>
                )}
              </div>
            </div>

            {p.showSkillsPublicly && (
              <div className="pt-2 border-t border-forest/10">
                <p className="text-[11px] font-bold uppercase text-forest-ink/60 mb-1.5">Visible Skills</p>
                <div className="flex flex-wrap gap-1.5">
                  {state.skills.map((s) => (
                    <span key={s.id} className="text-[11px] font-semibold px-2 py-0.5 rounded bg-forest-tint text-forest">
                      {s.name}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </PageMotionShell>
  );
}
