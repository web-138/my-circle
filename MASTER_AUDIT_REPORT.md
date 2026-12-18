# MASTER AUDIT REPORT — MyCircle Post-Merge Engineering Audit

**Audit Date:** 2026-12-18  
**Repository:** `web-138/mycircle`  
**Audited Baseline:** `origin/main` (`8dfeffe`, 14 commits ahead of local `main` at `2d1417a`)  
**PRs Audited:** #7, #8, #9, #10, #11, #12  

---

## 1. Executive Summary

An independent, evidence-based technical audit was conducted across all six recently merged pull requests (#7–#12) in `web-138/mycircle`.

**Key Takeaway:** While all six PRs compile cleanly (`tsc --noEmit`, `vite build`, and 14/14 backend Jest suites pass), **none of the six PRs are production-ready without remediation**. Specifically:
- **PR #10 (Merry-Go-Round v1 Foundation)** has **Critical** security and financial integrity defects: an unauthenticated `POST /payments/mpesa/callback` webhook, missing group/role authorization on payout requests and approvals, client-controlled `feeAmountMinor` (allowing negative-fee payout inflation), and an unused `MgrLedgerService` (no double-entry ledger postings are actually recorded).
- **PR #8 (Discover Feed)** and **PR #12 (Unified Messaging)** are **frontend-only mock implementations** with no backend APIs, database persistence, or real-time transport.
- **PR #11 (Progressive Onboarding)** has functional frontend/backend persistence, but lacks DTO validation (`class-validator`) on `PATCH /users/me/onboarding`.
- **PR #7 (Onboarding Tours & QA Harness)** is well-gated for production (`import.meta.env.DEV` + CI bundle grep), but its 6 role-journey Playwright tests are shallow (checking only drawer/heading visibility) and skipped unless `E2E_USER_PASSWORD` is provided.
- **PR #9 (Guest Mode)** enforces client-side read-only/interactive boundaries and transitions `guestSaves` on login, but leaves stale `localStorage` keys behind and has a minor truthiness bug (`if (guestMode)` when `guestMode === 'off'`).

---

## 2. Repository Baseline

- **Architecture:** Monorepo with NestJS + Prisma + PostgreSQL backend (`src/`) and React 19 + Vite + Tailwind CSS + Firebase Auth frontend (`web/`).
- **Git State:** Local `main` (`2d1417a`) is 14 commits behind `origin/main` (`8dfeffe`). All audit checks were executed against an extracted `origin/main` snapshot (`/tmp/mycircle-audit`) to preserve the working tree.
- **Build & Test Baseline (on `origin/main`):**
  - Backend `tsc --noEmit`: **PASS**
  - Backend `jest`: **PASS** (14 suites, 48 tests)
  - Frontend `tsc --noEmit`: **PASS**
  - Frontend `vite build`: **PASS** (3.97s; `dist/index.html` + assets)
  - Playwright E2E (`@playwright/test` ^1.52.0): **NOT EXECUTED** (not installed in local `node_modules`; 6/7 specs require `E2E_USER_PASSWORD` + running server).

---

## 3. PR Validation Matrix

| PR | Feature | Functional | Security | Tests | Integration | Overall Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **#7** | Role-Based Onboarding Tours & QA Harness | PASS | PASS | PASS WITH WARNINGS | PASS | **PASS WITH WARNINGS** |
| **#8** | Unified Mixed Discover Feed | PARTIAL | PASS | NOT VERIFIED | PASS WITH WARNINGS | **PARTIAL** |
| **#9** | Guest Mode | PASS WITH WARNINGS | PASS | NOT VERIFIED | PASS WITH WARNINGS | **PASS WITH WARNINGS** |
| **#10** | Merry-Go-Round v1 Foundation | PARTIAL | FAIL | PASS WITH WARNINGS | FAIL | **FAIL** |
| **#11** | Progressive User Onboarding | PASS | PASS WITH WARNINGS | NOT VERIFIED | PASS | **PASS WITH WARNINGS** |
| **#12** | Unified Messaging Inbox | PARTIAL | PASS WITH WARNINGS | NOT VERIFIED | PARTIAL | **PARTIAL** |

---

## 4. PR-by-PR Assessments

1. **PR #7 — Role-Based Onboarding Tours & QA Harness (`4c8225e`) — `PASS WITH WARNINGS`**
   - *Delivered:* `OnboardingTourDrawer.tsx`, `DevToolsGate.tsx`, `DevArchitectureInspector.tsx`, Playwright config + 3 E2E spec files, `.github/workflows/e2e.yml`.
   - *Assessment:* Dev inspector is properly stripped from production builds. Role tours resolve `apiUser.memberships` and persist in `localStorage`. E2E tests are shallow and skip without `E2E_USER_PASSWORD`.

2. **PR #8 — Unified Mixed Discover Feed (`69d0978`) — `PARTIAL`**
   - *Delivered:* `MixedDiscoverFeedSection.tsx`, `DiscoverFeedModals.tsx`, `discoverFeedData.ts`, `PublicExplore.tsx` integration.
   - *Assessment:* Sponsored content is clearly labeled (`Sponsored` badge) and guest-gated actions trigger `GuestAuthGateModal`. However, Reels are simulated timer-based modals (no `<video>`), and feed items are static mock data interleaved with `listDiscoverableCircles()`.

3. **PR #9 — Guest Mode (`2f4da67`) — `PASS WITH WARNINGS`**
   - *Delivered:* `guestSession.ts`, `GuestModeControls.tsx`, `AppContext.tsx` guest state & transition, `PublicInfoAndAuth.tsx` entry buttons.
   - *Assessment:* Clean separation between `'off'`, `'read-only'`, and `'interactive'` (like/save only). Transitions `guestSaves` into `state.opportunities` on login. Minor issues: `guestLikes`/`guestSaves` not cleared on sign-out, and `PublicExplore.tsx:232` checks `if (guestMode)` instead of `guestMode !== 'off'`.

4. **PR #10 — Merry-Go-Round v1 Foundation (`9f3a66e`) — `FAIL`**
   - *Delivered:* Prisma MGR/Ledger models, `MerryGoRoundController`, `MerryGoRoundService`, `MgrLedgerService`, unit tests, `MgrWorkspaceView.tsx`.
   - *Assessment:* Pure math/invariant helpers (`assertBalancedLedgerEntries`, `calculateCyclePayoutEligibility`, `buildRotationSchedule`) are sound and unit-tested. However, `MgrLedgerService` is **never called** by `MerryGoRoundService`; `POST /payments/mpesa/callback` is **unauthenticated**; `requestPayout`/`approvePayout` lack group/role authorization; `feeAmountMinor` is client-supplied without validation; DB writes lack `$transaction` atomicity; and `MgrWorkspaceView.tsx` is 100% hardcoded mock data.

5. **PR #11 — Progressive User Onboarding (`8dfeffe`) — `PASS WITH WARNINGS`**
   - *Delivered:* `ProgressiveOnboardingStepper.tsx`, `onboardingInterests.ts`, `PATCH /users/me/onboarding`, `AppContext.tsx` hydration.
   - *Assessment:* 2-step flow, skip/resume, and `scoreByInterests()` ranking work end-to-end. Backend `UpdateOnboardingDto` lacks `class-validator` decorators, allowing arbitrary `onboardingStep`, `interestsJson`, and unvalidated `phone`.

6. **PR #12 — Unified Messaging Inbox (`adfa8ef`) — `PARTIAL`**
   - *Delivered:* `UnifiedInboxWorkspace.tsx`, `unifiedMessagingData.ts`, `MemberCommunityViews.tsx` integration.
   - *Assessment:* Rich UI with category filters, search, confidential reveal, block/report toggles, and request accept/decline. However, it is 100% client-side mock state with no backend API, no file upload (metadata only), no mute control, simulated typing/read receipts (`setTimeout`), and dead legacy inbox code left in `MemberCommunityViews.tsx:454-568` (`className="hidden"`).

---

## 5. Findings and Defects

### Critical
- **F-001 (PR #10 | `CONFIRMED`):** Unauthenticated `POST /payments/mpesa/callback` (`src/src/modules/merry-go-round/merry-go-round.controller.ts:57-60`). No signature, secret, or IP allowlist.
- **F-002 (PR #10 | `CONFIRMED`):** Missing group membership & role authorization on `getCyclePayoutEligibility`, `requestPayout`, and `approvePayout` (`merry-go-round.controller.ts:27-55`, `merry-go-round.service.ts:236-270, 352-429`).
- **F-003 (PR #10 | `CONFIRMED`):** Client-controlled `feeAmountMinor` in `requestPayout` (`merry-go-round.controller.ts:37-44`, `merry-go-round.service.ts:356, 385`) allows negative fees to inflate payouts.

### High
- **F-004 (PR #10 | `CONFIRMED`):** `MgrLedgerService` is injected (`merry-go-round.service.ts:150`) but never called; no double-entry ledger postings are created.
- **F-005 (PR #10 | `CONFIRMED`):** Non-atomic M-Pesa callback & payout request mutations (`merry-go-round.service.ts:296-342, 358-397`) lack `prisma.$transaction`.
- **F-006 (PR #10 | `CONFIRMED`):** `MgrWorkspaceView.tsx:25-75` uses hardcoded `INITIAL_OBLIGATIONS` mock data instead of `/mgr/*` APIs.
- **F-007 (PR #12 | `CONFIRMED`):** `UnifiedInboxWorkspace.tsx:49-69` is 100% ephemeral mock data with no backend API, no file upload, and simulated `setTimeout` receipts.

### Medium
- **F-008 (PR #11 | `CONFIRMED`):** `UpdateOnboardingDto` (`identity-and-membership.service.ts:14-22`) lacks `class-validator` decorators.
- **F-009 (PR #8 | `CONFIRMED`):** `DISCOVER_REELS` and `DISCOVER_MIXED_ITEMS` (`discoverFeedData.ts:44-272`) are static mock data; `ReelPlayerModal` uses a `setInterval` timer with no `<video>`.
- **F-010 (PR #7 | `CONFIRMED`):** Playwright role-journey tests (`journeys-governance.spec.ts`, `journeys-finance-welfare.spec.ts`) skip without `E2E_USER_PASSWORD` and only check drawer/heading visibility.

### Low
- **F-011 (PR #9 | `CONFIRMED`):** `PublicExplore.tsx:232` checks `if (guestMode)` (truthy for `'off'`), and `guestLikes`/`guestSaves` are not cleared on sign-out (`AppContext.tsx:873-875`).
- **F-012 (PR #12 | `CONFIRMED`):** Dead legacy inbox markup left in `MemberCommunityViews.tsx:454-568` (`className="hidden"`).

---

## 6. Remediation Roadmap

- **P0 (Critical Blockers):**
  1. Secure `POST /payments/mpesa/callback` with webhook signature/secret/IP verification (`F-001`).
  2. Enforce group membership & officer role checks on all MGR endpoints (`F-002`).
  3. Validate `feeAmountMinor` server-side and wrap MGR mutations in `prisma.$transaction` (`F-003`, `F-005`).
  4. Wire `MgrLedgerService.postTransaction()` into MGR contribution and payout flows (`F-004`).
- **P1 (High):**
  5. Connect `MgrWorkspaceView.tsx` to `/mgr/*` backend APIs (`F-006`).
  6. Implement backend messaging, attachment upload, and moderation APIs for `UnifiedInboxWorkspace.tsx` (`F-007`).
- **P2 (Medium):**
  7. Add `class-validator` decorators to `UpdateOnboardingDto` (`F-008`).
  8. Back Discover Feed & Reels with backend endpoints and real `<video>` playback (`F-009`).
  9. Expand Playwright E2E role-journey tests to exercise real workflows (`F-010`).
- **P3 (Low):**
  10. Fix `guestMode !== 'off'` check and clear guest `localStorage` on sign-out (`F-011`).
  11. Remove dead legacy inbox markup in `MemberCommunityViews.tsx` (`F-012`).
