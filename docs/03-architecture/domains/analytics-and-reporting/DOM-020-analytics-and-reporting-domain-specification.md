---
document_id: DOM-020
title: Analytics and Reporting Domain Specification
version: 0.1
status: draft
owner: domain_lead
reviewers: [product_owner]
created: 2026-12-13
updated: 2026-12-13
production_wave: Wave 5
related_decisions: [DEC-40, DEC-68]
related_requirements: [REQ-001, REQ-002, REQ-005]
related_documents: [DARC-001, DARC-002, REF-004]
implementation_authority: not_granted
---

# DOM-020 — Analytics and Reporting Domain Specification

- **Risk / Specification Depth:** Medium
- **Production Wave:** Wave 5

## 1. Purpose and Boundaries
Comprehensive, permission-aware analytics and reporting across financials, projects, goals, welfare, governance, and opportunities.

## 2. Ownership and Central Safeguards
Owned by the Analytics and Reporting domain lead within central boundaries defined in `DARC-002` and `REQ-005`. Cannot override platform-wide identity, privacy, financial, or AI safeguards.

## 3. Core Capabilities
Circle-level and platform-level outcome dashboards, exportable reports, and source-traceable metrics.

## 4. Roles and Permissions
Evaluated via central RBAC (`ARC-008`, `REQ-005`) using explicit permission grants; role labels alone grant zero implicit access.

## 5. Workflows and Business Rules
Reports must be permission-aware, traceable to sources, and clear about facts vs. estimates (`DEC-40`).

## 6. Cross-Domain Interactions and Events
Emits and consumes schema-versioned domain events (`DARC-005`, `REF-005`): `analytics.report_generated`.

## 7. Data Classification and Privacy
Follows `DATA-007` classification and `SEC-007` privacy-by-design with strict Circle isolation.

## 8. Acceptance Criteria
Must pass `REQ-007` release-blocking gates for permission isolation, auditability, and domain-specific integrity.

## 9. Open Questions
Standardised Circle health metrics.
