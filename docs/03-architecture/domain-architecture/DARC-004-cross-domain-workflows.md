---
document_id: DARC-004
title: Cross-Domain Workflows
version: 0.1
status: draft
owner: product_owner
reviewers: [product_owner]
created: 2026-12-13
updated: 2026-12-13
production_wave: Wave 1
related_decisions: [DEC-15, DEC-25, DEC-28, DEC-37]
related_requirements: []
related_documents: [DARC-003]
implementation_authority: not_granted
---

# DARC-004 — Cross-Domain Workflows

## 1. Core End-to-End Workflows

1. **Contribution / Payment Reconciliation:** Member initiates payment → External Provider (`API-006`) → Webhook/Manual Reconciliation (`DOM-004`) → Ledger update + Notification (`DOM-018`) + Audit log (`SEC-009`).
2. **Disbursement / Loan Approval:** Request (`DOM-004`/`DOM-006`) → Multi-party Approval (`DOM-005`, no self-approval) → Execution coordination → Receipt & Audit.
3. **Meeting to Execution:** Agenda & Meeting (`DOM-012`) → Formal Vote/Resolution (`DOM-013`) → Project Tasks (`DOM-010`) & Goal Milestones (`DOM-009`).
4. **Impartial Dispute:** Private filing (`DOM-014`) → Conflict check excludes involved admins → Evidence review → Mediation/Appeal.
