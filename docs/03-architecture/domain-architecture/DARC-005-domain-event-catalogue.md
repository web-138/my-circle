---
document_id: DARC-005
title: Domain Event Catalogue
version: 0.1
status: draft
owner: technical_architect
reviewers: [product_owner]
created: 2026-12-13
updated: 2026-12-13
production_wave: Wave 1
related_decisions: [DEC-60, DEC-66]
related_requirements: []
related_documents: [REF-005, ARC-007]
implementation_authority: not_granted
---

# DARC-005 — Domain Event Catalogue

## 1. Event Architecture Standards

All cross-domain workflows communicate via immutable, schema-versioned domain events catalogued in [REF-005](../../07-engineering/reference/REF-005-event-catalogue.md). Every financial, governance, and permission event is persisted to the central audit trail (`SEC-009`).
