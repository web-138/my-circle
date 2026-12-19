---
document_id: ARC-002
title: Application Architecture
version: 0.1
status: draft
owner: technical_architect
reviewers: [product_owner, technical_architect]
created: 2026-12-13
updated: 2026-12-13
production_wave: Wave 2
related_decisions: [DEC-04, DEC-60]
related_requirements: [REQ-001, REQ-003]
related_documents: [ARC-001, ARC-006]
implementation_authority: not_granted
---

# ARC-002 — Application Architecture

## 1. Modular Monolith First (`DEC-60`)
MyCircle adopts a **modular, API-first** application architecture with clear domain boundaries, avoiding premature microservices until workload evidence justifies extraction (`DEC-63`).
