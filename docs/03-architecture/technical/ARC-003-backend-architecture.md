---
document_id: ARC-003
title: Backend Architecture
version: 0.2
status: draft
owner: technical_architect
reviewers: [product_owner, technical_architect]
created: 2026-12-13
updated: 2026-12-14
production_wave: Wave 2
related_decisions: [DEC-08, DEC-14, DEC-15, DEC-26, DEC-34, DEC-37, DEC-49, DEC-60, DEC-61, DEC-63]
related_requirements: [REQ-001, REQ-003, REQ-005]
related_documents: [ARC-001, ARC-002, ARC-006, API-001, ADR-001]
implementation_authority: not_granted
---

# ARC-003 — Backend Architecture

> **Proposed Stack:** NestJS (TypeScript) Modular Monolith + BullMQ/Redis Worker (`ADR-001`, `implementation_authority: not_granted`).

## 1. Runtime Topology

1. **API Process (`api`):**
   - Synchronous REST/JSON endpoints (`/api/v1/...`) + WebSocket gateway (`ARC-009`).
   - Enforces AuthN, Circle-scoped RBAC/ABAC, and mandatory platform safeguards before any domain handler executes.
2. **Worker Process (`worker`):**
   - Consumes Redis/BullMQ queues for payment webhook reconciliation (`DEC-34`), notifications (`DEC-26`), report generation (`DEC-40`), and AI tasks (`DEC-23`).
   - Uses transactional outbox pattern so financial and governance events are never lost.

## 2. Shared Core Kernel

Every domain module depends on the central kernel—never on another domain's internal tables:

- **AuthN / Identity Guard:** Verifies Firebase/JWT token and resolves unified `user_id` (`DEC-08`).
- **Circle Isolation Guard:** Validates `circle_id` membership and scopes all queries (`BR-002`, `REQ-005`).
- **Safeguard Engine:** Enforces non-negotiable invariants centrally:
  - Self-approval block (`BR-005`, `DEC-15`)
  - Dispute recusal for involved admins (`BR-007`, `DEC-37`)
  - Minor safeguarding restrictions (`BR-010`, `DEC-49`)
  - Offline pending-state enforcement (`BR-012`, `DEC-44`)
- **Immutable Audit Logger:** Persists financial, governance, permission, and staff-access events (`SEC-009`).
- **Event Bus & Outbox:** Emits schema-versioned domain events (`DARC-005`, `REF-005`).

## 3. External Integration Adapters (`API-006`–`API-010`)

- **Payment Adapter:** Provider-independent interface for M-Pesa, Airtel Money, Pesalink/Bank, and Card gateways with webhook signature verification and idempotency keys (`DEC-34`).
- **Notification Adapter:** FCM push (Firebase), Email, and optional SMS/WhatsApp.
- **Verification Adapter:** Contact, ID, and organisational legitimacy checks (`DEC-55`).
