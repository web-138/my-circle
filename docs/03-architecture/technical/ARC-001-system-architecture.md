---
document_id: ARC-001
title: System Architecture
version: 0.1
status: draft
owner: technical_architect
reviewers: [product_owner, technical_architect]
created: 2026-12-13
updated: 2026-12-13
production_wave: Wave 2
related_decisions: [DEC-30, DEC-60, DEC-61]
related_requirements: [REQ-001, REQ-003]
related_documents: [DARC-001, OPS-001]
implementation_authority: not_granted
---

# ARC-001 — System Architecture

## 1. Purpose
Define the high-level system topology for MyCircle: unified backend APIs, modular domain services, shared identity/permissions, web and native mobile clients, and cloud-portable infrastructure (`DEC-60`, `DEC-61`).

## 2. Core Topology
- **Clients:** Web application + dedicated Android & iOS apps sharing a common backend (`DEC-30`).
- **Core Stack:** Containerised modular backend, PostgreSQL (primary relational store), Redis (cache/queues), Object Storage (media/documents) (`DEC-61`).
- **External Integrations:** Payment providers (mobile money, bank, card), messaging/email, and verification services behind governed abstractions (`DEC-34`, `DEC-39`).
