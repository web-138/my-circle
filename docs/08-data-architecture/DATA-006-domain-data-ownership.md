---
document_id: DATA-006
title: Domain Data Ownership
version: 0.1
status: draft
owner: data_architect
reviewers: [product_owner, technical_architect]
created: 2026-12-13
updated: 2026-12-13
production_wave: Wave 2
related_decisions: [DEC-66]
related_requirements: [REQ-001, REQ-003]
related_documents: [DARC-002, DATA-001]
implementation_authority: not_granted
---

# DATA-006 — Domain Data Ownership

## 1. Ownership & Cross-Domain Access (`DEC-66`)
Each domain owns write access to its tables. Cross-domain reads occur through explicit domain APIs or governed read projections—never direct ad-hoc table joins across domain boundaries.
