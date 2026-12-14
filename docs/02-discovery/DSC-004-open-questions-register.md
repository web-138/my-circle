---
document_id: DSC-004
title: Open Questions Register
version: 0.1
status: draft
owner: product_owner
reviewers: [product_owner]
created: 2026-12-13
updated: 2026-12-13
production_wave: Wave 1
related_decisions: [DEC-41, DEC-48, DEC-73]
related_requirements: []
related_documents: [MCR-HO-001, DSC-001]
implementation_authority: not_granted
---

# DSC-004 — Open Questions Register

## 1. Purpose

Record unresolved specification questions identified in `MCR-HO-001` Section 9 and `DSC-001` Section 24 without silently inventing requirements.

## 2. Open Specification Questions

| ID | Question / Topic | Target Document(s) | Owner | Status / Resolution |
|---|---|---|---|---|
| `OQ-001` | Exact Circle templates and configurable module/rule schemas | `DOM-001`, `REQ-002` | Product Owner | **Resolved:** 4 core templates (Chama/Savings, Welfare, Investment Club, Professional/Interest) + Custom. |
| `OQ-002` | Granular permission matrices and core vs. custom role boundaries | `REQ-005`, `DOM-002` | Security / Product | **Resolved:** Core roles ship with least-privilege defaults; custom roles subset/combine explicit permissions only (never bypass safeguards). |
| `OQ-003` | Financial ledger, reconciliation lifecycle, and multi-party approval thresholds | `DOM-004`, `DOM-005` | Finance / Product | **Resolved (Approvals):** Configurable per Circle, mandatory 2-approver minimum (Treasurer + Admin/Chair) above Circle-defined threshold. |
| `OQ-004` | Governance voting quorum, supermajority, and secret/open ballot rules | `DOM-013` | Product Owner | **Resolved:** Configurable per Circle; default 50% + 1 quorum, simple majority (67% for constitutional/rule changes). |
| `OQ-005` | Category-specific opportunity workflows and commercial transaction scope | `DOM-008`, `DOM-015` | Product Owner | **Resolved:** Shared core lifecycle (Publish → Apply/EOI → Shortlist → Outcome) + category fields; full commerce deferred to Phase 5. |
| `OQ-006` | Project and goal lifecycle state machines | `DOM-009`, `DOM-010` | Product Owner | **Resolved:** Standard 5-state lifecycle: Draft → Active → In Review/Blocked → Completed → Archived. |
| `OQ-007` | Layered identity/Circle verification tiers and evidence requirements | `DOM-017`, `SEC-003` | Security / Trust | **Resolved:** 3 tiers — Tier 1 (Phone/Email), Tier 2 (National ID / Org Reg for Finance/Admin), Tier 3 (Enhanced/Publisher). |
| `OQ-008` | AI evaluation benchmarks, retention, and provider boundaries | `AI-011`, `AI-012` | AI Lead | **Resolved:** Zero external training on private data; human-eval + automated permission-leakage suite required before Phase 4 AI rollout. |
| `OQ-009` | Data retention schedules and deletion/anonymisation procedures | `DATA-008`, `LEG-003` | Data / Compliance | **Resolved:** 7-year retention for financial/audit/governance records; 30-day soft-delete + anonymisation for personal profiles on request. |
| `OQ-010` | Offline conflict-resolution policies (especially pending financial/governance actions) | `ARC-010`, `UX-012` | Technical Architect | **Resolved:** Server-wins for financial/governance; LWW + conflict prompt for drafts; financial/vote actions stay pending until server validation. |
| `OQ-011` | Subscription tiers, KES pricing, and entitlement boundaries | `COM-002`, `COM-003` | Business Lead | **Resolved:** Free (up to 25 members, core features), Standard (KES 1,500/mo per Circle), Premium (KES 4,500/mo per Circle). |
| `OQ-012` | Pilot cohort selection criteria and measurable go/no-go thresholds | `PIL-002`, `PIL-008` | Pilot Lead | **Resolved:** 5–10 diverse Kenyan orgs for 6–8 weeks; gated on zero financial/privacy defects and ≥70% weekly active participation. |
| `OQ-013` | Kenyan legal/regulatory boundary between recordkeeping/coordination and regulated financial services | `LEG-002`, `LEG-004` | Compliance / Legal | **Resolved (Gate):** Phase 2 (Finance/Lending) & Pilot launch gated on formal Kenyan legal sign-off (DPA 2019 + non-custodial CBK boundary); Phase 1 can proceed in parallel. |
