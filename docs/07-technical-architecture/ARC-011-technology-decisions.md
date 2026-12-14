---
document_id: ARC-011
title: Technology Decisions
version: 0.1
status: draft
owner: technical_architect
reviewers: [product_owner, technical_architect]
created: 2026-12-13
updated: 2026-12-13
production_wave: Wave 2
related_decisions: [DEC-61, DEC-70]
related_requirements: [REQ-001, REQ-003]
related_documents: [ARC-001]
implementation_authority: not_granted
---

# ARC-011 — Technology Decisions

## 1. Confirmed Technology Baseline (`DEC-61`, `DEC-70`)
- **Database:** Portable PostgreSQL.
- **Cache / Queue:** Redis.
- **Storage:** S3-compatible Object Storage.
- **Deployment:** Containerised workloads with Infrastructure-as-Code.
- **Licensing:** Open-source foundations with proprietary product ownership (`DEC-70`).
*Specific framework/language selections remain ADR proposals in `project/decisions/architecture-decisions.md`.*
