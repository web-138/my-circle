import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  Archive,
  ArrowRight,
  Award,
  Calendar,
  CheckCircle2,
  Circle,
  Clock,
  Globe,
  KeyRound,
  Landmark,
  Loader2,
  Lock,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trash2,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  AnimatedProgressBar,
  CascadeItem,
  PageMotionShell,
  SpotlightTiltCard,
  StaggerCascade,
  TactileCard,
} from '../../components/ui/MotionPrimitives';
import { formatKES, MetricStrip, ModalDialog, StatusBadge } from '../../components/ui/Primitives';
import { CeremonialBackdropSVG, CircleCardBannerArt } from '../../components/ui/EditorialArt';


export function MemberFinancialPassportView() {
  const { state, activePersona, updateState, createPassportShare, revokePassportShare, isWriteBlocked } = useApp();
  const [recipient, setRecipient] = useState('');
  const [purpose, setPurpose] = useState('');
  const cats = state.privacy.passportCategories;

  const toggleCat = (key: keyof typeof cats) => {
    updateState((prev) => ({
      ...prev,
      privacy: {
        ...prev.privacy,
        passportCategories: {
          ...prev.privacy.passportCategories,
          [key]: !prev.privacy.passportCategories[key],
        },
      },
    }));
  };

  const handleShare = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recipient.trim()) return;
    createPassportShare(recipient.trim(), purpose.trim() || 'Standing & Savings Verification');
    setRecipient('');
    setPurpose('');
  };

  return (
    <PageMotionShell motionKey="passport" combo="scaleSoft" className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-forest-ink">Financial Passport</h1>
        <p className="text-sm text-forest-ink/70 mt-1">
          Toggle which categories appear in your verifiable standing credential, then issue time-limited revocable share tokens.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Live Category Toggles + Create Share */}
        <div className="lg:col-span-5 space-y-5">
          <div className="mc-card rounded-2xl p-5 space-y-3">
            <h2 className="font-serif text-xl font-semibold text-forest-ink">Live Visibility Categories</h2>
            <p className="text-xs text-forest-ink/65">Watch the Passport credential update immediately as you toggle.</p>
            {(
              [
                { key: 'contributions', label: 'Contribution Consistency', desc: '48-month non-custodial saving cadence' },
                { key: 'loanStanding', label: 'Loan Repayment Standing', desc: 'Zero defaults & guarantor track record' },
                { key: 'attendance', label: 'Governance Attendance', desc: '96% verified sitting participation' },
                { key: 'roles', label: 'Elected Officer Roles', desc: 'Treasurer · Kilimani Builders Collective' },
              ] as { key: keyof typeof cats; label: string; desc: string }[]
            ).map((item) => (
              <label
                key={item.key}
                className="flex items-start justify-between gap-3 p-3 rounded-xl bg-ivory border border-forest/10 cursor-pointer"
              >
                <div>
                  <span className="text-sm font-semibold text-forest-ink block">{item.label}</span>
                  <span className="text-xs text-forest-ink/65">{item.desc}</span>
                </div>
                <input
                  type="checkbox"
                  checked={cats[item.key]}
                  onChange={() => toggleCat(item.key)}
                  className="mt-1 w-4 h-4 accent-forest cursor-pointer"
                />
              </label>
            ))}
          </div>

          <form onSubmit={handleShare} className="mc-card rounded-2xl p-5 space-y-3">
            <h2 className="font-serif text-xl font-semibold text-forest-ink">Issue Revocable Share</h2>
            <input
              required
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              placeholder="Recipient (e.g. KCB SME Desk, New Circle Panel)"
              className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-forest/20 text-sm"
            />
            <input
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              placeholder="Purpose (e.g. Equipment lease character check)"
              className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-forest/20 text-sm"
            />
            <button
              type="submit"
              disabled={isWriteBlocked}
              className="w-full py-2.5 rounded-xl bg-forest text-paper text-sm font-semibold hover:bg-forest-mid disabled:opacity-50 cursor-pointer"
            >
              Generate 30-Day Share Token
            </button>
          </form>
        </div>

        {/* Live Animated Passport Credential Card */}
        <div className="lg:col-span-7 space-y-5">
          <div className="mc-card-passport rounded-3xl p-6 sm:p-8 text-paper relative overflow-hidden">
            <CeremonialBackdropSVG />
            <div className="relative z-10 space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-amber/30 pb-4">
                <div>
                  <span className="text-[11px] font-mono uppercase tracking-[0.18em] text-amber font-bold">
                    MYCIRCLE FINANCIAL PASSPORT · LIVE PREVIEW
                  </span>
                  <h2 className="font-serif text-2xl sm:text-3xl font-semibold mt-1">{activePersona.name}</h2>
                  <p className="text-xs text-paper/75">{activePersona.location} · Member since {activePersona.memberSince}</p>
                </div>
                <div className="w-11 h-11 rounded-2xl bg-amber/20 border border-amber/50 flex items-center justify-center text-amber">
                  <Award className="w-6 h-6" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <AnimatePresence initial={false}>
                  {cats.contributions && (
                    <motion.div
                      key="cat-contrib"
                      layout
                      initial={{ opacity: 0, scale: 0.94 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.92 }}
                      className="rounded-xl bg-forest-ink/45 border border-paper/15 p-4"
                    >
                      <p className="text-[11px] uppercase tracking-wider text-amber font-bold">Contribution Standing</p>
                      <p className="text-xl font-bold tabular-nums mt-1">48 / 50 Months</p>
                      <p className="text-xs text-paper/75 mt-0.5">96% on-time external declarations</p>
                    </motion.div>
                  )}
                  {cats.loanStanding && (
                    <motion.div
                      key="cat-loans"
                      layout
                      initial={{ opacity: 0, scale: 0.94 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.92 }}
                      className="rounded-xl bg-forest-ink/45 border border-paper/15 p-4"
                    >
                      <p className="text-[11px] uppercase tracking-wider text-amber font-bold">Loan Repayment</p>
                      <p className="text-xl font-bold mt-1">Zero Arrears</p>
                      <p className="text-xs text-paper/75 mt-0.5">2 completed facilities · 1 active on-schedule</p>
                    </motion.div>
                  )}
                  {cats.attendance && (
                    <motion.div
                      key="cat-att"
                      layout
                      initial={{ opacity: 0, scale: 0.94 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.92 }}
                      className="rounded-xl bg-forest-ink/45 border border-paper/15 p-4"
                    >
                      <p className="text-[11px] uppercase tracking-wider text-amber font-bold">Sitting Attendance</p>
                      <p className="text-xl font-bold tabular-nums mt-1">92% Verified</p>
                      <p className="text-xs text-paper/75 mt-0.5">Across 2 active Kenyan circles</p>
                    </motion.div>
                  )}
                  {cats.roles && (
                    <motion.div
                      key="cat-roles"
                      layout
                      initial={{ opacity: 0, scale: 0.94 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.92 }}
                      className="rounded-xl bg-forest-ink/45 border border-paper/15 p-4"
                    >
                      <p className="text-[11px] uppercase tracking-wider text-amber font-bold">Trusted Officer Roles</p>
                      <p className="text-base font-bold mt-1">Elected Treasurer</p>
                      <p className="text-xs text-paper/75 mt-0.5">Kilimani Builders Collective (2024–2026)</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="pt-3 border-t border-paper/15 flex flex-wrap items-center justify-between gap-2 text-[11px] text-paper/70">
                <span className="inline-flex items-center gap-1.5"><Lock className="w-3.5 h-3.5 text-amber" /> Non-custodial standing summary · Private welfare excluded</span>
                <span className="font-mono">EAT VERIFIED SAMPLE</span>
              </div>
            </div>
          </div>

          {/* Active & Revoked Shares Table */}
          <div className="mc-card rounded-2xl p-5 space-y-3">
            <h3 className="font-serif text-xl font-semibold text-forest-ink">Issued Passport Shares</h3>
            <div className="space-y-2.5">
              {state.passportShares.map((share) => (
                <div
                  key={share.id}
                  className="p-3.5 rounded-xl bg-ivory border border-forest/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-forest-ink">{share.recipient}</span>
                      <StatusBadge tone={share.status === 'Active' ? 'approved' : 'neutral'}>{share.status}</StatusBadge>
                    </div>
                    <p className="text-xs text-forest-ink/70">{share.purpose}</p>
                    <p className="text-[11px] font-mono text-forest-ink/60">
                      Token: {share.tokenCode} · Expires {share.expiresAt} · Fields: {share.categories.join(', ')}
                    </p>
                  </div>
                  {share.status === 'Active' && (
                    <button
                      onClick={() => revokePassportShare(share.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-status-danger-bg text-status-danger-ink text-xs font-bold hover:opacity-85 self-start sm:self-center cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Revoke
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </PageMotionShell>
  );
}

