---
document_id: ARC-008
title: Authentication and Authorisation
version: 0.1
status: draft
owner: security_lead
reviewers: [product_owner, technical_architect]
created: 2026-12-13
updated: 2026-12-13
production_wave: Wave 2
related_decisions: [DEC-07, DEC-08, DEC-65]
related_requirements: [REQ-001, REQ-003]
related_documents: [SEC-003, SEC-004, REQ-005]
implementation_authority: not_granted
---

# ARC-008 — Authentication and Authorisation

## 1. Central AuthN / AuthZ
- **Unified Identity (`DEC-08`):** Single account identity; Circle membership and role grants evaluated per-request against `circle_id`.
- **Explicit Permissions (`DEC-07`):** Fine-grained permission checks enforced server-side; role names alone never grant access.
- **Safeguard Enforcement:** Self-approval blocks (`DEC-15`), dispute recusal (`DEC-37`), and minor restrictions (`DEC-49`) enforced centrally.
