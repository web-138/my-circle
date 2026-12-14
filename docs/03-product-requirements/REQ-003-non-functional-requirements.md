---
document_id: REQ-003
title: Non-Functional Requirements
version: 0.1
status: draft
owner: technical_architect
reviewers: [product_owner]
created: 2026-12-13
updated: 2026-12-13
production_wave: Wave 1
related_decisions: [DEC-27, DEC-35, DEC-44, DEC-58..DEC-65]
related_requirements: []
related_documents: [REQ-001, ARC-001, SEC-001, OPS-008]
implementation_authority: not_granted
---

# REQ-003 — Non-Functional Requirements

## 1. Cross-Cutting Non-Functional Baseline

| Req ID | Category | Requirement | Source Decisions |
|---|---|---|---|
| NFR-001 | Security & Privacy | Privacy-by-design, encryption in transit/at rest, fine-grained RBAC/ABAC, key/secrets management, audit logging. | `DEC-35`, `DEC-65` |
| NFR-002 | Reliability | Backups, point-in-time recovery, disaster recovery, defined RTO/RPO, graceful degradation protecting financial/governance integrity. | `DEC-62` |
| NFR-003 | Offline Capability | Cached views, draft forms/messages, queued actions; offline financial/governance actions remain pending until server validation. | `DEC-44` |
| NFR-004 | Localisation & Accessibility | First-class English and Kiswahili, KES formatting, accessible web/mobile interfaces. | `DEC-27`, `DEC-33`, `DEC-58` |
| NFR-005 | Portability & Scalability | Cloud-portable containers, PostgreSQL, Redis, object storage; progressive workload-aware scaling. | `DEC-61`, `DEC-63` |
| NFR-006 | Quality Gates | Financial integrity, permission isolation, privacy, and governance correctness are release-blocking. | `DEC-64` |
