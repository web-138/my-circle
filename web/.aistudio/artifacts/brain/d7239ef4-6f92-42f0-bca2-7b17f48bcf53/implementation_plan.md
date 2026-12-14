# MyCircle Frontend Mock Completion & Backend Handoff Specification (Revised)

Complete all remaining MyCircle roadmap workflows as fully interactive, strictly frontend-only demonstrations powered by a **React-independent, asynchronous-ready Typed Repository Layer**, preserving the warm Ivory & Forest editorial identity and all existing `mycircle_unified_demo_v1` saved data while delivering an authoritative engineering handoff specification for the incoming backend team.

## User Review & Critical Decisions

> [!IMPORTANT]
> **Frontend Validation Phase — Not a Production Readiness Claim**: This phase completes and validates the end-to-end frontend product experience with zero live Firebase provisioning, zero external API calls, and zero cloud billing. Every screen remains an explicitly labeled demonstration backed by browser-local mock adapters until the backend team completes wiring and independent security verification.

- **Confirmed Decision 1 — Hosting & Commercial Boundary Clarification**: Firebase Spark + Vercel Hobby is documented strictly as a **zero-cost non-commercial prototype and internal pilot tier**. Because **Vercel Hobby is restricted to personal, non-commercial use**, the handoff blueprint specifies compliant commercial deployment alternatives prior to public commercial launch (**Vercel Pro**, **Cloudflare Pages + Workers**, or **Firebase Hosting + Cloud Run** on Blaze), alongside explicit Spark quota exhaustion behavior, monitoring, recovery, and Blaze upgrade approval gates.
- **Confirmed Decision 2 — Simulated Auth & Synthetic Kenyan KYC Only**: All authentication flows (Email/Password, Google Sign-In, Passkey preview) are explicitly labeled as **Simulated Demo Auth** with real WebAuthn Passkey cryptography designated as backend work. KYC uses **fictional Kenyan identity records only**, never collects or persists real ID documents, selfies, or biometrics, and explicitly distinguishes **Mock Identity Review** from **Actual Verified Identity**.
- **Confirmed Decision 3 — Three-Stage Financial Reconciliation Integrity**: Client-side M-Pesa / Bank CSV matching strictly separates **(1) Suggested Matches**, **(2) Treasurer-Reviewed Matches**, and **(3) Reconciled Demonstration Records**. Automated matching can never independently mark funds as received; duplicate receipt reconciliation is blocked, and original member declarations plus statement evidence are preserved intact.
- **Confirmed Decision 4 — Constitutional, Notice, AGM & Mediation Integrity**: Draft constitutional edits are strictly separated from formally adopted versions (`GOV-RULE-*-vX.Y`) with full immutable version history; sitting notice lead times are configurable per circle's constitutional/legal framework; AGM Archive exports carry explicit **Non-Authoritative Demonstration Document** watermarks; and simulated External Mediation explicitly disclaims independent accreditation or legal authority.
- **Confirmed Decision 5 — Async-Ready, React-Independent Repository Contracts**: Every domain action flows through strongly typed, `Promise`-based repository interfaces decoupled from React, enforcing consistent structured error responses, stable IDs, duplicate-operation protection, backward-compatible v4 migration, and explicit backend transaction boundaries.
- **Confirmed Decision 6 — Strict 4-Tier Coverage Matrix & Controlled 6-Stage Delivery**: Upgrades the Coverage Matrix to four transparent classifications (**Live & Interactive (Mock)**, **Newly Built & Verified (Mock)**, **Mock UI Ready · Wiring Pending**, **Backend-Only Milestone**), requiring verifiable test/guard evidence for every completed workflow and dividing the handoff console into Demonstrated, Tested, Remaining Wiring, and Independent Security Verification sections.

---

## 1. Overview & Core Concept

- **What It Does**: Delivers a complete, coherent frontend product covering every Member, Circle, and Governance journey—upgrading the prototype from partial feature demos into an end-to-end interactive product specification paired with drop-in backend repository contracts.
- **Target Audience / Persona**:
  - **Product Owners & Stakeholders**: Validating full Kenyan Chama, Investment Club, and Welfare Society workflows end-to-end without cloud setup or PII exposure.
  - **Incoming Backend Wiring Team**: Receiving clean, React-independent TypeScript repository contracts, transaction boundary specifications, hosting/quota governance playbooks, and regression test suites so backend wiring requires zero UI reconstruction.
