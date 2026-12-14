---
document_id: GOV-006
title: Review and Approval Process
version: 0.1
status: draft
owner: product_owner
reviewers: [product_owner]
created: 2026-12-13
updated: 2026-12-13
production_wave: Wave 0
related_decisions: [DEC-73]
related_requirements: []
related_documents: [DOC-002, GOV-003]
implementation_authority: not_granted
---

# GOV-006 — Review and Approval Process

## 1. Six-Stage Review Sequence

Every document passes through:

1. **Author self-review** — Completeness against `DOC-001` Section 13 criteria.
2. **Domain owner review** — Accuracy within domain scope.
3. **Cross-domain dependency review** — Alignment with upstream/downstream domains.
4. **Specialist assurance review** — Security, privacy, finance, or compliance sign-off where applicable.
5. **Product architecture consistency review** — No conflicting standards or duplicated specifications.
6. **Final approval** — Recorded in `project/approvals/document-approvals.md`.

## 2. Parallel Drafting Rules

Parallel drafting is permitted only when parent dependencies are available, scope is defined, shared standards are referenced, and unresolved assumptions are explicitly labelled.
