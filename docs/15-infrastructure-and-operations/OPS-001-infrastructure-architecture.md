---
document_id: OPS-001
title: Infrastructure Architecture
version: 0.1
status: draft
owner: devops_lead
reviewers: [product_owner]
created: 2026-12-13
updated: 2026-12-13
production_wave: Wave 2
related_decisions: [DEC-61, DEC-62]
related_requirements: [REQ-003]
related_documents: [ARC-001]
implementation_authority: not_granted
---

# OPS-001 — Infrastructure Architecture

## 1. Hybrid Cloud-Portable Baseline (`DEC-61`)
Containerised services, portable PostgreSQL, Redis, and S3-compatible object storage with Infrastructure-as-Code and environment separation. Provisioning is **not authorised** (`GOV-008`).
