import React, { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  Coins,
  Plus,
  RefreshCw,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PageMotionShell } from '../../components/ui/MotionPrimitives';
import { EmptyState, ErrorState, formatKES, LoadingState, StatusBadge } from '../../components/ui/Primitives';
import { createNestJsApiClient } from '../../services/repositories/nestJsClient';

interface MgrGroupDto {
  id: string;
  name: string;
  description: string;
  memberLimit: number;
  contributionAmountMinor: number;
  frequency: string;
  thresholdPercentage: number;
  status: string;
  members?: Array<{ id: string; userId: string; displayName: string; role: string; membershipStatus: string }>;
  rotations?: Array<{
    id: string;
    cycles?: Array<{
      id: string;
      cycleNumber: number;
      targetAmountMinor: number;
      status: string;
    }>;
  }>;
}

export function MgrWorkspaceView() {
  const { state, pushToast, isWriteBlocked, apiUser, openCircleWorkspace } = useApp();

  const [groups, setGroups] = useState<MgrGroupDto[]>([]);
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);
  const [selectedCycleId, setSelectedCycleId] = useState<string | null>(null);
  const [obligations, setObligations] = useState<any[]>([]);
  const [payouts, setPayouts] = useState<any[]>([]);
  const [contributionAmountKes, setContributionAmountKes] = useState('');
  const [eligibility, setEligibility] = useState<{
    targetAmountMinor: number;
    thresholdPercentage: number;
    thresholdAmountMinor: number;
    confirmedEligibleMinor: number;
    eligible: boolean;
    grossPayoutBasisMinor: number;
    shortfallMinor: number;
  } | null>(null);
  const [eligibilityLoading, setEligibilityLoading] = useState(false);
  const [eligibilityError, setEligibilityError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupDesc, setNewGroupDesc] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [lastPayoutId, setLastPayoutId] = useState<string | null>(null);

  const loadGroups = useCallback(async () => {
    const client = createNestJsApiClient();
    if (!client || !apiUser) {
      setGroups([]);
      setError(
        !client
          ? 'Backend API is not configured. Configure the API before loading Merry-Go-Round groups.'
          : 'Sign in to load Merry-Go-Round groups.'
      );
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await client.listMgrGroups();
      setGroups(data);
      setSelectedGroupId((current) =>
        data.some((group) => group.id === current) ? current : data[0]?.id ?? null
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load Merry-Go-Round groups.');
    } finally {
      setLoading(false);
    }
  }, [apiUser]);

  useEffect(() => {
    void loadGroups();
  }, [loadGroups]);

  const activeGroup = groups.find((g) => g.id === selectedGroupId) ?? groups[0] ?? null;
  const cycles = activeGroup?.rotations?.[0]?.cycles ?? [];
  const activeCycle = cycles.find((c) => c.id === selectedCycleId) ?? cycles[0] ?? null;

  useEffect(() => {
    let cancelled = false;
    const client = createNestJsApiClient();
    setEligibility(null);
    setEligibilityError(null);
    if (!activeCycle) {
      setEligibilityLoading(false);
      return () => {
        cancelled = true;
      };
    }
    if (!client) {
      setEligibility(null);
      setEligibilityLoading(false);
      setEligibilityError('Backend API is not configured; payout eligibility is unavailable.');
      return () => {
        cancelled = true;
      };
    }
    setEligibilityLoading(true);
    client
      .getMgrCycleEligibility(activeCycle.id)
      .then((data) => {
        if (!cancelled) setEligibility(data);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setEligibilityError(err instanceof Error ? err.message : 'Failed to load payout eligibility.');
        }
      })
      .finally(() => {
        if (!cancelled) setEligibilityLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activeCycle]);

  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isWriteBlocked) {
      pushToast('Action Blocked', 'Write actions are disabled in your current mode.', 'warning');
      return;
    }
    if (!newGroupName.trim()) return;
    const client = createNestJsApiClient();
    if (!client) {
      pushToast('API Unavailable', 'Backend API is not configured.', 'warning');
      return;
    }
    setSubmitting(true);
    try {
      const created = await client.createMgrGroup({
        name: newGroupName.trim(),
        description: newGroupDesc.trim() || 'Merry-Go-Round savings group',
      });
      setGroups((prev) => [created, ...prev]);
      setSelectedGroupId(created.id);
      setNewGroupName('');
      setNewGroupDesc('');
      setShowCreateForm(false);
      pushToast('MGR Group Created', `${created.name} created with ring-fenced ledger account.`, 'success');
    } catch (err) {
      pushToast('Create Failed', err instanceof Error ? err.message : 'Could not create group.', 'warning');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRequestPayout = async () => {
    if (isWriteBlocked) {
      pushToast('Action Blocked', 'Write actions are disabled in your current mode.', 'warning');
      return;
    }
    if (!activeCycle) return;
    const client = createNestJsApiClient();
    if (!client) {
      pushToast('API Unavailable', 'Backend API is not configured.', 'warning');
      return;
    }
    setSubmitting(true);
    try {
      const res = await client.requestMgrPayout(activeCycle.id, `mgr-payout-${activeCycle.id}-${Date.now()}`);
      setLastPayoutId(res.payout?.id ?? null);
      pushToast('Payout Requested', 'Payout request submitted for dual-control approval.', 'success');
    } catch (err) {
      pushToast('Payout Request Failed', err instanceof Error ? err.message : 'Request rejected.', 'warning');
    } finally {
      setSubmitting(false);
    }
  };

  const handleApprovePayout = async () => {
    if (!lastPayoutId) return;
    if (isWriteBlocked) {
      pushToast('Action Blocked', 'Write actions are disabled in your current mode.', 'warning');
      return;
    }
    const client = createNestJsApiClient();
    if (!client) {
      pushToast('API Unavailable', 'Backend API is not configured.', 'warning');
      return;
    }
    setSubmitting(true);
    try {
      await client.approveMgrPayout(lastPayoutId, 'Approved via MGR Workspace');
      pushToast('Payout Approved', 'Dual-control approval recorded in double-entry ledger.', 'success');
    } catch (err) {
      pushToast('Approval Failed', err instanceof Error ? err.message : 'Approval rejected.', 'warning');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageMotionShell motionKey="mgr-workspace" className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-forest-ink">Merry-Go-Round (Personal Overview)</h1>
          <p className="text-sm text-forest-ink/70">
            Member-owned view of your MGR rotations, obligations, and payout turns. Authoritative cycle schedules and officer disbursements are governed within each Circle&apos;s Money &amp; MGR workspace.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {state.activeCircleId && (
            <button
              type="button"
              onClick={() => openCircleWorkspace(state.activeCircleId, 'money')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-forest/20 bg-paper px-3 py-2 text-sm font-semibold text-forest hover:bg-ivory cursor-pointer"
            >
              Open Circle Money &amp; MGR
            </button>
          )}
          <button
            type="button"
            onClick={() => void loadGroups()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-forest/20 bg-paper px-3 py-2 text-sm font-semibold text-forest-ink hover:bg-ivory"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh
          </button>
          <button
            type="button"
            onClick={() => setShowCreateForm((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-forest px-4 py-2 text-sm font-semibold text-paper hover:bg-forest-mid disabled:opacity-50"
            disabled={isWriteBlocked}
          >
            <Plus className="h-4 w-4" />
            New MGR Group
          </button>
        </div>
      </div>

      {showCreateForm && (
        <form
          onSubmit={handleCreateGroup}
          className="mc-card rounded-2xl p-5 space-y-4"
        >
          <h2 className="font-serif text-xl font-semibold text-forest-ink">Create Merry-Go-Round Group</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="mgr-group-name" className="text-xs font-semibold text-forest-ink/70">
                Group name *
              </label>
              <input
                id="mgr-group-name"
                type="text"
                required
                value={newGroupName}
                onChange={(e) => setNewGroupName(e.target.value)}
                placeholder="e.g. Kilimani Savings Circle"
                className="w-full rounded-xl border border-forest/20 bg-ivory px-3 py-2.5 text-sm text-forest-ink"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="mgr-group-description" className="text-xs font-semibold text-forest-ink/70">
                Description
              </label>
              <input
                id="mgr-group-description"
                type="text"
                value={newGroupDesc}
                onChange={(e) => setNewGroupDesc(e.target.value)}
                placeholder="Description"
                className="w-full rounded-xl border border-forest/20 bg-ivory px-3 py-2.5 text-sm text-forest-ink"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowCreateForm(false)}
              className="rounded-xl border border-forest/20 px-3 py-2 text-sm font-semibold text-forest-ink"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || isWriteBlocked}
              className="rounded-xl bg-forest px-4 py-2 text-sm font-semibold text-paper disabled:opacity-50"
            >
              {submitting ? 'Creating...' : 'Create Group'}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <LoadingState label="Loading Merry-Go-Round groups from ledger..." />
      ) : error ? (
        <ErrorState description={error} onRetry={() => void loadGroups()} />
      ) : !activeGroup ? (
        <EmptyState
          title="No Merry-Go-Round groups found"
          description="Create a new MGR group to provision a ring-fenced pool."
          icon={Users}
          action={
            <button
              type="button"
              onClick={() => setShowCreateForm(true)}
              disabled={isWriteBlocked}
              className="rounded-xl bg-forest px-4 py-2 text-sm font-semibold text-paper hover:bg-forest-mid disabled:opacity-50"
            >
              Create MGR Group
            </button>
          }
        />
      ) : (
        <div className="space-y-6">
          {groups.length > 1 && (
            <div className="max-w-md space-y-1.5">
              <label htmlFor="mgr-group-select" className="text-xs font-semibold uppercase tracking-wide text-forest-ink/65">
                Merry-Go-Round group
              </label>
              <select
                id="mgr-group-select"
                value={activeGroup.id}
                onChange={(event) => {
                  setSelectedGroupId(event.target.value);
                  setLastPayoutId(null);
                }}
                className="w-full rounded-xl border border-forest/20 bg-paper px-3 py-2.5 text-sm text-forest-ink"
              >
                {groups.map((group) => (
                  <option key={group.id} value={group.id}>{group.name}</option>
                ))}
              </select>
            </div>
          )}
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="mc-card rounded-2xl p-4">
              <div className="flex items-center justify-between text-xs text-forest-ink/60">
                <span>Active Group</span>
                <StatusBadge>{activeGroup.status}</StatusBadge>
              </div>
              <p className="mt-2 text-lg font-bold text-forest-ink">{activeGroup.name}</p>
              <p className="text-xs text-forest-ink/65">
                {activeGroup.members?.length ?? 0} / {activeGroup.memberLimit} members ·{' '}
                {formatKES(Math.round(activeGroup.contributionAmountMinor / 100))} / {activeGroup.frequency}
              </p>
            </div>

            <div className="mc-card rounded-2xl p-4">
              <div className="flex items-center justify-between text-xs text-forest-ink/60">
                <span>Confirmed Cycle Pool</span>
                <Coins className="h-4 w-4 text-status-approved-ink" />
              </div>
              <p className="mt-2 text-lg font-bold text-forest-ink">
                {eligibilityLoading
                  ? 'Loading...'
                  : eligibility
                    ? formatKES(Math.round(eligibility.confirmedEligibleMinor / 100))
                    : activeCycle
                      ? 'Unavailable'
                      : 'No active cycle'}
              </p>
              <p className="text-xs text-forest-ink/65">
                Threshold: {activeGroup.thresholdPercentage}%
              </p>
              {eligibilityError && (
                <p role="alert" className="mt-2 text-xs text-status-danger-ink">{eligibilityError}</p>
              )}
            </div>

            <div className="mc-card rounded-2xl p-4">
              <div className="flex items-center justify-between text-xs text-forest-ink/60">
                <span>Dual-Control Payout</span>
                <ShieldCheck className="h-4 w-4 text-amber-ink" />
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={!activeCycle || submitting || isWriteBlocked || !eligibility?.eligible}
                  onClick={() => void handleRequestPayout()}
                  className="rounded-xl bg-forest px-3 py-2 text-xs font-semibold text-paper disabled:opacity-50"
                >
                  Request Payout
                </button>
                {lastPayoutId && (
                  <button
                    type="button"
                    disabled={submitting || isWriteBlocked}
                    onClick={() => void handleApprovePayout()}
                    className="inline-flex items-center gap-1 rounded-xl bg-amber px-3 py-2 text-xs font-semibold text-forest-ink disabled:opacity-50"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Approve Payout
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </PageMotionShell>
  );
}
