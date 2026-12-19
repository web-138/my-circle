---
document_id: REF-005
title: Event Catalogue
version: 0.1
status: draft
owner: technical_architect
reviewers: [product_owner]
created: 2026-12-13
updated: 2026-12-13
production_wave: Wave 0
related_decisions: [DEC-73]
related_requirements: []
related_documents: [DARC-005, ARC-007]
implementation_authority: not_granted
---

# REF-005 — Event Catalogue

## Baseline Domain Event Categories

Events follow `<domain>.<entity>.<action>` naming and carry immutable audit metadata (`actor_id`, `circle_id`, `timestamp`, `source`).

- `identity.*`: Account registered, profile updated, verification status changed, minor guardianship linked.
- `circle.*`: Circle created, template applied, visibility changed, connection proposed/approved, lifecycle state changed (suspended/archived/dissolved).
- `membership.*`: Invitation sent, application submitted, member approved/removed, role assigned/transferred, leadership handover completed.
- `finance.*`: Contribution recorded, payment instruction initiated, provider confirmation received, manual reconciliation logged, disbursement requested/approved/rejected.
- `lending.*`: Loan requested, guarantor accepted, loan approved, repayment recorded.
- `welfare.*`: Welfare request submitted, contribution recorded, assistance approved/disbursed.
- `governance.*`: Meeting scheduled, minutes published, vote opened/cast/closed, formal resolution adopted.
- `dispute.*`: Dispute filed, evidence attached, reviewer assigned, mediation outcome recorded, appeal filed.
- `opportunity.*`: Opportunity published, application submitted, shortlisted, outcome recorded.
- `execution.*`: Goal created, milestone completed, project task assigned/completed.
- `ai.*`: AI insight generated, human approval requested/granted/rejected.
