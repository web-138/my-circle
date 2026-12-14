/**
 * Demo Persistence & Backward-Compatible Migration Repository
 *
 * ARCHITECTURE & SECURITY BOUNDARY:
 * - This module encapsulates browser-local persistence (`localStorage`) for the
 *   MyCircle interactive demonstration ONLY.
 * - Static datasets (`seedData.ts`, `publicExpData.ts`) are Reference & Demonstration Data,
 *   never authoritative records.
 * - Authoritative financial and governance records require independently verified
 *   server-side persistence, authenticated sessions, and external reconciliation.
 * - Migration safety: preserves all existing `mycircle_unified_demo_v1` user data
 *   while safely initializing newly introduced fields (`schemaVersion`, `governanceAuditLog`).
 */

import { AppState } from '../types/mycircle';
import { createInitialAppState } from '../data/seedData';

export const DEMO_STORAGE_KEY = 'mycircle_unified_demo_v1';
export const CURRENT_DEMO_SCHEMA_VERSION = 4;

export function detectSystemReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

/**
 * Safely hydrates a raw JSON string from `localStorage`, preserving all legacy
 * `mycircle_unified_demo_v1` (v1/v2/v3) records while cleanly backfilling new
 * v4 schema fields and resetting transient presentation flags.
 */
export function hydrateAppState(rawJson: string | null, systemPrefersReducedMotion = false): AppState {
  const baseline = createInitialAppState();
  baseline.schemaVersion = CURRENT_DEMO_SCHEMA_VERSION;
  baseline.reducedMotion = systemPrefersReducedMotion;

  if (!rawJson) {
    return baseline;
  }

  try {
    const parsed = JSON.parse(rawJson) as Partial<AppState> | null;
    if (!parsed || typeof parsed !== 'object') {
      return baseline;
    }

    // Preserve user's explicit reducedMotion boolean if present; otherwise inherit OS preference
    const reducedMotion =
      typeof parsed.reducedMotion === 'boolean' ? parsed.reducedMotion : systemPrefersReducedMotion;

    // Deep-merge nested privacy settings so newly added flags never become undefined
    const mergedPrivacy = {
      ...baseline.privacy,
      ...(parsed.privacy ?? {}),
      passportCategories: {
        ...baseline.privacy.passportCategories,
        ...(parsed.privacy?.passportCategories ?? {}),
      },
    };

    // Deep-merge ruleSets per circle so existing custom rule versions survive
    const mergedRuleSets = {
      ...baseline.ruleSets,
      ...(parsed.ruleSets ?? {}),
    };

    // Backward-compatible backfills for v2 & v3 fields
    const governanceAuditLog = Array.isArray(parsed.governanceAuditLog)
      ? parsed.governanceAuditLog
      : baseline.governanceAuditLog;

    const circleInviteCodes = Array.isArray(parsed.circleInviteCodes)
      ? parsed.circleInviteCodes
      : baseline.circleInviteCodes;

    const circleMemberRoles =
      parsed.circleMemberRoles && typeof parsed.circleMemberRoles === 'object'
        ? parsed.circleMemberRoles
        : baseline.circleMemberRoles;

    const onboardingCompletedIds = Array.isArray(parsed.onboardingCompletedIds)
      ? parsed.onboardingCompletedIds
      : baseline.onboardingCompletedIds;

    const onboardingDismissed =
      typeof parsed.onboardingDismissed === 'boolean'
        ? parsed.onboardingDismissed
        : baseline.onboardingDismissed;

    // Backward-compatible backfills for v4 fields
    const simulatedAuth =
      parsed.simulatedAuth && typeof parsed.simulatedAuth === 'object'
        ? { ...baseline.simulatedAuth, ...parsed.simulatedAuth }
        : baseline.simulatedAuth;

    const kycRecords =
      parsed.kycRecords && typeof parsed.kycRecords === 'object'
        ? { ...baseline.kycRecords, ...parsed.kycRecords }
        : baseline.kycRecords;

    const statementMatchRows = Array.isArray(parsed.statementMatchRows)
      ? parsed.statementMatchRows
      : baseline.statementMatchRows;

    const constitutions =
      parsed.constitutions && typeof parsed.constitutions === 'object'
        ? { ...baseline.constitutions, ...parsed.constitutions }
        : baseline.constitutions;

    const dispatchedNotices = Array.isArray(parsed.dispatchedNotices)
      ? parsed.dispatchedNotices
      : baseline.dispatchedNotices;

    const mediationDossiers = Array.isArray(parsed.mediationDossiers)
      ? parsed.mediationDossiers
      : baseline.mediationDossiers;

    const processedOperationIds =
      parsed.processedOperationIds && typeof parsed.processedOperationIds === 'object'
        ? parsed.processedOperationIds
        : baseline.processedOperationIds;

    return {
      ...baseline,
      ...parsed,
      schemaVersion: CURRENT_DEMO_SCHEMA_VERSION,
      reducedMotion,
      privacy: mergedPrivacy,
      ruleSets: mergedRuleSets,
      governanceAuditLog,
      circleInviteCodes,
      circleMemberRoles,
      onboardingCompletedIds,
      onboardingDismissed,
      simulatedAuth,
      kycRecords,
      statementMatchRows,
      constitutions,
      dispatchedNotices,
      mediationDossiers,
      processedOperationIds,
      // Always reset ephemeral presentation overlays on hydration
      searchOpen: false,
      coverageDrawerOpen: false,
    };
  } catch {
    return baseline;
  }
}

export function loadDemoState(): AppState {
  const prefersReduced = detectSystemReducedMotion();
  if (typeof window === 'undefined') {
    return hydrateAppState(null, prefersReduced);
  }
  try {
    const raw = window.localStorage.getItem(DEMO_STORAGE_KEY);
    return hydrateAppState(raw, prefersReduced);
  } catch {
    return hydrateAppState(null, prefersReduced);
  }
}

export function saveDemoState(state: AppState): void {
  if (typeof window === 'undefined') return;
  try {
    // Strip ephemeral overlay flags before writing to local storage
    const persistable: AppState = {
      ...state,
      schemaVersion: CURRENT_DEMO_SCHEMA_VERSION,
      searchOpen: false,
      coverageDrawerOpen: false,
    };
    window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(persistable));
  } catch {
    // Ignore storage quota / private-browsing errors cleanly
  }
}

export function clearDemoState(): AppState {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(DEMO_STORAGE_KEY);
    } catch {
      // Ignore
    }
  }
  return hydrateAppState(null, detectSystemReducedMotion());
}
