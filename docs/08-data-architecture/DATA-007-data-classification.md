---
document_id: DATA-007
title: Data Classification
version: 0.1
status: draft
owner: data_architect
reviewers: [product_owner, technical_architect]
created: 2026-12-13
updated: 2026-12-13
production_wave: Wave 2
related_decisions: [DEC-17, DEC-35]
related_requirements: [REQ-001, REQ-003]
related_documents: [SEC-005, SEC-007]
implementation_authority: not_granted
---

# DATA-007 — Data Classification

## 1. Classification Tiers
- **Restricted / Sensitive:** Welfare cases (`DEC-17`), financial/loan records, identity verification docs, dispute evidence, minor records (`DEC-49`).
- **Confidential (Circle-Scoped):** Member lists, internal discussions, minutes, votes, projects.
- **Public / Discoverable:** Explicitly opted-in Circle profiles, public opportunities.
