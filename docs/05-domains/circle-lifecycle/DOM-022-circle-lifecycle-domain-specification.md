---
document_id: DOM-022
title: Circle Lifecycle Domain Specification
version: 0.1
status: draft
owner: domain_lead
reviewers: [product_owner]
created: 2026-12-13
updated: 2026-12-13
production_wave: Wave 3
related_decisions: [DEC-46]
related_requirements: [REQ-001, REQ-002, REQ-005]
related_documents: [DARC-001, DARC-002, REF-004]
implementation_authority: not_granted
---

# DOM-022 — Circle Lifecycle Domain Specification

- **Risk / Specification Depth:** High
- **Production Wave:** Wave 3

## 1. Purpose and Boundaries
End-to-end Circle lifecycle from onboarding and invitations to leadership succession, suspension, archiving, and dissolution.

## 2. Ownership and Central Safeguards
Owned by the Circle Lifecycle domain lead within central boundaries defined in `DARC-002` and `REQ-005`. Cannot override platform-wide identity, privacy, financial, or AI safeguards.

## 3. Core Capabilities
Invitations, applications, membership changes, leadership succession, role handovers, suspension, reactivation, archiving, and dissolution.

## 4. Roles and Permissions
Evaluated via central RBAC (`ARC-008`, `REQ-005`) using explicit permission grants; role labels alone grant zero implicit access.

## 5. Workflows and Business Rules
Departing administrators must lose access without destroying organisational records or breaking authorised succession (`DEC-46`).

## 6. Cross-Domain Interactions and Events
Emits and consumes schema-versioned domain events (`DARC-005`, `REF-005`): `circle.handover_completed`, `circle.archived`, `circle.dissolved`.

## 7. Data Classification and Privacy
Follows `DATA-007` classification and `SEC-007` privacy-by-design with strict Circle isolation.

## 8. Acceptance Criteria
Must pass `REQ-007` release-blocking gates for permission isolation, auditability, and domain-specific integrity.

## 9. Open Questions
Dissolution data retention and member export window.
