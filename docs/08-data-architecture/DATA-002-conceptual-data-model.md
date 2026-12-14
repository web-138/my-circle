---
document_id: DATA-002
title: Conceptual Data Model
version: 0.1
status: draft
owner: data_architect
reviewers: [product_owner, technical_architect]
created: 2026-12-13
updated: 2026-12-13
production_wave: Wave 2
related_decisions: [DEC-04, DEC-08, DEC-66]
related_requirements: [REQ-001, REQ-003]
related_documents: [DATA-001, DARC-001]
implementation_authority: not_granted
---

# DATA-002 — Conceptual Data Model

## 1. Core Conceptual Entities
`UserAccount` ↔ `CircleMembership` ↔ `Circle` → (`Role`, `Permission`, `FinancialLedger`, `WelfareCase`, `LoanRecord`, `Meeting`, `Vote/Resolution`, `Dispute`, `Goal`, `Project`, `Opportunity`, `SkillProfile`, `PassportRecord`).
