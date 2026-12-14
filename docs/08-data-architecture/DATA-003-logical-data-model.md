---
document_id: DATA-003
title: Logical Data Model
version: 0.2
status: draft
owner: data_architect
reviewers: [product_owner, technical_architect]
created: 2026-12-13
updated: 2026-12-14
production_wave: Wave 2
related_decisions: [DEC-04, DEC-07, DEC-08, DEC-14, DEC-15, DEC-17, DEC-36, DEC-66]
related_requirements: [REQ-001, REQ-003, REQ-005]
related_documents: [DATA-001, DATA-002, DATA-005, ARC-006]
implementation_authority: not_granted
---

# DATA-003 — Logical Data Model

> **Isolation Rule (`DEC-08`):** Every Circle-scoped entity carries `circle_id` and enforces tenant/Circle boundary checks at the data-access layer. Schema implementation is **not authorised**.

## 1. Phase 1 Core Entities (Identity, Circle & Governance)

- `users`: `id (PK)`, `firebase_uid (UK)`, `phone`, `email`, `locale (en|sw)`, `is_minor`, `guardian_user_id (FK -> users.id)`, `created_at`
- `circles`: `id (PK)`, `name`, `slug (UK)`, `type`, `visibility (private|discoverable)`, `config_json`, `status (active|suspended|archived|dissolved)`, `created_at`
- `circle_memberships`: `id (PK)`, `circle_id (FK)`, `user_id (FK)`, `profile_name`, `status (pending|active|removed)`, `joined_at` — `UK(circle_id, user_id)`
- `roles`: `id (PK)`, `circle_id (FK)`, `name`, `is_core`, `permissions_json`
- `membership_roles`: `membership_id (FK)`, `role_id (FK)`
- `circle_connections`: `id (PK)`, `source_circle_id (FK)`, `target_circle_id (FK)`, `level (discover|follow|connect|partner|collaborate)`, `status (proposed|approved|rejected)`, `approved_by_user_id`

## 2. Phase 2 Financial, Welfare & Voting Entities

- `financial_ledgers`: `id (PK)`, `circle_id (FK)`, `currency (KES)`, `name`
- `payment_intents`: `id (PK)`, `circle_id (FK)`, `user_id (FK)`, `provider (mpesa|airtel|bank|card)`, `idempotency_key (UK)`, `amount_kes`, `status (pending|verified|failed)`, `provider_ref`
- `contributions`: `id (PK)`, `circle_id (FK)`, `ledger_id (FK)`, `membership_id (FK)`, `payment_intent_id (FK, nullable)`, `reconciliation_type (provider_verified|manual)`, `reconciled_by_user_id`, `amount_kes`, `created_at`
- `disbursement_approvals`: `id (PK)`, `circle_id (FK)`, `requested_by_user_id`, `amount_kes`, `status (pending|approved|rejected)`, `approvals_json` *(enforces `approver_id != requested_by_user_id`, `BR-005`)*
- `welfare_cases`: `id (PK)`, `circle_id (FK)`, `subject_membership_id (FK)`, `confidentiality_tier (restricted)`, `status`, `created_at`
- `votes`: `id (PK)`, `circle_id (FK)`, `title`, `ballot_type (open|secret)`, `quorum_pct`, `status (open|closed)`, `closes_at`

## 3. Shared Platform Entities

- `audit_logs`: `id (PK)`, `actor_user_id`, `circle_id (nullable)`, `action`, `resource_type`, `resource_id`, `metadata_json`, `created_at` *(append-only)*
- `outbox_events`: `id (PK)`, `event_name`, `payload_json`, `status (pending|published|failed)`, `created_at`
