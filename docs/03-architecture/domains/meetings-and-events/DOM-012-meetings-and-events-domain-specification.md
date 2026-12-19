---
document_id: DOM-012
title: Meetings and Events Domain Specification
version: 0.1
status: draft
owner: domain_lead
reviewers: [product_owner]
created: 2026-12-13
updated: 2026-12-13
production_wave: Wave 4
related_decisions: [DEC-25, DEC-27]
related_requirements: [REQ-001, REQ-002, REQ-005]
related_documents: [DARC-001, DARC-002, REF-004]
implementation_authority: not_granted
---

# DOM-012 — Meetings and Events Domain Specification

- **Risk / Specification Depth:** Medium
- **Production Wave:** Wave 4

## 1. Purpose and Boundaries
Integrated meeting and event management linking invitations, agendas, attendance, minutes, voting, and action items.

## 2. Ownership and Central Safeguards
Owned by the Meetings and Events domain lead within central boundaries defined in `DARC-002` and `REQ-005`. Cannot override platform-wide identity, privacy, financial, or AI safeguards.

## 3. Core Capabilities
Invitations, reminders, recurring schedules, attendance, agendas, materials, member-controlled transcription, minutes, and action-item creation.

## 4. Roles and Permissions
Evaluated via central RBAC (`ARC-008`, `REQ-005`) using explicit permission grants; role labels alone grant zero implicit access.

## 5. Workflows and Business Rules
Meeting outcomes must be convertible into structured governance records (`DOM-013`) and tasks (`DOM-010`).

## 6. Cross-Domain Interactions and Events
Emits and consumes schema-versioned domain events (`DARC-005`, `REF-005`): `governance.meeting_scheduled`, `governance.minutes_published`.

## 7. Data Classification and Privacy
Follows `DATA-007` classification and `SEC-007` privacy-by-design with strict Circle isolation.

## 8. Acceptance Criteria
Must pass `REQ-007` release-blocking gates for permission isolation, auditability, and domain-specific integrity.

## 9. Open Questions
Member-controlled transcription consent UX.
