---
document_id: DOM-002
title: Identity and Membership Domain Specification
version: 0.1
status: draft
owner: domain_lead
reviewers: [product_owner]
created: 2026-12-13
updated: 2026-12-13
production_wave: Wave 3
related_decisions: [DEC-07, DEC-08, DEC-09, DEC-49]
related_requirements: [REQ-001, REQ-002, REQ-005]
related_documents: [DARC-001, DARC-002, REF-004]
implementation_authority: not_granted
---

# DOM-002 — Identity and Membership Domain Specification

- **Risk / Specification Depth:** High
- **Production Wave:** Wave 3

## 1. Purpose and Boundaries
Manages unified user accounts, Circle-specific membership profiles, role assignments, and member discovery privacy.

## 2. Ownership and Central Safeguards
Owned by the Identity and Membership domain lead within central boundaries defined in `DARC-002` and `REQ-005`. Cannot override platform-wide identity, privacy, financial, or AI safeguards.

## 3. Core Capabilities
Unified account auth; per-Circle profiles; core + custom roles; configurable people discovery (disabled by default).

## 4. Roles and Permissions
Evaluated via central RBAC (`ARC-008`, `REQ-005`) using explicit permission grants; role labels alone grant zero implicit access.

## 5. Workflows and Business Rules
Cross-Circle isolation (`BR-002`); role names alone grant zero implicit access; minor participation restricted (`BR-010`).

## 6. Cross-Domain Interactions and Events
Emits and consumes schema-versioned domain events (`DARC-005`, `REF-005`): `identity.account_registered`, `membership.approved`, `membership.role_assigned`.

## 7. Data Classification and Privacy
Follows `DATA-007` classification and `SEC-007` privacy-by-design with strict Circle isolation.

## 8. Acceptance Criteria
Must pass `REQ-007` release-blocking gates for permission isolation, auditability, and domain-specific integrity.

## 9. Open Questions
`OQ-002` (granular permission matrices).
