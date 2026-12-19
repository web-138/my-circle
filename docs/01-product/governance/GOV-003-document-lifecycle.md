---
document_id: GOV-003
title: Document Lifecycle
version: 0.1
status: draft
owner: product_owner
reviewers: [product_owner]
created: 2026-12-13
updated: 2026-12-13
production_wave: Wave 0
related_decisions: [DEC-73]
related_requirements: []
related_documents: [GOV-001, DOC-001]
implementation_authority: not_granted
---

# GOV-003 — Document Lifecycle

## 1. Lifecycle States

Every authoritative document follows six formal states:

1. `planned` — Registered in `REF-006` with assigned owner and production wave; stub created.
2. `draft` — Actively authored; informs discussion, not yet binding.
3. `internal_review` — Author self-review and domain owner review in progress.
4. `team_review` — Cross-domain, security, privacy, finance, and compliance review.
5. `approved` — Signed off in `project/approvals/document-approvals.md`; authoritative within scope.
6. `superseded` / `archived` — Replaced by a newer approved version or retired; preserved for historical traceability.

## 2. Metadata Standard

Every major specification must carry YAML frontmatter with: `document_id`, `title`, `version`, `status`, `owner`, `reviewers`, `created`, `updated`, `production_wave`, `related_decisions`, `related_requirements`, `related_documents`, and `implementation_authority`.
