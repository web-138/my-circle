import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Coins,
  Plus,
  RefreshCw,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PageMotionShell } from '../../components/ui/MotionPrimitives';
import { formatKES, StatusBadge } from '../../components/ui/Primitives';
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
  const { pushToast, isWriteBlocked, apiUser } = useApp();

  const [groups, setGroups] = useState<MgrGroupDto[]>([]);
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);
  const [eligibility, setEligibility] = useState<{
    targetAmountMinor: number;
    thresholdPercentage: number;
    thresholdAmountMinor: number;
    confirmedEligibleMinor: number;
    eligible: boolean;
    grossPayoutBasisMinor: number;
    shortfallMinor: number;
  } | null>(null);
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
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await client.listMgrGroups();
      setGroups(data);
      if (data.length > 0 && !selectedGroupId) {
        setSelectedGroupId(data[0].id);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load Merry-Go-Round groups.');
    } finally {
      setLoading(false);
    }
  }, [apiUser, selectedGroupId]);

  useEffect(() => {
    void loadGroups();
  }, [loadGroups]);

  const activeGroup = groups.find((g) => g.id === selectedGroupId) ?? groups[0] ?? null;
  const activeCycle = activeGroup?.rotations?.[0]?.cycles?.[0] ?? null;

  useEffect(() => {
    const client = createNestJsApiClient();
    if (!client || !activeCycle) {
      setEligibility(null);
      return;
    }
    client
      .getMgrCycleEligibility(activeCycle.id)
      .then(setEligibility)
      .catch(() => setEligibility(null));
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
    if (!activeCycle) return;
    const client = createNestJsApiClient();
    if (!client) return;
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
    const client = createNestJsApiClient();
    if (!client) return;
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
          <h1 className="text-2xl font-bold text-slate-900">Merry-Go-Round Workspace</h1>
          <p className="text-sm text-slate-600">
            Ring-fenced double-entry ledger, M-Pesa reconciliation, and dual-control payouts.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void loadGroups()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh
          </button>
          <button
            type="button"
            onClick={() => setShowCreateForm((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            <Plus className="h-4 w-4" />
            New MGR Group
          </button>
        </div>
      </div>

      {showCreateForm && (
        <form
          onSubmit={handleCreateGroup}
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4"
        >
          <h2 className="text-base font-semibold text-slate-900">Create Merry-Go-Round Group</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <input
              type="text"
              required
              value={newGroupName}
              onChange={(e) => setNewGroupName(e.target.value)}
              placeholder="Group name (e.g. Kilimani Savings Circle)"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="text"
              value={newGroupDesc}
              onChange={(e) => setNewGroupDesc(e.target.value)}
              placeholder="Description"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowCreateForm(false)}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-emerald-600 px-4 py-1.5 text-sm font-semibold text-white disabled:opacity-50"
            >
              {submitting ? 'Creating...' : 'Create Group'}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Loading Merry-Go-Round groups from ledger...
        </div>
      ) : error ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700 flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      ) : !activeGroup ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center space-y-2">
          <Users className="mx-auto h-8 w-8 text-slate-400" />
          <p className="text-sm font-medium text-slate-800">No Merry-Go-Round groups found</p>
          <p className="text-xs text-slate-500">Create a new MGR group to provision a ring-fenced pool.</p>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Active Group</span>
                <StatusBadge>{activeGroup.status}</StatusBadge>
              </div>
              <p className="mt-2 text-lg font-bold text-slate-900">{activeGroup.name}</p>
              <p className="text-xs text-slate-500">
                {activeGroup.members?.length ?? 0} / {activeGroup.memberLimit} members ·{' '}
                {formatKES(Math.round(activeGroup.contributionAmountMinor / 100))} / {activeGroup.frequency}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Confirmed Cycle Pool</span>
                <Coins className="h-4 w-4 text-emerald-600" />
              </div>
              <p className="mt-2 text-lg font-bold text-slate-900">
                {eligibility ? formatKES(Math.round(eligibility.confirmedEligibleMinor / 100)) : 'KES 0'}
              </p>
              <p className="text-xs text-slate-500">
                Threshold: {activeGroup.thresholdPercentage}%
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Dual-Control Payout</span>
                <ShieldCheck className="h-4 w-4 text-indigo-600" />
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={!activeCycle || submitting || !eligibility?.eligible}
                  onClick={() => void handleRequestPayout()}
                  className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
                >
                  Request Payout
                </button>
                {lastPayoutId && (
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => void handleApprovePayout()}
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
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
