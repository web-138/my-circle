---
document_id: GOV-004
title: Change Control Policy
version: 0.1
status: draft
owner: product_owner
reviewers: [product_owner]
created: 2026-12-13
updated: 2026-12-13
production_wave: Wave 0
related_decisions: [DEC-73]
related_requirements: []
related_documents: [GOV-002, DOC-002]
implementation_authority: not_granted
---

# GOV-004 — Change Control Policy

## 1. Purpose

Ensure changes to confirmed discovery decisions, approved requirements, or shared platform standards are assessed for cross-domain impact before acceptance.

## 2. Change Workflow

1. Raise a Change Request using `docs/07-engineering/templates/change-request-template.md`.
2. Identify all affected upstream decisions and downstream dependent documents.
3. Mandatory impact review for changes touching **identity, permissions, financial integrity, governance, privacy, or shared data architecture**.
4. Log approved changes in `project/decisions/decision-register.md` and `docs/11-research/DSC-006-discovery-change-history.md`.
5. Update affected documents and bump versions accordingly.
