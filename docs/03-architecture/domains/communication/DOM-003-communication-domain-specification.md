---
document_id: DOM-003
title: Communication Domain Specification
version: 0.1
status: draft
owner: domain_lead
reviewers: [product_owner]
created: 2026-12-13
updated: 2026-12-13
production_wave: Wave 3
related_decisions: [DEC-12]
related_requirements: [REQ-001, REQ-002, REQ-005]
related_documents: [DARC-001, DARC-002, REF-004]
implementation_authority: not_granted
---

# DOM-003 — Communication Domain Specification

- **Risk / Specification Depth:** Medium
- **Production Wave:** Wave 3

## 1. Purpose and Boundaries
Provides integrated announcements, discussions, messaging, project conversations, and activity updates while keeping official records distinct.

## 2. Ownership and Central Safeguards
Owned by the Communication domain lead within central boundaries defined in `DARC-002` and `REQ-005`. Cannot override platform-wide identity, privacy, financial, or AI safeguards.

## 3. Core Capabilities
Announcements, threaded discussions, direct/group messaging, project channels, and activity feeds.

## 4. Roles and Permissions
Evaluated via central RBAC (`ARC-008`, `REQ-005`) using explicit permission grants; role labels alone grant zero implicit access.

## 5. Workflows and Business Rules
Conversations must remain distinguishable from formal governance decisions, tasks, and official records (`DEC-12`). Minor DM restrictions apply.

## 6. Cross-Domain Interactions and Events
Emits and consumes schema-versioned domain events (`DARC-005`, `REF-005`): `communication.announcement_posted`, `communication.message_sent`.

## 7. Data Classification and Privacy
Follows `DATA-007` classification and `SEC-007` privacy-by-design with strict Circle isolation.

## 8. Acceptance Criteria
Must pass `REQ-007` release-blocking gates for permission isolation, auditability, and domain-specific integrity.

## 9. Open Questions
Message retention and moderation escalation thresholds.
