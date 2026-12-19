---
document_id: DOM-001
title: Circle and Community Domain Specification
version: 0.1
status: draft
owner: domain_lead
reviewers: [product_owner]
created: 2026-12-13
updated: 2026-12-13
production_wave: Wave 3
related_decisions: [DEC-04, DEC-05, DEC-10, DEC-11, DEC-42]
related_requirements: [REQ-001, REQ-002, REQ-005]
related_documents: [DARC-001, DARC-002, REF-004]
implementation_authority: not_granted
---

# DOM-001 — Circle and Community Domain Specification

- **Risk / Specification Depth:** High
- **Production Wave:** Wave 3

## 1. Purpose and Boundaries
Manages Circle creation (templates and custom), configuration, private-by-default visibility, and inter-Circle relationships (Discover, Follow, Connect, Partner, Collaborate).

## 2. Ownership and Central Safeguards
Owned by the Circle and Community domain lead within central boundaries defined in `DARC-002` and `REQ-005`. Cannot override platform-wide identity, privacy, financial, or AI safeguards.

## 3. Core Capabilities
Template/custom Circle setup; module toggles; discovery vs. admission separation; inter-Circle connection proposals and representative approvals.

## 4. Roles and Permissions
Evaluated via central RBAC (`ARC-008`, `REQ-005`) using explicit permission grants; role labels alone grant zero implicit access.

## 5. Workflows and Business Rules
New Circles default to private (`BR-001`); discovery never exposes private content; inter-Circle connections never merge memberships or expose private finances.

## 6. Cross-Domain Interactions and Events
Emits and consumes schema-versioned domain events (`DARC-005`, `REF-005`): `circle.created`, `circle.visibility_changed`, `circle.connection_proposed`, `circle.connection_approved`.

## 7. Data Classification and Privacy
Follows `DATA-007` classification and `SEC-007` privacy-by-design with strict Circle isolation.

## 8. Acceptance Criteria
Must pass `REQ-007` release-blocking gates for permission isolation, auditability, and domain-specific integrity.

## 9. Open Questions
`OQ-001` (exact Circle templates and config schemas).