- **Key Value**: Bridges the gap between UX demonstration and production engineering by eliminating ad-hoc mock logic in UI components and documenting every security, legal, and quota boundary upfront.

---

## 2. User Experience & Visual Design

### Visual Identity & Theme (Preserved Brownfield System)
- **Aesthetic Direction**: Calm Kenyan institutional editorial minimalism—paper-and-ink legibility designed for long-term financial and governance stewardship.
- **Color Palette & 60-30-10 Discipline**:
  - **60% Neutral Canvas**: Warm Ivory (`--color-ivory: #F7F5EF`) and Warm Paper (`--color-paper: #FCFBF8`) with hairline borders (`rgba(23, 76, 60, 0.12)`).
  - **30% Structural Surfaces**: Soft Ivory Warm (`--color-ivory-warm: #EFECE3`), Deep Forest typography (`--color-forest-ink: #0B261E`), single-elevation flat containers separated by whitespace and hairline dividers (no nested card-within-card clutter or thick left accent bars).
  - **10% Accent Budget**: Deep Forest (`--color-forest: #174C3C`) for primary actions and Warm Amber (`--color-amber-ink: #7A5618`) strictly for constitutional notices, pending states, and demonstration boundaries. Semantic states always pair color with explicit text labels.
- **Typography & Tabular Discipline**:
  - Preserves `Newsreader` editorial serif display paired with `Manrope` body and dense workspace grids.
  - Enforces `tabular-nums` / monospace figures across all KES amounts, receipt references, CSV rows, notice lead-time counts, and quota tables.
  - Unboxed inline metadata (`·` separators) for secondary context and single-line controls (`whitespace-nowrap shrink-0`) across all headers, tabs, and action strips.

### Key User Flows (Six Hardened Mock Modules)

1. **Simulated Auth, Passkey Preview & Fictional Kenyan KYC Verification**:
   - *Public Auth* (`/login`, `/register`): Interactive Email/Password, Google Sign-In, and Passkey preview flows explicitly badged **Simulated Demo Auth — Not Live Identity**. Passkey setup explains that real WebAuthn challenge/attestation verification is a backend integration milestone.
   - *Member Identity & KYC Review* (Member Profile): Displays **Mock Identity Review** vs **Actual Verified Identity** separation. Uses pre-configured **fictional Kenyan identity presets only** (e.g., synthetic reference `SYN-KE-••••5821`, fictional county/ward). Explicitly blocks uploading or storing actual ID photos, selfies, or biometric files in the browser. Tracks workflow progression (`Not Submitted` → `Mock Review Pending` → `Mock Review Approved` / `Resubmission Needed`) with officer vetting controls.

2. **Three-Stage M-Pesa Paybill & Bank CSV Statement Matcher**:
   - *Location*: Circle Workspace → **Money & Ledger** → **Statement Matcher** panel (Treasurer persona).
   - *Stage 1 — Client-Side Statement Ingestion & Suggested Matches*: Load sample Kenyan Paybill / Bank CSV batches or paste M-Pesa confirmation lines directly in-browser. Pure parser extracts receipt reference, date, sender mask, and KES amount, producing read-only **Suggested Matches** (`Exact Ref + Amount`, `Amount Variance`, `Unmatched`, or `Duplicate Blocked`) against pending member declarations. Automated parsing NEVER marks funds as received.
   - *Stage 2 — Treasurer Review Queue*: Treasurer explicitly inspects each suggested pairing alongside the preserved original member declaration and raw parsed statement line, toggling **Confirm Match for Reconciliation** or **Flag Discrepancy**.
   - *Stage 3 — Reconciled Demonstration Record*: Treasurer commits only explicitly Treasurer-reviewed rows. Repository guard blocks any duplicate receipt code already reconciled in the circle ledger, preserves the original declaration plus attached statement evidence line, promotes status to `Sample Reconciled`, and writes a local audit entry.

