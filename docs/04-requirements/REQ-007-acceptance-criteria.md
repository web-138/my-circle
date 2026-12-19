---
document_id: REQ-007
title: Acceptance Criteria
version: 0.1
status: draft
owner: qa_lead
reviewers: [product_owner]
created: 2026-12-13
updated: 2026-12-13
production_wave: Wave 1
related_decisions: [DEC-64, DEC-72]
related_requirements: []
related_documents: [QA-012, REQ-006]
implementation_authority: not_granted
---

# REQ-007 — Acceptance Criteria

## 1. Release-Blocking Acceptance Gates (`DEC-64`)

1. **Financial Integrity:** Zero unverified payment confirmations; self-approval blocked; reconciliation audit trail intact.
2. **Permission & Privacy Isolation:** Cross-Circle isolation verified across APIs, search, dashboards, and AI.
3. **Governance Correctness:** Quorum, ballot secrecy, and dispute recusal enforced.
4. **Offline Safety:** Queued financial/governance actions remain pending until server validation.
5. **Localisation:** English and Kiswahili parity across core MVP flows.
