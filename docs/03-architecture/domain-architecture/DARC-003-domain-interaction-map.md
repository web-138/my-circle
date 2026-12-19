---
document_id: DARC-003
title: Domain Interaction Map
version: 0.1
status: draft
owner: technical_architect
reviewers: [product_owner]
created: 2026-12-13
updated: 2026-12-13
production_wave: Wave 1
related_decisions: [DEC-12, DEC-20, DEC-25, DEC-60]
related_requirements: []
related_documents: [DARC-001, DARC-004]
implementation_authority: not_granted
---

# DARC-003 — Domain Interaction Map

## 1. Key Cross-Domain Interactions

- `DOM-002` (Identity) + `DOM-001` (Circle) → enforce isolation & RBAC across all 24 domains.
- `DOM-012` (Meetings) → emits formal resolutions to `DOM-013` (Governance) and action items to `DOM-010` (Projects).
- `DOM-004` (Finance) ↔ `DOM-005` (Financial Governance) → enforces multi-party approval before external payment coordination.
- `DOM-009` (Goals) ↔ `DOM-010` (Projects) ↔ `DOM-004` (Finance) → links targets, tasks, and budgets where enabled.
- `DOM-004`/`DOM-006`/`DOM-010`/`DOM-011` → feed eligible, member-controlled records to `DOM-016` (Financial Passport).
