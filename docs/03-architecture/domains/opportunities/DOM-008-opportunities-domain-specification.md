---
document_id: DOM-008
title: Opportunities Domain Specification
version: 0.1
status: draft
owner: domain_lead
reviewers: [product_owner]
created: 2026-12-13
updated: 2026-12-13
production_wave: Wave 4
related_decisions: [DEC-18, DEC-19]
related_requirements: [REQ-001, REQ-002, REQ-005]
related_documents: [DARC-001, DARC-002, REF-004]
implementation_authority: not_granted
---

# DOM-008 — Opportunities Domain Specification

- **Risk / Specification Depth:** Medium
- **Production Wave:** Wave 4

## 1. Purpose and Boundaries
Manages end-to-end opportunity publishing, audience-scoped distribution, applications, shortlisting, and outcomes.

## 2. Ownership and Central Safeguards
Owned by the Opportunities domain lead within central boundaries defined in `DARC-002` and `REQ-005`. Cannot override platform-wide identity, privacy, financial, or AI safeguards.

## 3. Core Capabilities
Publishing, audience targeting (Circle, connected Circles, ecosystem, public), applications/EOI, review, shortlisting, and outcome tracking.

## 4. Roles and Permissions
Evaluated via central RBAC (`ARC-008`, `REQ-005`) using explicit permission grants; role labels alone grant zero implicit access.

## 5. Workflows and Business Rules
Distribution audience and eligibility must remain separate; minor opportunity restrictions apply (`BR-010`).

## 6. Cross-Domain Interactions and Events
Emits and consumes schema-versioned domain events (`DARC-005`, `REF-005`): `opportunity.published`, `opportunity.application_submitted`, `opportunity.outcome_recorded`.

## 7. Data Classification and Privacy
Follows `DATA-007` classification and `SEC-007` privacy-by-design with strict Circle isolation.

## 8. Acceptance Criteria
Must pass `REQ-007` release-blocking gates for permission isolation, auditability, and domain-specific integrity.

## 9. Open Questions
`OQ-005` (category-specific opportunity workflows).
