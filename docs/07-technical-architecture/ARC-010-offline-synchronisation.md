---
document_id: ARC-010
title: Offline Synchronisation
version: 0.1
status: draft
owner: technical_architect
reviewers: [product_owner, technical_architect]
created: 2026-12-13
updated: 2026-12-13
production_wave: Wave 2
related_decisions: [DEC-44]
related_requirements: [REQ-001, REQ-003]
related_documents: [UX-012, QA-008]
implementation_authority: not_granted
---

# ARC-010 — Offline Synchronisation

## 1. Offline Rules (`DEC-44`)
- Cache authorised Circle views, selected records, and draft forms/messages locally.
- Queue offline actions for sync on reconnection.
- **Hard Guardrail:** Offline financial approvals and transactions remain strictly `pending` until validated by the server; conflicts must be surfaced to the user (`OQ-010`).
