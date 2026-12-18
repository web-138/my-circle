# REMEDIATION PROGRESS — MyCircle Phase 2

| Finding | Status | Branch | PR | Tests | Evidence |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **F-001** (Unauthenticated M-Pesa callback) | **VERIFIED** | `fix/mgr-financial-integrity` | Pending | `merry-go-round.service.spec.ts` | HMAC-SHA256 `timingSafeEqual` in `verifyMpesaCallbackSignature` |
| **F-002** (Missing MGR group/role auth) | **VERIFIED** | `fix/mgr-financial-integrity` | Pending | `merry-go-round.service.spec.ts` | `assertGroupMember` enforced on eligibility, request, approve |
| **F-003** (Client-controlled `feeAmountMinor`) | **VERIFIED** | `fix/mgr-financial-integrity` | Pending | `tsc --noEmit` | Removed `feeAmountMinor` from `requestPayout` body; server-computed |
| **F-004** (Unused `MgrLedgerService`) | **VERIFIED** | `fix/mgr-financial-integrity` | Pending | `merry-go-round.service.spec.ts` | `ledger.postTransaction(..., tx)` wired into callback & payout approval |
| **F-005** (Non-atomic financial mutations) | **VERIFIED** | `fix/mgr-financial-integrity` | Pending | `merry-go-round.service.spec.ts` | Wrapped `processMpesaCallback`, `requestPayout`, `approvePayout` in `$transaction` |
| **F-006** (Mock `MgrWorkspaceView.tsx`) | **VERIFIED** | `fix/mgr-financial-integrity` | Pending | `vite build` | Wired to `nestJsClient` `/mgr/*` endpoints |
| **F-007** (Mock Unified Messaging) | **VERIFIED** | `fix/unified-messaging` | Pending | `messaging.service.spec.ts` | Prisma models + `MessagingController`/`Service` + `UnifiedInboxWorkspace` wired |
| **F-008** (Missing `UpdateOnboardingDto` validation) | **VERIFIED** | `fix/discover-onboarding-guest-qa` | Pending | `tsc --noEmit` | Added `class-validator` decorators to `UpdateOnboardingDto` |
| **F-009** (Static Discover Feed & Reels) | **IN PROGRESS** | `fix/discover-onboarding-guest-qa` | Pending | `vite build` | Backend feed/video endpoints still pending external media infra |
| **F-010** (Shallow Playwright E2E tests) | **IN PROGRESS** | `fix/discover-onboarding-guest-qa` | Pending | — | Requires `E2E_USER_PASSWORD` + running server |
| **F-011** (`guestMode` truthiness & `localStorage`) | **VERIFIED** | `fix/discover-onboarding-guest-qa` | Pending | `vite build` | Fixed `guestMode !== 'off'` in `PublicExplore.tsx` & cleared `guestLikes`/`guestSaves` on sign-out |
| **F-012** (Dead legacy inbox markup) | **VERIFIED** | `fix/unified-messaging` | Pending | `vite build` | Removed `<div className="hidden">` block in `MemberCommunityViews.tsx` |
