---
document_id: ARC-007
title: Event-Driven Architecture
version: 0.1
status: draft
owner: technical_architect
reviewers: [product_owner, technical_architect]
created: 2026-12-13
updated: 2026-12-13
production_wave: Wave 2
related_decisions: [DEC-60, DEC-66]
related_requirements: [REQ-001, REQ-003]
related_documents: [DARC-005, REF-005]
implementation_authority: not_granted
---

# ARC-007 — Event-Driven Architecture

## 1. Event-Driven Workflows
Used for cross-domain side effects (notifications, audit logging, analytics projections, payment webhook processing, AI triggers) with idempotent consumers and dead-letter handling.
