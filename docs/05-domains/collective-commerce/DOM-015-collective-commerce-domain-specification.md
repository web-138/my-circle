---
document_id: DOM-015
title: Collective Commerce Domain Specification
version: 0.1
status: draft
owner: domain_lead
reviewers: [product_owner]
created: 2026-12-13
updated: 2026-12-13
production_wave: Wave 4
related_decisions: [DEC-28, DEC-54]
related_requirements: [REQ-001, REQ-002, REQ-005]
related_documents: [DARC-001, DARC-002, REF-004]
implementation_authority: not_granted
---

# DOM-015 — Collective Commerce Domain Specification

- **Risk / Specification Depth:** High
- **Production Wave:** Wave 4

## 1. Purpose and Boundaries
Coordinated group buying and commercial transaction coordination without platform fund custody.

## 2. Ownership and Central Safeguards
Owned by the Collective Commerce domain lead within central boundaries defined in `DARC-002` and `REQ-005`. Cannot override platform-wide identity, privacy, financial, or AI safeguards.

## 3. Core Capabilities
Supplier profiles, listings, quotations, comparisons, group voting/commitments, external payment coordination, fulfilment, and complaints/refunds.

## 4. Roles and Permissions
Evaluated via central RBAC (`ARC-008`, `REQ-005`) using explicit permission grants; role labels alone grant zero implicit access.

## 5. Workflows and Business Rules
No direct fund custody (`BR-003`); merchant fulfilment/refund responsibilities clearly separated (`LEG-006`).

## 6. Cross-Domain Interactions and Events
Emits and consumes schema-versioned domain events (`DARC-005`, `REF-005`): `commerce.commitment_created`, `commerce.order_placed`, `commerce.fulfilment_confirmed`.

## 7. Data Classification and Privacy
Follows `DATA-007` classification and `SEC-007` privacy-by-design with strict Circle isolation.

## 8. Acceptance Criteria
Must pass `REQ-007` release-blocking gates for permission isolation, auditability, and domain-specific integrity.

## 9. Open Questions
`OQ-005` (commercial transaction scope and refund coordination).
