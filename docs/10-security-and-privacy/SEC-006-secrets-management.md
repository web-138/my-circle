---
document_id: SEC-006
title: Secrets Management
version: 0.1
status: draft
owner: security_lead
reviewers: [product_owner, security_lead]
created: 2026-12-13
updated: 2026-12-13
production_wave: Wave 2
related_decisions: [DEC-65]
related_requirements: [REQ-003, REQ-005]
related_documents: [OPS-004, GOV-008]
implementation_authority: not_granted
---

# SEC-006 — Secrets Management

## 1. Secrets Policy
Zero secrets in source control or docs. Managed secret stores with environment separation and rotation. Production credentials remain **not authorised** (`GOV-008`).
