---
document_id: DATA-004
title: Physical Data Model
version: 0.1
status: draft
owner: data_architect
reviewers: [product_owner, technical_architect]
created: 2026-12-13
updated: 2026-12-13
production_wave: Wave 2
related_decisions: [DEC-61]
related_requirements: [REQ-001, REQ-003]
related_documents: [DATA-003, REL-004]
implementation_authority: not_granted
---

# DATA-004 — Physical Data Model

## 1. Storage Engine (`DEC-61`)
Portable PostgreSQL for transactional/relational data, Redis for ephemeral cache/queues, and Object Storage for encrypted documents/media. Schema implementation is **not authorised**.
