---
document_id: GOV-008
title: Implementation Authority Policy
version: 0.1
status: draft
owner: product_owner
reviewers: [product_owner]
created: 2026-12-13
updated: 2026-12-13
production_wave: Wave 0
related_decisions: [DEC-73]
related_requirements: []
related_documents: [DOC-001, DOC-002, MCR-HO-001]
implementation_authority: not_granted
---

# GOV-008 — Implementation Authority Policy

## 1. Current Status

**Implementation Authority: NOT GRANTED.**

## 2. Prohibited Actions Without Explicit Authorisation

- Application source-code implementation (`src/`).
- Database schema implementation or migrations.
- Production or staging infrastructure provisioning.
- Live payment-provider integration or credential activation.
- AI model deployment.
- Production secrets configuration or CI/CD release pipelines.
- Any action creating financial, legal, or operational commitments on behalf of MyCircle.

## 3. Authorisation Gate

Implementation requires an approved MVP scope (`REQ-006`), completed foundational architecture and domain specs, security/compliance readiness checks, and a signed entry in `project/approvals/implementation-authorisations.md`.
