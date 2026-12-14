import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Award,
  CheckCircle2,
  EyeOff,
  Lock,
  Play,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UserPlus,
  Vote,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  AnimatedProgressBar,
  PageMotionShell,
  SealStampReveal,
} from '../../components/ui/MotionPrimitives';
import { DemoBoundaryNotice, IntegrityBadge, ModalDialog, StatusBadge } from '../../components/ui/Primitives';
import { CeremonialBackdropSVG } from '../../components/ui/EditorialArt';
import { GovElection, GovVoteItem } from '../../types/mycircle';

const ELECTION_STAGES: GovElection['status'][] = [
  'Nominations Open',
  'Voting Open',
  'Results Published',
  'Appointment Recorded',
];

export function GovernanceVotesAndElectionsView() {
  const {
    state,
    activePersona,
    createVoteOrPoll,
    createElection,
    openElectionVoting,
    castSecretBallot,
    castInformalPoll,
    closeAndValidateVote,
    nominateCandidate,
    setCandidateEligibility,
    castElectionBallot,
    publishElectionResults,
    recordElectionAppointment,
    isWriteBlocked,
  } = useApp();

  const circle = state.circles.find((c) => c.id === state.activeCircleId) ?? state.circles[0];
  const votes = state.votes.filter((v) => v.circleId === circle.id);
  const circleElections = state.elections.filter((e) => e.circleId === circle.id);

  // 3-Step Deliberate Secret Ballot Modal State
  const [ballotVote, setBallotVote] = useState<GovVoteItem | null>(null);
  const [ballotStep, setBallotStep] = useState<1 | 2 | 3>(1);
  const [selectedOption, setSelectedOption] = useState<string>('');
  const [sealedReceipt, setSealedReceipt] = useState<string | null>(null);

  // Election Modals State (multi-election aware)
  const [nomElectionId, setNomElectionId] = useState<string | null>(null);
  const [nomName, setNomName] = useState('');
  const [nomManifesto, setNomManifesto] = useState('');

  const [ballotElectionId, setBallotElectionId] = useState<string | null>(null);
  const [elChoice, setElChoice] = useState('');
  const [elReceipt, setElReceipt] = useState<string | null>(null);

  // Create Vote / Poll Wizard State
  const [createVoteOpen, setCreateVoteOpen] = useState(false);
  const [vKind, setVKind] = useState<'Formal Binding Vote' | 'Non-Binding Informal Poll'>('Formal Binding Vote');
  const [vTitle, setVTitle] = useState('');
  const [vMotion, setVMotion] = useState('');
  const [vClosesAt, setVClosesAt] = useState('25 Jul 2026 · 18:00 EAT');
  const [vSecret, setVSecret] = useState(true);
  const [vOptions, setVOptions] = useState<string[]>(['Approve Motion', 'Decline Motion', 'Abstain']);

  // Create Election Wizard State
  const [createElectionOpen, setCreateElectionOpen] = useState(false);
  const [eOffice, setEOffice] = useState('');
  const [eTerm, setETerm] = useState('2026–2028 Term');
  const [eClosesAt, setEClosesAt] = useState('31 Jul 2026 · 17:00 EAT');
  const [eQuorum, setEQuorum] = useState(String(circle.quorumPercent || 60));
  const [eInitialStage, setEInitialStage] = useState<'Nominations Open' | 'Voting Open'>('Nominations Open');
  const [eNominees, setENominees] = useState<{ name: string; manifesto: string }[]>([
    { name: '', manifesto: '' },
    { name: '', manifesto: '' },
  ]);

  const nomTargetElection = circleElections.find((e) => e.id === nomElectionId) ?? null;
  const ballotTargetElection = circleElections.find((e) => e.id === ballotElectionId) ?? null;

  const openBallotWizard = (v: GovVoteItem) => {
    setBallotVote(v);
    setBallotStep(1);
    setSelectedOption('');
    setSealedReceipt(null);
  };

  const confirmSealBallot = () => {
    if (!ballotVote || !selectedOption) return;
    const receipt = castSecretBallot(ballotVote.id, selectedOption);
    if (receipt) {
      setSealedReceipt(receipt);
      setBallotStep(3);
    }
  };

  const handleCreateVoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = createVoteOrPoll(circle.id, {
      kind: vKind,
      title: vTitle,
      motionText: vMotion,
      closesAt: vClosesAt,
      secretBallot: vKind === 'Formal Binding Vote' ? vSecret : false,
      options: vOptions,
    });
    if (ok) {
      setVTitle('');
      setVMotion('');
      setVOptions(['Approve Motion', 'Decline Motion', 'Abstain']);
      setCreateVoteOpen(false);
    }
  };

  const handleCreateElectionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = createElection(circle.id, {
      officeTitle: eOffice,
      termLabel: eTerm,
      closesAt: eClosesAt,
      quorumPercent: Number(eQuorum) || 60,
      initialStatus: eInitialStage,
      initialCandidates: eNominees.filter((n) => n.name.trim().length > 1),
    });
    if (ok) {
      setEOffice('');
      setENominees([
        { name: '', manifesto: '' },
        { name: '', manifesto: '' },
      ]);
      setCreateElectionOpen(false);
    }
  };

  const renderElectionSection = (el: GovElection) => {
    const myElReceipt = el.receiptByPersona[state.activePersonaId];
    const quorumPct = Math.round((el.castCount / Math.max(1, el.eligibleVoters)) * 100);
    const reqPct = Math.round((el.quorumRequired / Math.max(1, el.eligibleVoters)) * 100);
    const verifiedCandidates = el.candidates.filter((c) => c.eligibility === 'Verified Eligible');
    const leader = [...verifiedCandidates].sort((a, b) => b.votes - a.votes)[0];
    const isClosedLocked = el.status === 'Results Published' || el.status === 'Appointment Recorded';
    const stageIndex = ELECTION_STAGES.indexOf(el.status);

    return (
      <section
        key={el.id}
        className="mc-card-forest rounded-3xl p-6 sm:p-8 text-paper relative overflow-hidden space-y-6"
      >
        <CeremonialBackdropSVG />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge tone="amber"><Award className="w-3 h-3" /> Ceremonial Leadership Election</StatusBadge>
              <StatusBadge tone={isClosedLocked ? 'approved' : 'info'}>{el.status}</StatusBadge>
              {isClosedLocked && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-paper/15 text-paper text-[11px] font-semibold">
                  <Lock className="w-3 h-3 text-amber" /> Closed &amp; Immutable
                </span>
              )}
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold">{el.officeTitle}</h2>
            <p className="text-xs sm:text-sm text-paper/80">{el.termLabel} · Closes {el.closesAt}</p>
          </div>

          <div className="flex flex-wrap gap-2 shrink-0">
            {!isClosedLocked && (
              <button
                disabled={isWriteBlocked}
                onClick={() => {
                  setNomName('');
                  setNomManifesto('');
                  setNomElectionId(el.id);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-paper/12 border border-paper/25 text-xs font-bold hover:bg-paper/20 disabled:opacity-50 cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5 text-amber" />
                Nominate Candidate
              </button>
            )}
            {el.status === 'Voting Open' && !myElReceipt && (
              <button
                disabled={isWriteBlocked}
                onClick={() => {
                  setElChoice('');
                  setElReceipt(null);
                  setBallotElectionId(el.id);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber text-forest-ink text-xs font-bold hover:bg-amber/90 disabled:opacity-50 cursor-pointer"
              >
                <Vote className="w-3.5 h-3.5" />
                Cast Secret Election Ballot
              </button>
            )}
          </div>
        </div>

        {/* 4-Stage Election Lifecycle Integrity Stepper (Safeguard 2) */}
        <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
          {ELECTION_STAGES.map((st, idx) => {
            const done = idx < stageIndex;
            const current = idx === stageIndex;
            return (
              <div
                key={st}
                className={`px-3 py-2 rounded-xl border ${
                  current
                    ? 'bg-amber text-forest-ink border-amber font-bold'
                    : done
                    ? 'bg-emerald-950/60 text-emerald-200 border-emerald-400/35 font-semibold'
                    : 'bg-forest-ink/35 text-paper/65 border-paper/12'
                }`}
              >
                <span className="tabular-nums mr-1">{idx + 1}.</span>
                {st}
              </div>
            );
          })}
        </div>

        {/* Election Quorum Snapshot */}
        <div className="relative z-10 rounded-2xl bg-forest-ink/45 border border-paper/15 p-4 space-y-2">
          <div className="flex flex-wrap justify-between text-xs">
            <span className="text-paper/80">Secret Election Turnout Snapshot</span>
            <span className="font-bold tabular-nums text-amber">
              {el.castCount} / {el.eligibleVoters} Eligible ({quorumPct}% · Required {el.quorumRequired})
            </span>
          </div>
          <AnimatedProgressBar percent={quorumPct} thresholdPercent={reqPct} tone="amber" heightClass="h-2" />
          {myElReceipt && (
            <p className="text-xs text-emerald-300 font-mono pt-1">
              ✓ Your Secret Election Receipt: {myElReceipt.receiptHash} ({myElReceipt.castAt})
            </p>
          )}
        </div>

        {/* Candidates Grid */}
        {el.candidates.length === 0 ? (
          <div className="relative z-10 rounded-2xl bg-paper/10 border border-paper/20 p-5 text-xs text-paper/85">
            No candidates nominated yet. Click <strong>Nominate Candidate</strong> above and verify at least <strong>2 eligible candidates</strong> as Election Admin (Sarah W.) before opening voting.
          </div>
        ) : (
          <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-4">
            {el.candidates.map((cand) => (
              <div key={cand.id} className="rounded-2xl bg-paper text-forest-ink p-4 space-y-2.5 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <StatusBadge
                      tone={
                        cand.eligibility === 'Verified Eligible'
                          ? 'approved'
                          : cand.eligibility === 'Ineligible'
                            ? 'danger'
                            : 'warn'
                      }
                    >
                      {cand.eligibility}
                    </StatusBadge>
                    {isClosedLocked && (
                      <span className="font-bold tabular-nums text-sm text-forest">{cand.votes} votes</span>
                    )}
                  </div>
                  <h3 className="font-serif text-lg font-semibold">{cand.name}</h3>
                  <p className="text-[11px] font-semibold text-forest">{cand.standing}</p>
                  <p className="text-xs text-forest-ink/75 leading-relaxed">{cand.manifesto}</p>
                </div>

                <div className="pt-2 border-t border-forest/10 space-y-2">
                  <p className="text-[11px] text-forest-ink/60">Nominated by {cand.nominatedBy}</p>
                  {!isClosedLocked && activePersona.permissions.canManageElections && cand.eligibility === 'Pending Review' && (
                    <div className="flex gap-1.5">
                      <button
                        disabled={isWriteBlocked}
                        onClick={() => setCandidateEligibility(el.id, cand.id, 'Verified Eligible')}
                        className="flex-1 py-1.5 rounded-lg bg-forest text-paper text-[11px] font-bold cursor-pointer"
                      >
                        Verify Eligible
                      </button>
                      <button
                        disabled={isWriteBlocked}
                        onClick={() => setCandidateEligibility(el.id, cand.id, 'Ineligible')}
                        className="px-2.5 py-1.5 rounded-lg bg-status-danger-bg text-status-danger-ink text-[11px] font-bold cursor-pointer"
                      >
                        Ineligible
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Election Admin Actions & Separate Appointment Record */}
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-paper/15 text-xs">
          <span className="text-paper/75 inline-flex items-center gap-1.5">
            <EyeOff className="w-4 h-4 text-amber" />
            Individual ballot selections are permanently hidden from Election Admins &amp; Officers.
          </span>

          {activePersona.permissions.canManageElections && (
            <div className="flex flex-wrap gap-2">
              {el.status === 'Nominations Open' && (
                <button
                  disabled={isWriteBlocked}
                  onClick={() => openElectionVoting(el.id)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber text-forest-ink font-bold hover:bg-amber/90 disabled:opacity-50 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" />
                  Open Secret Voting ({verifiedCandidates.length}/2 Verified)
                </button>
              )}
              {el.status === 'Voting Open' && (
                <button
                  disabled={isWriteBlocked}
                  onClick={() => publishElectionResults(el.id)}
                  className="px-4 py-2 rounded-xl bg-amber text-forest-ink font-bold cursor-pointer"
                >
                  Close &amp; Publish Official Results
                </button>
              )}
              {el.status === 'Results Published' && leader && (
                <button
                  disabled={isWriteBlocked}
                  onClick={() => recordElectionAppointment(el.id, leader.name)}
                  className="px-4 py-2 rounded-xl bg-emerald-400 text-forest-ink font-bold cursor-pointer"
                >
                  Log Separate Appointment Record ({leader.name})
                </button>
              )}
            </div>
          )}
        </div>

        {el.appointmentRecord && (
          <SealStampReveal className="relative z-10 rounded-2xl bg-emerald-950/75 border border-emerald-400/40 p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-[11px] font-mono uppercase tracking-wider text-emerald-300 font-bold">
                SEPARATE OFFICIAL APPOINTMENT RECORD · {el.appointmentRecord.recordCode}
              </span>
              <p className="text-sm font-semibold text-paper mt-0.5">
                {el.appointmentRecord.appointeeName} formally appointed effective {el.appointmentRecord.effectiveDate}
              </p>
            </div>
            <span className="text-xs text-paper/75">Recorded by {el.appointmentRecord.recordedBy}</span>
          </SealStampReveal>
        )}
      </section>
    );
  };

  return (
    <PageMotionShell motionKey={`gov-votes-${circle.id}`} combo="scaleSoft" className="space-y-8">
      <div className="space-y-3">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl font-semibold text-forest-ink">Votes, Polls &amp; Elections</h1>
            <p className="text-sm text-forest-ink/70 mt-1">
              Formal Binding Votes enforce eligibility, duplicate-vote lock, quorum validation, and decoupled non-identifying receipts.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              disabled={isWriteBlocked}
              onClick={() => setCreateVoteOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-paper border border-forest/20 text-forest-ink text-xs font-bold hover:border-forest disabled:opacity-50 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 text-forest" />
              Create Vote / Poll
            </button>
            <button
              disabled={isWriteBlocked}
              onClick={() => {
                setEQuorum(String(circle.quorumPercent || 60));
                setCreateElectionOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-forest text-paper text-xs font-bold hover:bg-forest-mid disabled:opacity-50 cursor-pointer"
            >
              <Award className="w-3.5 h-3.5 text-amber" />
              Create New Election
            </button>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <IntegrityBadge classification="Demonstrated Concept" label="Secret Ballot Demo · Not Production-Secure" />
          <span className="text-xs text-forest-ink/65 tabular-nums">
            {votes.length} Vote/Poll item{votes.length === 1 ? '' : 's'} · {circleElections.length} Election{circleElections.length === 1 ? '' : 's'} in {circle.name}
          </span>
        </div>
        <DemoBoundaryNotice scope="ballot" />
      </div>

      {/* Formal Binding Votes & Informal Polls */}
      <div className="space-y-5">
        {votes.map((v) => {
          const isFormal = v.kind === 'Formal Binding Vote';
          const myReceipt = v.receiptByPersona[state.activePersonaId];
          const myInformal = v.informalChoiceByPersona?.[state.activePersonaId];
          const quorumPct = Math.round((v.castCount / Math.max(1, v.eligibleVoters)) * 100);
          const reqPct = Math.round((v.quorumRequired / Math.max(1, v.eligibleVoters)) * 100);
          const quorumMet = v.castCount >= v.quorumRequired;

          return (
            <div
              key={v.id}
              className={`${isFormal ? 'mc-formal-vote-card' : 'mc-informal-poll-card'} rounded-3xl p-6 space-y-4`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge tone={isFormal ? 'forest' : 'amber'}>
                      {isFormal ? <Lock className="w-3 h-3 text-amber" /> : null}
                      {v.kind}
                    </StatusBadge>
                    <span className="font-mono text-xs font-bold text-forest-ink/65">{v.code}</span>
                    <StatusBadge tone={v.status === 'Closed & Validated' ? 'approved' : 'info'}>{v.status}</StatusBadge>
                  </div>
                  <h2 className="font-serif text-xl sm:text-2xl font-semibold text-forest-ink">{v.title}</h2>
                  <p className="text-xs sm:text-sm text-forest-ink/80 leading-relaxed">{v.motionText}</p>
                </div>

                {isFormal && v.status === 'Open' && !myReceipt && (
                  <button
                    disabled={isWriteBlocked}
                    onClick={() => openBallotWizard(v)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-forest text-paper text-sm font-semibold hover:bg-forest-mid disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Lock className="w-4 h-4 text-amber" />
                    Cast Secret Ballot
                  </button>
                )}
              </div>

              {/* Formal Quorum & Electorate Snapshot Bar */}
              {isFormal && (
                <div className="rounded-2xl bg-ivory p-4 border border-forest/12 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-forest-ink">Quorum &amp; Electorate Snapshot</span>
                    <span className={`font-bold tabular-nums ${quorumMet ? 'text-status-approved-ink' : 'text-amber-ink'}`}>
                      {v.castCount} / {v.eligibleVoters} Eligible ({quorumPct}% · {quorumMet ? 'Quorum Met ✓' : `Need ${v.quorumRequired}`})
                    </span>
                  </div>
                  <AnimatedProgressBar percent={quorumPct} thresholdPercent={reqPct} tone={quorumMet ? 'approved' : 'amber'} />
                  <p className="text-[11px] text-forest-ink/65">{v.ruleReference} · Closes {v.closesAt}</p>
                </div>
              )}

              {/* Secret Receipt Display (if cast) */}
              {isFormal && myReceipt && (
                <SealStampReveal className="rounded-2xl bg-status-approved-bg border border-emerald-700/25 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-start gap-2.5">
                    <ShieldCheck className="w-5 h-5 text-status-approved-ink shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-bold text-status-approved-ink">Your Secret Ballot is Sealed</p>
                      <p className="text-xs font-mono text-status-approved-ink/85 mt-0.5">
                        Receipt: {myReceipt.receiptHash} · Cast {myReceipt.castAt}
                      </p>
                    </div>
                  </div>
                  <span className="text-[11px] text-status-approved-ink/80 italic">
                    Selection hidden from all officers
                  </span>
                </SealStampReveal>
              )}

              {/* Informal Poll Interactive Options OR Closed Formal Tally */}
              {!isFormal ? (
                <div className="space-y-2.5 pt-1">
                  <p className="text-xs font-bold uppercase tracking-wider text-amber-ink">
                    Non-Binding Temperature Check — Click any option to respond
                  </p>
                  {v.options.map((opt) => {
                    const pct = Math.round((opt.count / Math.max(1, v.castCount)) * 100);
                    const picked = myInformal === opt.id;
                    return (
                      <button
                        key={opt.id}
                        disabled={isWriteBlocked}
                        onClick={() => castInformalPoll(v.id, opt.id)}
                        className={`w-full text-left p-3.5 rounded-xl border transition-colors cursor-pointer ${
                          picked
                            ? 'bg-amber-tint border-amber text-forest-ink'
                            : 'bg-paper border-forest/15 hover:border-amber'
                        }`}
                      >
                        <div className="flex justify-between text-xs sm:text-sm font-semibold mb-1.5">
                          <span>{opt.label} {picked && '✓'}</span>
                          <span className="tabular-nums">{opt.count} ({pct}%)</span>
                        </div>
                        <AnimatedProgressBar percent={pct} tone="amber" heightClass="h-1.5" />
                      </button>
                    );
                  })}
                </div>
              ) : v.status === 'Closed & Validated' ? (
                <div className="space-y-2 pt-1">
                  <p className="text-xs font-bold uppercase tracking-wider text-forest">
                    Validated Aggregate Tally (Individual Secret Ballots Never Exposed)
                  </p>
                  {v.options.map((opt) => {
                    const pct = Math.round((opt.count / Math.max(1, v.castCount)) * 100);
                    return (
                      <div key={opt.id} className="space-y-1 text-xs">
                        <div className="flex justify-between font-semibold">
                          <span>{opt.label}</span>
                          <span className="tabular-nums">{opt.count} votes ({pct}%)</span>
                        </div>
                        <AnimatedProgressBar percent={pct} tone="forest" heightClass="h-2" />
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-forest/10 text-xs">
                  <span className="text-forest-ink/65 inline-flex items-center gap-1.5">
                    <EyeOff className="w-3.5 h-3.5" />
                    Tally stays sealed until an authorized Officer closes the ballot window.
                  </span>
                  {activePersona.permissions.canCloseVotes && (
                    <button
                      disabled={isWriteBlocked}
                      onClick={() => closeAndValidateVote(v.id)}
                      className="px-3.5 py-1.5 rounded-lg bg-forest text-paper font-bold hover:bg-forest-mid disabled:opacity-50 cursor-pointer"
                    >
                      Close &amp; Validate Ballot (Officer)
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Multi-Election Ceremonial Sections */}
      <div className="space-y-6">
        {circleElections.map((el) => renderElectionSection(el))}
      </div>

      {/* CREATE FORMAL BINDING VOTE / INFORMAL POLL MODAL */}
      <ModalDialog
        open={createVoteOpen}
        onClose={() => setCreateVoteOpen(false)}
        title="Create Formal Binding Vote or Informal Poll"
        subtitle={`Publishes directly to ${circle.name} under ${circle.ruleVersion}.`}
      >
        <form onSubmit={handleCreateVoteSubmit} className="space-y-4">
          {!(activePersona.permissions.canReviewProposals || activePersona.permissions.canCloseVotes) && (
            <div className="rounded-xl bg-amber-tint border border-amber/40 p-3 text-xs text-forest-ink flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 text-amber-ink shrink-0 mt-0.5" />
              <span>
                <strong>Officer Authority Guard:</strong> Publishing votes requires Secretary (Grace M.), Chairperson (David N.), or Election Admin (Sarah W.). Submitting as {activePersona.shortName} will be blocked.
              </span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2 text-xs">
            {(['Formal Binding Vote', 'Non-Binding Informal Poll'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => {
                  setVKind(mode);
                  if (mode === 'Non-Binding Informal Poll') {
                    setVSecret(false);
                  } else {
                    setVSecret(true);
                  }
                }}
                className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                  vKind === mode
                    ? 'bg-forest text-paper border-forest'
                    : 'bg-ivory border-forest/15 text-forest-ink'
                }`}
              >
                <div className="font-bold">{mode}</div>
                <div className={`text-[11px] mt-0.5 ${vKind === mode ? 'text-paper/80' : 'text-forest-ink/60'}`}>
                  {mode === 'Formal Binding Vote'
                    ? 'Enforces quorum & decoupled receipts'
                    : 'Quick non-binding temperature check'}
                </div>
              </button>
            ))}
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-forest-ink/70 mb-1">Title *</label>
            <input
              required
              value={vTitle}
              onChange={(e) => setVTitle(e.target.value)}
              placeholder={
                vKind === 'Formal Binding Vote'
                  ? 'e.g. Approve Phase II Perimeter Fencing Tender (KES 820,000)'
                  : 'e.g. Preferred Saturday for Ruiru Site Inspection'
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-forest/20 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-forest-ink/70 mb-1">
              Motion Text / Context *
            </label>
            <textarea
              required
              rows={3}
              value={vMotion}
              onChange={(e) => setVMotion(e.target.value)}
              placeholder="State the exact constitutional resolution or question members are responding to..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-forest/20 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase text-forest-ink/70 mb-1">
                EAT Closing Window *
              </label>
              <input
                required
                value={vClosesAt}
                onChange={(e) => setVClosesAt(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-forest/20 text-sm"
              />
            </div>
            {vKind === 'Formal Binding Vote' && (
              <div className="flex items-end">
                <label className="flex items-center gap-2.5 p-2.5 rounded-xl bg-ivory border border-forest/15 text-xs font-semibold text-forest-ink w-full cursor-pointer">
                  <input
                    type="checkbox"
                    checked={vSecret}
                    onChange={(e) => setVSecret(e.target.checked)}
                    className="w-4 h-4 accent-forest"
                  />
                  Enforce Secret Ballot Secrecy
                </label>
              </div>
            )}
          </div>

          {/* Dynamic Ballot Options (≥ 2 required) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase text-forest-ink/70">
                Ballot Options (Min 2)
              </label>
              <button
                type="button"
                onClick={() => setVOptions((prev) => [...prev, ''])}
                className="text-xs font-bold text-forest hover:underline cursor-pointer"
              >
                + Add Option
              </button>
            </div>
            <div className="space-y-2">
              {vOptions.map((opt, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    required
                    value={opt}
                    onChange={(e) =>
                      setVOptions((prev) => prev.map((v, i) => (i === idx ? e.target.value : v)))
                    }
                    placeholder={`Option ${idx + 1}`}
                    className="flex-1 px-3 py-2 rounded-xl bg-ivory border border-forest/20 text-sm"
                  />
                  {vOptions.length > 2 && (
                    <button
                      type="button"
                      onClick={() => setVOptions((prev) => prev.filter((_, i) => i !== idx))}
                      aria-label="Remove option"
                      className="p-2 rounded-lg text-forest-ink/60 hover:text-red-700 hover:bg-ivory cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCreateVoteOpen(false)}
              className="px-4 py-2 rounded-xl border border-forest/20 text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-forest text-paper text-xs font-semibold cursor-pointer"
            >
              Publish {vKind === 'Formal Binding Vote' ? 'Formal Vote' : 'Informal Poll'}
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* CREATE NEW CEREMONIAL ELECTION MODAL (Safeguard 2) */}
      <ModalDialog
        open={createElectionOpen}
        onClose={() => setCreateElectionOpen(false)}
        title="Create New Ceremonial Office Election"
        subtitle="Restricted to Independent Election Admin (Sarah W.) · Enforces 4-stage lifecycle and ≥ 2 verified candidates before voting."
      >
        <form onSubmit={handleCreateElectionSubmit} className="space-y-4">
          {!activePersona.permissions.canManageElections && (
            <div className="rounded-xl bg-amber-tint border border-amber/40 p-3 text-xs text-forest-ink flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 text-amber-ink shrink-0 mt-0.5" />
              <span>
                <strong>Independent Election Admin Guard:</strong> Only Sarah Wanjiku (<code>canManageElections</code>) may initiate elections. Submitting as {activePersona.shortName} demonstrates the RBAC block.
              </span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase text-forest-ink/70 mb-1">
                Office Title *
              </label>
              <input
                required
                value={eOffice}
                onChange={(e) => setEOffice(e.target.value)}
                placeholder="e.g. Circle Secretary"
                className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-forest/20 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-forest-ink/70 mb-1">
                Term Label *
              </label>
              <input
                required
                value={eTerm}
                onChange={(e) => setETerm(e.target.value)}
                placeholder="e.g. 2026–2028 Term"
                className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-forest/20 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase text-forest-ink/70 mb-1">
                EAT Deadline *
              </label>
              <input
                required
                value={eClosesAt}
                onChange={(e) => setEClosesAt(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-ivory border border-forest/20 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-forest-ink/70 mb-1">
                Quorum (%)
              </label>
              <input
                type="number"
                min={30}
                max={95}
                value={eQuorum}
                onChange={(e) => setEQuorum(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-ivory border border-forest/20 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-forest-ink/70 mb-1">
                Initial Stage
              </label>
              <select
                value={eInitialStage}
                onChange={(e) => setEInitialStage(e.target.value as 'Nominations Open' | 'Voting Open')}
                className="w-full px-3 py-2.5 rounded-xl bg-ivory border border-forest/20 text-sm"
              >
                <option value="Nominations Open">Nominations Open (Recommended)</option>
                <option value="Voting Open">Voting Open (Requires ≥ 2 Nominees)</option>
              </select>
            </div>
          </div>

          {/* Initial Candidate Slate */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase text-forest-ink/70">
                Initial Nominees {eInitialStage === 'Voting Open' ? '(At Least 2 Required)' : '(Optional)'}
              </label>
              <button
                type="button"
                onClick={() => setENominees((prev) => [...prev, { name: '', manifesto: '' }])}
                className="text-xs font-bold text-forest hover:underline cursor-pointer"
              >
                + Add Nominee
              </button>
            </div>
            <div className="space-y-2">
              {eNominees.map((nom, idx) => (
                <div key={idx} className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-2.5 rounded-xl bg-ivory border border-forest/12">
                  <input
                    value={nom.name}
                    onChange={(e) =>
                      setENominees((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, name: e.target.value } : item))
                      )
                    }
                    placeholder={`Candidate ${idx + 1} full name`}
                    className="px-3 py-2 rounded-lg bg-paper border border-forest/15 text-xs"
                  />
                  <input
                    value={nom.manifesto}
                    onChange={(e) =>
                      setENominees((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, manifesto: e.target.value } : item))
                      )
                    }
                    placeholder="Brief manifesto / standing note"
                    className="px-3 py-2 rounded-lg bg-paper border border-forest/15 text-xs"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCreateElectionOpen(false)}
              className="px-4 py-2 rounded-xl border border-forest/20 text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-forest text-paper text-xs font-semibold cursor-pointer"
            >
              Launch Ceremonial Election
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* 3-STEP DELIBERATE SECRET BALLOT MODAL */}
      <ModalDialog
        open={Boolean(ballotVote)}
        onClose={() => setBallotVote(null)}
        title={ballotVote ? `Deliberate Secret Ballot · ${ballotVote.code}` : ''}
        subtitle="3-step privacy-preserving voting ceremony"
      >
        {ballotVote && (
          <div className="space-y-5">
            {/* Step Indicator */}
            <div className="flex items-center gap-2 text-xs font-bold">
              {[1, 2, 3].map((step) => (
                <div key={step} className="flex-1 flex items-center gap-2">
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center ${
                      ballotStep >= step ? 'bg-forest text-amber' : 'bg-ivory-warm text-forest-ink/50'
                    }`}
                  >
                    {step}
                  </span>
                  <span className={ballotStep >= step ? 'text-forest-ink' : 'text-forest-ink/45'}>
                    {step === 1 ? 'Review' : step === 2 ? 'Select & Confirm' : 'Sealed Receipt'}
                  </span>
                </div>
              ))}
            </div>

            <AnimatePresence mode="wait">
              {ballotStep === 1 && (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  className="space-y-4"
                >
                  <div className="rounded-2xl bg-ivory p-4 border border-forest/15 space-y-2">
                    <StatusBadge tone="forest">{ballotVote.ruleReference}</StatusBadge>
                    <h3 className="font-serif text-xl font-semibold text-forest-ink">{ballotVote.title}</h3>
                    <p className="text-sm text-forest-ink/80 leading-relaxed">{ballotVote.motionText}</p>
                  </div>
                  <div className="rounded-xl bg-amber-tint/70 border border-amber/40 p-3.5 text-xs text-amber-ink flex items-start gap-2">
                    <Lock className="w-4 h-4 shrink-0 mt-0.5" />
                    <p>
                      <strong>Ballot Secrecy Guarantee:</strong> Once sealed, your vote cannot be changed and your individual choice will never be visible to the Chairperson, Secretary, or Election Admin.
                    </p>
                  </div>
                  <div className="flex justify-end">
                    <button
                      onClick={() => setBallotStep(2)}
                      className="px-5 py-2.5 rounded-xl bg-forest text-paper text-sm font-semibold cursor-pointer"
                    >
                      Proceed to Ballot Selection →
                    </button>
                  </div>
                </motion.div>
              )}

              {ballotStep === 2 && (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  className="space-y-4"
                >
                  <p className="text-sm font-semibold text-forest-ink">Select your binding choice:</p>
                  <div className="space-y-2.5">
                    {ballotVote.options.map((opt) => (
                      <label
                        key={opt.id}
                        className={`flex items-center gap-3 p-4 rounded-2xl border cursor-pointer transition-colors ${
                          selectedOption === opt.id
                            ? 'bg-forest-tint border-forest text-forest-ink'
                            : 'bg-paper border-forest/15 hover:border-forest/40'
                        }`}
                      >
                        <input
                          type="radio"
                          name="secret-ballot-opt"
                          checked={selectedOption === opt.id}
                          onChange={() => setSelectedOption(opt.id)}
                          className="w-4 h-4 accent-forest"
                        />
                        <span className="text-sm font-bold">{opt.label}</span>
                      </label>
                    ))}
                  </div>
                  <div className="flex justify-between pt-2">
                    <button
                      onClick={() => setBallotStep(1)}
                      className="px-4 py-2 rounded-xl border border-forest/20 text-sm font-semibold cursor-pointer"
                    >
                      ← Back
                    </button>
                    <button
                      disabled={!selectedOption}
                      onClick={confirmSealBallot}
                      className="px-5 py-2.5 rounded-xl bg-forest text-paper text-sm font-bold disabled:opacity-45 cursor-pointer"
                    >
                      Seal Secret Ballot Permanently
                    </button>
                  </div>
                </motion.div>
              )}

              {ballotStep === 3 && (
                <motion.div
                  key="step3"
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="py-4 text-center space-y-4"
                >
                  <SealStampReveal className="w-16 h-16 rounded-2xl bg-forest text-amber mx-auto flex items-center justify-center shadow-lg">
                    <CheckCircle2 className="w-9 h-9" />
                  </SealStampReveal>
                  <h3 className="font-serif text-2xl font-semibold text-forest-ink">Secret Ballot Sealed</h3>
                  <p className="text-xs sm:text-sm text-forest-ink/75 max-w-md mx-auto">
                    Your vote has been tallied anonymously. Save this personal privacy-preserving receipt hash:
                  </p>
                  <div className="font-mono text-sm font-bold bg-ivory border border-forest/20 rounded-xl py-3 px-4 inline-block text-forest">
                    {sealedReceipt}
                  </div>
                  <div>
                    <button
                      onClick={() => setBallotVote(null)}
                      className="mt-2 px-6 py-2.5 rounded-xl bg-forest text-paper text-sm font-semibold cursor-pointer"
                    >
                      Done
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </ModalDialog>

      {/* Nominate Candidate Modal */}
      <ModalDialog
        open={Boolean(nomTargetElection)}
        onClose={() => setNomElectionId(null)}
        title="Nominate Candidate for Office"
        subtitle={nomTargetElection?.officeTitle}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!nomTargetElection || !nomName.trim()) return;
            nominateCandidate(
              nomTargetElection.id,
              nomName.trim(),
              nomManifesto.trim() || 'Committed to transparent service.'
            );
            setNomName('');
            setNomManifesto('');
            setNomElectionId(null);
          }}
          className="space-y-4"
        >
          <div>
            <label className="block text-xs font-bold uppercase text-forest-ink/70 mb-1">Member Full Name *</label>
            <input
              required
              value={nomName}
              onChange={(e) => setNomName(e.target.value)}
              placeholder="e.g. Samuel Kariuki"
              className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-forest/20 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-forest-ink/70 mb-1">Nomination Statement / Manifesto *</label>
            <textarea
              required
              rows={3}
              value={nomManifesto}
              onChange={(e) => setNomManifesto(e.target.value)}
              placeholder="Briefly explain the nominee's standing and governance priorities..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-forest/20 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setNomElectionId(null)} className="px-4 py-2 rounded-xl border border-forest/20 text-sm font-semibold cursor-pointer">
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-forest text-paper text-sm font-semibold cursor-pointer">
              Submit to Election Admin
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* Secret Election Ballot Modal */}
      <ModalDialog
        open={Boolean(ballotTargetElection)}
        onClose={() => setBallotElectionId(null)}
        title={`Secret Election Ballot — ${ballotTargetElection?.officeTitle ?? ''}`}
        subtitle="Only Election Admin verified eligible candidates appear on the ballot."
      >
        {ballotTargetElection &&
          (elReceipt ? (
            <div className="py-4 text-center space-y-4">
              <SealStampReveal className="w-14 h-14 rounded-2xl bg-forest text-amber mx-auto flex items-center justify-center">
                <Award className="w-8 h-8" />
              </SealStampReveal>
              <h3 className="font-serif text-2xl font-semibold">Election Ballot Sealed</h3>
              <p className="font-mono text-sm font-bold bg-ivory border border-forest/20 rounded-xl py-2.5 px-4 inline-block text-forest">
                {elReceipt}
              </p>
              <div>
                <button
                  onClick={() => setBallotElectionId(null)}
                  className="px-6 py-2.5 rounded-xl bg-forest text-paper text-sm font-semibold cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {ballotTargetElection.candidates
                .filter((c) => c.eligibility === 'Verified Eligible')
                .map((c) => (
                  <label
                    key={c.id}
                    className={`flex items-start gap-3 p-4 rounded-2xl border cursor-pointer ${
                      elChoice === c.id ? 'bg-forest-tint border-forest' : 'bg-paper border-forest/15'
                    }`}
                  >
                    <input
                      type="radio"
                      name="election-cand"
                      checked={elChoice === c.id}
                      onChange={() => setElChoice(c.id)}
                      className="mt-1 w-4 h-4 accent-forest"
                    />
                    <div>
                      <span className="font-bold text-sm text-forest-ink block">{c.name}</span>
                      <span className="text-xs text-forest-ink/70">{c.manifesto}</span>
                    </div>
                  </label>
                ))}
              <div className="flex justify-end gap-2 pt-2">
                <button onClick={() => setBallotElectionId(null)} className="px-4 py-2 rounded-xl border border-forest/20 text-sm font-semibold cursor-pointer">
                  Cancel
                </button>
                <button
                  disabled={!elChoice}
                  onClick={() => {
                    const r = castElectionBallot(ballotTargetElection.id, elChoice);
                    if (r) setElReceipt(r);
                  }}
                  className="px-5 py-2.5 rounded-xl bg-forest text-paper text-sm font-bold disabled:opacity-45 cursor-pointer"
                >
                  Seal Election Ballot
                </button>
              </div>
            </div>
          ))}
      </ModalDialog>
    </PageMotionShell>
  );
}