3. **Clause-by-Clause Constitution Builder & Legal Template Studio**:
   - *Location*: Governance Suite → **Governance Admin** → **Constitution Studio** tab.
   - *Flow*: Choose Kenyan baseline templates (*Chama & Table Banking*, *Land & Investment Club*, *Welfare Solidarity Society*). Strictly separates **Active Formally Adopted Constitution** (`GOV-RULE-*-vX.Y`, read-only immutable archive) from **Working Draft Revisions** (editable articles, new clause additions, and configurable constitutional sitting notice period—e.g. 7, 14, or 21 days aligned to the circle's charter or Kenya Societies/Cooperative framework). Side-by-side redline highlights exact clause diffs before Chair/Admin clicks **Formally Adopt New Version**, preserving every historical version in an inspectable immutable version archive.

4. **Browser-Generated AGM Archive Pack Studio (Demonstration Export)**:
   - *Location*: Governance Suite → **Minutes** & **Decisions** → **AGM Archive Pack** studio.
   - *Flow*: Select a sitting or fiscal period and toggle statutory exhibits (13-Section Locked Minutes, Roll Call & Quorum Record, Non-Custodial Reconciled Ledger Summary, Passed Resolutions & Evidence Register, Adopted Constitution Snapshot). Renders a clean print-ready institutional dossier clearly watermarked **NON-AUTHORITATIVE DEMONSTRATION DOCUMENT — NOT AN OFFICIAL FILING**, supporting native browser **Print / Save PDF** (`@media print` styling) and **Download JSON Archive Pack** with deterministic integrity checksum preview.

5. **Configurable EAT Sitting Notices Composer & External Neutral Mediation Portal**:
   - *Sitting Notices Composer* (Governance Suite → **Meetings**): Reads the circle's configured constitutional notice lead time (e.g., 14 days default, editable in Constitution Studio) and flags whether a selected sitting meets its constitutional notice threshold. Generates English or Kiswahili formatted EAT notices (Ordinary Sitting Notice, RSVP Reminder, Redacted Confidential Welfare Alert) with working **Copy SMS**, **WhatsApp Share Preview**, and **Email Draft (`mailto:`)** dispatch actions plus a persisted mock dispatch log.
   - *External Neutral Mediation Portal* (Circle Workspace → **Disputes**): Toggleable **Simulated Neutral Mediator View** displaying anonymized case packets (`Case MED-2026-XX`, redacted `Party A / Party B` identifiers), linked constitutional articles, voluntary mediation checklist, mediator notes, and stage progression (`Intake` → `Voluntary Mediation` → `Neutral Review` → `Closed / Settled`). Carries a persistent boundary notice stating that simulated mediation does **not** confer independent accreditation, statutory arbitration standing, or legal authority.

6. **4-Tier Coverage Matrix & Backend Handoff Console (Inside Coverage Drawer)**:
   - *Location*: Top Demo Bar → **Coverage & Gaps** drawer (two top tabs: **Platform Coverage Matrix** and **Backend Wiring & Hosting Handoff**).
   - *Matrix Tab*: Classifies every platform capability strictly into **Live & Interactive (Mock)**, **Newly Built & Verified (Mock)**, **Mock UI Ready · Wiring Pending**, or **Backend-Only Milestone**, requiring explicit Verification Evidence cards for every completed workflow.
   - *Backend Handoff Tab*: Organized into four explicit accountability sections for the incoming engineering team:
     1. **What Has Been Demonstrated** (complete interactive mock scope & repository adapter map).
     2. **What Has Been Tested** (automated guard, idempotency, reconciliation, constitutional versioning, and v4 migration test ledger).
     3. **What Remains to Be Wired** (Firebase Auth, Firestore collections & security rules, Vercel Serverless API routes, external gateways).
     4. **Hosting Governance, Spark Quotas & Independent Security Verification** (Vercel Hobby non-commercial restriction + commercial alternatives; Firebase Spark daily hard caps, failure/recovery behavior, monitoring, and Blaze upgrade approval checklist; external security audit & penetration testing prerequisites).

---

## 3. Key Product Decisions & Trade-Offs

- **Decision 1 — Hosting & Quota Governance (Non-Commercial Prototype vs. Commercial Launch)**
  - *Chosen Approach*: Use **Firebase Spark ($0/mo)** + **Vercel Hobby ($0/mo)** strictly for internal demos, stakeholder walkthroughs, and non-commercial pilot validation. Document mandatory commercial migration before public commercial launch (**Vercel Pro** or **Cloudflare Pages + Workers** for hosting, paired with **Firebase Blaze + GCP Budget Alerts** when automated webhooks, SMS gateways, or high-concurrency traffic begin).
  - *Quota Exhaustion & Recovery Policy*: Spark enforces hard daily caps (`50K` Firestore reads, `20K` writes, `1 GiB` storage, `0` Cloud Functions) that fail closed (`RESOURCE_EXHAUSTED`) until midnight Pacific reset without surprise bills. The handoff spec documents paginated queries to stay inside read budgets, read-only degraded UI fallback on quota exhaustion, daily console usage monitoring at 70%/90% thresholds, and mandatory Founder + Finance approval with hard GCP billing alerts prior to any Blaze upgrade.
  - *Why*: Prevents accidental Vercel Terms of Service violations on commercial launch and eliminates unexpected cloud billing shocks.

- **Decision 2 — React-Independent Asynchronous Repository Architecture**
  - *Chosen Approach*: Build a framework-agnostic TypeScript repository contract layer returning `Promise<RepoResult<T>>` with standardized error codes (`UNAUTHORIZED`, `DUPLICATE_OPERATION`, `INVALID_TRANSITION`, `VALIDATION_ERROR`, `STORAGE_CONFLICT`, `NOT_FOUND`), idempotency protection, deterministic IDs, and documented transaction boundaries. `AppContext` calls repository methods via an injected adapter instance (`MockLocalRepository` today; `FirebaseVercelRepository` tomorrow).
  - *Why*: Decouples presentation from persistence completely so the backend wiring team swaps only the repository implementation without touching React components, RBAC flows, or existing Member/Governance features.

- **Decision 3 — Strict Three-Stage Reconciliation & Duplicate Protection**
  - *Chosen Approach*: Enforce explicit separation between client-side parsed suggestions, Treasurer-reviewed selections, and committed reconciled demonstration entries, keyed by normalized receipt reference codes to reject duplicate reconciliation attempts.
  - *Why*: Upholds MyCircle's non-custodial principle—software parses and suggests, human officers verify against bank/Paybill records, and original declarations are never silently mutated or duplicated.

---

## 4. Technical Architecture & Data Strategy *(Technical Reference)*

### Architecture & Repository Boundary Diagram

```text
┌────────────────────────────────────────────────────────────────────────────┐
│                PRESENTATION LAYER (REACT SPA — WARM IVORY & FOREST)        │
│                                                                            │
│  ┌─────────────────────┐  ┌─────────────────────┐  ┌────────────────────┐ │
│  │ Public & Identity   │  │  Member Workspaces  │  │  Governance Suite  │ │
│  │ • Simulated Auth &  │  │ • 3-Stage M-Pesa &  │  │ • Constitution     │ │
│  │   Passkey Preview   │  │   Bank CSV Matcher  │  │   Clause Studio    │ │
│  │ • Fictional Kenyan  │  │ • Simulated Neutral │  │ • AGM Archive Pack │ │
│  │   KYC Review Flow   │  │   Mediation Portal  │  │   (Demo Print/JSON)│ │
│  │                     │  │ • Existing Circles, │  │ • Configurable EAT │ │
│  │                     │  │   Invites & Passport│  │   Notices Composer │ │
│  └──────────┬──────────┘  └──────────┬──────────┘  └─────────┬──────────┘ │
│             └────────────────────────┼───────────────────────┘            │
│                                      ▼                                    │
│  ┌──────────────────────────────────────────────────────────────────────┐ │
│  │       AppContext + Coverage Matrix & Backend Handoff Console         │ │
│  │       (4-Tier Taxonomy · Verification Evidence · Audit Trail)        │ │
│  └───────────────────────────────────┬──────────────────────────────────┘ │
└──────────────────────────────────────┼────────────────────────────────────┘
                                       ▼  (Single Swap Seam — Zero UI Rewrite)
┌────────────────────────────────────────────────────────────────────────────┐
│         REACT-INDEPENDENT ASYNC REPOSITORY CONTRACTS (PURE TS)             │
│  Promise<RepoResult<T>> · Standard Error Codes · Idempotency · Tx Bounds   │
│                                                                            │
│  • AuthKycRepository        (Simulated Auth · Fictional KYC Vetting)       │
│  • ReconciliationRepository (CSV Parse · Review · Idempotent Reconcile)    │
│  • ConstitutionRepository   (Draft Clauses · Adopt Version · Notice Days)  │
│  • ArchiveNoticeRepository  (AGM Pack Assembly · Notice Dispatch Log)      │
│  • MediationRepository      (Anonymized Case Packets · Stage Progression)  │
└──────────────────┬──────────────────────────────────────┬──────────────────┘
                   │ ACTIVE IN THIS BUILD                 │ NEXT TEAM WIRES
                   ▼                                      ▼
  ┌─────────────────────────────────┐   ┌───────────────────────────────────┐
  │ MockLocalRepository (Browser)   │   │ Production Adapter (Next Team)    │
  │ • localStorage v4 migration     │   │ • Firebase Auth + WebAuthn Server │
  │ • Preserves legacy v1/v2/v3     │   │ • Firestore Tx + Security Rules   │
  │ • Pure client CSV/Print engines │   │ • Commercial Hosting (Vercel Pro  │
  │ • Zero network/cloud dependency │   │   or Cloudflare / Cloud Run)      │
  └─────────────────────────────────┘   │ • Blaze Approval + Security Audit │
                                        └───────────────────────────────────┘
```

### Data Model & Backward-Compatible Schema v4
All existing `mycircle_unified_demo_v1` fields survive untouched; schema v4 backfills six structured collections on hydration:
- **Fictional KYC Records**: Per-persona synthetic identity reference (`SYN-KE-••••`), review stage (`Not Submitted`, `Mock Review Pending`, `Mock Review Approved`, `Resubmission Requested`), officer note, and timestamp—zero real ID or biometric data accepted.
- **Statement Import Batches & Reconciliation Evidence**: Parsed statement rows carrying explicit three-stage state (`Suggested`, `Treasurer Reviewed`, `Reconciled Demo`), matched declaration ID, variance notes, and normalized receipt-code uniqueness registry.
- **Constitution Clause Archives**: Per-circle immutable adopted constitution snapshots (ordered articles + version string + adoption date + adopter) plus separate editable draft clauses and configurable statutory notice days.
- **Dispatched Sitting Notices**: Sitting ID, notice type, constitutional notice-window compliance flag, language (`en` / `sw`), channel (`WhatsApp Share`, `SMS Copy`, `Email Draft`), and dispatch timestamp.
- **Mediation Dossiers**: Linked dispute ID, anonymized case code, party aliases, voluntary mediation stage, evidence checklist, and non-binding neutral notes.
- **Processed Operation Registry**: Lightweight idempotency map preventing duplicate reconciliation commits or repeated constitutional version adoptions.

### Controlled Six-Stage Implementation Order
1. **Stage 1 — Repository Architecture & Schema v4 Migration**: Build React-independent async-ready repository contracts, standardized error/idempotency primitives, `MockLocalRepository` implementation, and backward-compatible v1/v2/v3 → v4 hydration preserving `mycircle_unified_demo_v1`.
2. **Stage 2 — Simulated Auth & Fictional KYC Demonstrations**: Upgrade public sign-in/registration with simulated Email/Google/Passkey flows and add the fictional Kenyan KYC submission & officer vetting desk inside Member Profile.
3. **Stage 3 — Three-Stage Financial Statement Matching & Reconciliation**: Build the pure client-side M-Pesa/Bank CSV parser and Treasurer 3-stage reconciliation workbench with duplicate-receipt blocking and original evidence preservation inside Circle Money.
4. **Stage 4 — Constitution & Governance Studios**: Build the Clause-by-Clause Constitution Studio inside Governance Admin with Kenyan legal templates, draft-vs-adopted separation, side-by-side redline diff, immutable version archive, and configurable statutory notice windows.
5. **Stage 5 — AGM Archive Pack, Configurable Notices & External Mediation**: Build the watermarked Demonstration AGM Archive Pack print/JSON studio, constitutional-window-aware EAT Sitting Notices composer, and anonymized Simulated Neutral Mediation Portal.
6. **Stage 6 — 4-Tier Coverage Matrix, Backend Handoff Console & Complete Regression Verification**: Upgrade the Coverage Matrix Drawer to the 4-tier classification + full Backend Handoff specification (Demonstrated, Tested, Remaining Wiring, Commercial Hosting & Spark Quota Governance, Independent Security Verification), expand automated regression tests across all new repositories/guards/migrations, and verify clean build + TypeScript lint.
