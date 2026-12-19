---
document_id: DARC-002
title: Domain Boundaries and Ownership
version: 0.1
status: draft
owner: technical_architect
reviewers: [product_owner]
created: 2026-12-13
updated: 2026-12-13
production_wave: Wave 1
related_decisions: [DEC-60, DEC-66]
related_requirements: []
related_documents: [DARC-001, DOC-003]
implementation_authority: not_granted
---

# DARC-002 — Domain Boundaries and Ownership

## 1. Ownership Rule (`DOC-003`)

- Each domain owns its functional specification, workflows, business rules, and domain-level acceptance criteria.
- **Central documentation** owns shared identity, permissions, financial safeguards, privacy, AI governance, and cross-domain contracts.
- No domain may locally weaken or redefine a central platform safeguard.
