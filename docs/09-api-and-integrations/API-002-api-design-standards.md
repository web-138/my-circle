---
document_id: API-002
title: API Design Standards
version: 0.2
status: draft
owner: backend_lead
reviewers: [product_owner, technical_architect]
created: 2026-12-13
updated: 2026-12-14
production_wave: Wave 2
related_decisions: [DEC-14, DEC-15, DEC-34, DEC-60, DEC-67]
related_requirements: [REQ-003, REQ-005]
related_documents: [API-001, API-003, ARC-003, ARC-006]
implementation_authority: not_granted
---

# API-002 — API Design Standards

## 1. REST/JSON Conventions

- **Base Path:** `/api/v1`
- **Auth Header:** `Authorization: Bearer <firebase_jwt>`
- **Idempotency:** All financial & state-mutating `POST` requests require `Idempotency-Key: <uuid>`.
- **Standard Envelope:**
  - Success: `{ "data": ..., "meta": { "cursor": ..., "limit": ... } }`
  - Error: `{ "error": { "code": "FORBIDDEN_SELF_APPROVAL", "message": "...", "request_id": "..." } }`

## 2. Phase 1–2 Core Endpoint Contracts

| Domain | Method & Path | Purpose | Guardrails |
|---|---|---|---|
| Identity | `GET /api/v1/users/me` | Fetch unified profile & joined Circles | Isolated per user |
| Circles | `POST /api/v1/circles` | Create Circle (template or custom) | Defaults to `private` (`BR-001`) |
| Circles | `GET /api/v1/circles/:circleId/members` | List Circle members | Requires active membership |
| Finance | `POST /api/v1/circles/:circleId/payment-intents` | Initiate external payment | `Idempotency-Key` required |
| Finance | `POST /api/v1/webhooks/payments/:provider` | Receive provider callback | Signature verified (`API-005`) |
| Finance | `POST /api/v1/circles/:circleId/disbursements/:id/approve` | Approve disbursement | Blocks self-approval (`BR-005`) |
| Welfare | `POST /api/v1/circles/:circleId/welfare/cases` | Submit welfare request | Restricted confidentiality (`DEC-17`) |
| Governance | `POST /api/v1/circles/:circleId/votes/:id/cast` | Cast formal vote | Quorum & eligibility checked |
