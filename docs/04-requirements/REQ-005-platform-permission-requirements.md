---
document_id: REQ-005
title: Platform Permission Requirements
version: 0.1
status: draft
owner: security_lead
reviewers: [product_owner]
created: 2026-12-13
updated: 2026-12-13
production_wave: Wave 1
related_decisions: [DEC-05..DEC-09, DEC-15, DEC-17, DEC-23, DEC-37, DEC-56]
related_requirements: []
related_documents: [SEC-004, REF-003]
implementation_authority: not_granted
---

# REQ-005 — Platform Permission Requirements

## 1. Non-Negotiable Permission Invariants

1. **Circle Isolation:** No cross-Circle data leakage in dashboards, search, notifications, or AI (`DEC-08`, `DEC-52`, `DEC-53`).
2. **Explicit Permission Evaluation:** Permissions derive from explicit grants, never role names alone (`DEC-07`).
3. **Self-Approval Block:** Initiators/beneficiaries cannot self-approve financial disbursements or loans (`DEC-15`).
4. **Welfare Confidentiality:** Welfare requests/assistance are restricted to authorised Circle reviewers, never broadcast ecosystem-wide (`DEC-17`).
5. **Dispute Recusal:** Administrators involved in a dispute are automatically excluded from reviewing/deciding it (`DEC-37`).
6. **AI Permission Inheritance:** AI queries execute strictly within the caller's authorised data scope (`DEC-23`, `DEC-56`).
7. **Entitlement vs. Permission Separation:** Subscription tier limits (`DEC-45`) never override security/safeguard permissions.
