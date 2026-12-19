---
document_id: DOM-006
title: Lending Administration Domain Specification
version: 0.1
status: draft
owner: domain_lead
reviewers: [product_owner]
created: 2026-12-13
updated: 2026-12-13
production_wave: Wave 4
related_decisions: [DEC-16]
related_requirements: [REQ-001, REQ-002, REQ-005]
related_documents: [DARC-001, DARC-002, REF-004]
implementation_authority: not_granted
---

# DOM-006 — Lending Administration Domain Specification

- **Risk / Specification Depth:** High
- **Production Wave:** Wave 4

## 1. Purpose and Boundaries
Supports community loan recordkeeping and administration under each Circle's own lending policies.

## 2. Ownership and Central Safeguards
Owned by the Lending Administration domain lead within central boundaries defined in `DARC-002` and `REQ-005`. Cannot override platform-wide identity, privacy, financial, or AI safeguards.

## 3. Core Capabilities
Loan requests, guarantor tracking, approvals, agreements, repayment schedules, reconciliation, and reporting.

## 4. Roles and Permissions
Evaluated via central RBAC (`ARC-008`, `REQ-005`) using explicit permission grants; role labels alone grant zero implicit access.

## 5. Workflows and Business Rules
MyCircle does not automatically assign credit scores (`BR-006`); Circles retain lending policy authority.

## 6. Cross-Domain Interactions and Events
Emits and consumes schema-versioned domain events (`DARC-005`, `REF-005`): `lending.loan_requested`, `lending.guarantor_accepted`, `lending.loan_approved`, `lending.repayment_recorded`.

## 7. Data Classification and Privacy
Follows `DATA-007` classification and `SEC-007` privacy-by-design with strict Circle isolation.

## 8. Acceptance Criteria
Must pass `REQ-007` release-blocking gates for permission isolation, auditability, and domain-specific integrity.

## 9. Open Questions
Default/restructuring workflow variants.
