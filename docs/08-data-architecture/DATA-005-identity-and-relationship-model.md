---
document_id: DATA-005
title: Identity and Relationship Model
version: 0.1
status: draft
owner: data_architect
reviewers: [product_owner, technical_architect]
created: 2026-12-13
updated: 2026-12-13
production_wave: Wave 2
related_decisions: [DEC-08, DEC-09, DEC-10]
related_requirements: [REQ-001, REQ-003]
related_documents: [DOM-002, DOM-001]
implementation_authority: not_granted
---

# DATA-005 — Identity and Relationship Model

## 1. Unified Identity, Isolated Profiles (`DEC-08`)
`UserAccount` holds global credentials/preferences; `CircleMembership` holds Circle-specific profile, roles, and participation records. Inter-Circle connections (`DEC-10`) link `Circle` entities without joining `CircleMembership` tables.
