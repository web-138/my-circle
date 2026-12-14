---
document_id: API-004
title: Authentication and Scopes
version: 0.1
status: draft
owner: backend_lead
reviewers: [product_owner, security_lead]
created: 2026-12-13
updated: 2026-12-13
production_wave: Wave 2
related_decisions: [DEC-39, DEC-67]
related_requirements: [REQ-003, REQ-005]
related_documents: [ARC-008, SEC-004]
implementation_authority: not_granted
---

# API-004 — Authentication and Scopes

## 1. Scoped Access
Third-party and integration tokens must be least-privilege, consent-aware, Circle-scoped where applicable, and immediately revocable (`DEC-39`, `DEC-67`).
