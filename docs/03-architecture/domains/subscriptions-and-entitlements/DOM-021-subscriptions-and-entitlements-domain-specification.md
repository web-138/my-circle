---
document_id: DOM-021
title: Subscriptions and Entitlements Domain Specification
version: 0.1
status: draft
owner: domain_lead
reviewers: [product_owner]
created: 2026-12-13
updated: 2026-12-13
production_wave: Wave 3
related_decisions: [DEC-31, DEC-45]
related_requirements: [REQ-001, REQ-002, REQ-005]
related_documents: [DARC-001, DARC-002, REF-004]
implementation_authority: not_granted
---

# DOM-021 — Subscriptions and Entitlements Domain Specification

- **Risk / Specification Depth:** Medium
- **Production Wave:** Wave 3

## 1. Purpose and Boundaries
Organisational subscription tiers (Free, Standard, Premium), configurable limits, module entitlements, and billing.

## 2. Ownership and Central Safeguards
Owned by the Subscriptions and Entitlements domain lead within central boundaries defined in `DARC-002` and `REQ-005`. Cannot override platform-wide identity, privacy, financial, or AI safeguards.

## 3. Core Capabilities
Tier management, entitlement checks, organisational billing, and upgrade/downgrade workflows.

## 4. Roles and Permissions
Evaluated via central RBAC (`ARC-008`, `REQ-005`) using explicit permission grants; role labels alone grant zero implicit access.

## 5. Workflows and Business Rules
Entitlements remain distinct from permissions; essential safeguards cannot be paywalled (`BR-011`).

## 6. Cross-Domain Interactions and Events
Emits and consumes schema-versioned domain events (`DARC-005`, `REF-005`): `subscription.activated`, `subscription.tier_changed`.

## 7. Data Classification and Privacy
Follows `DATA-007` classification and `SEC-007` privacy-by-design with strict Circle isolation.

## 8. Acceptance Criteria
Must pass `REQ-007` release-blocking gates for permission isolation, auditability, and domain-specific integrity.

## 9. Open Questions
`OQ-011` (subscription tiers, KES pricing, and entitlement limits).
