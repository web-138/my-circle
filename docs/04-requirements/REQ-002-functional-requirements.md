---
document_id: REQ-002
title: Functional Requirements
version: 0.1
status: draft
owner: product_owner
reviewers: [product_owner]
created: 2026-12-13
updated: 2026-12-13
production_wave: Wave 1
related_decisions: [DEC-04..DEC-29, DEC-36..DEC-46]
related_requirements: []
related_documents: [REQ-001, DARC-001]
implementation_authority: not_granted
---

# REQ-002 — Functional Requirements

## 1. Baseline Functional Requirements

| Req ID | Capability Area | Requirement Summary | Source Decisions |
|---|---|---|---|
| FR-001 | Circle Configuration | Create Circles via templates or custom config; default to private; separate discovery from admission. | `DEC-04`, `DEC-05`, `DEC-42` |
| FR-002 | Unified Identity | One account across multiple Circles with isolated Circle-specific profiles, roles, and records. | `DEC-08`, `DEC-09` |
| FR-003 | Inter-Circle Connections | Support Discover, Follow, Connect, Partner, Collaborate with representative approval; never merge memberships or finances. | `DEC-10`, `DEC-11` |
| FR-004 | Integrated Communication | Distinguish conversations, formal decisions, tasks, meetings, and official governance records. | `DEC-12`, `DEC-25` |
| FR-005 | Financial Recordkeeping | Optional per-Circle finance module; external payment coordination; provider-verified or explicit manual reconciliation (no screenshot-only proof). | `DEC-13`, `DEC-14`, `DEC-34` |
| FR-006 | Financial Governance | Configurable approvals with self-approval blocks and multi-party sign-off for significant disbursements. | `DEC-15` |
| FR-007 | Lending & Welfare | Loan recordkeeping/guarantors/repayment schedules without auto credit scoring; confidential Welfare & Emergency module. | `DEC-16`, `DEC-17` |
| FR-008 | Opportunities & Skills | Audience-scoped opportunities end-to-end; skills profiles, mentorship, knowledge exchange. | `DEC-18`, `DEC-19`, `DEC-22` |
| FR-009 | Goals & Projects | Actionable goals linked to projects, tasks, milestones, dependencies, and optional financial plans. | `DEC-20`, `DEC-21` |
| FR-010 | Governance & Disputes | Formal voting (quorum, majority/supermajority, secret/open), impartial disputes excluding involved admins. | `DEC-36`, `DEC-37` |
| FR-011 | Migration & Lifecycle | Assisted CSV/Excel migration with validation/human approval; full Circle lifecycle & leadership handover. | `DEC-43`, `DEC-46` |
| FR-012 | AI & Voice | Permission-inheriting AI insights, meeting summaries, English/Kiswahili voice with human confirmation on sensitive actions. | `DEC-23`, `DEC-27`, `DEC-56` |
