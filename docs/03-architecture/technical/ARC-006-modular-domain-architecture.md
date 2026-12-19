---
document_id: ARC-006
title: Modular Domain Architecture
version: 0.2
status: draft
owner: technical_architect
reviewers: [product_owner, technical_architect]
created: 2026-12-13
updated: 2026-12-14
production_wave: Wave 2
related_decisions: [DEC-04, DEC-32, DEC-60, DEC-66]
related_requirements: [REQ-001, REQ-005]
related_documents: [DARC-001, ARC-002, ARC-003, DATA-006]
implementation_authority: not_granted
---

# ARC-006 — Modular Domain Architecture

## 1. Module Isolation Rules

Each of the 24 NestJS domain modules owns its **controllers, services, domain rules, and PostgreSQL tables**. Cross-domain communication occurs **only** via exported service interfaces or domain events (`DARC-005`)—never direct cross-domain table joins (`DATA-006`).

## 2. Backend Module Map (Grouped by Rollout Phase, `DEC-32`)

| Phase | Module (`DOM-###`) | Owned Data / Tables | Primary API Surface | Key Emitted Events |
|---|---|---|---|---|
| **1** | `circle-and-community` (`DOM-001`) | `circles`, `circle_configs`, `circle_connections` | `/circles`, `/circles/:id/connections` | `circle.created`, `circle.connection_approved` |
| **1** | `identity-and-membership` (`DOM-002`) | `users`, `memberships`, `roles`, `permissions` | `/users/me`, `/circles/:id/members`, `/roles` | `identity.account_registered`, `membership.approved` |
| **1** | `communication` (`DOM-003`) | `announcements`, `threads`, `messages` | `/circles/:id/announcements`, `/messages` | `communication.announcement_posted` |
| **1** | `trust-and-verification` (`DOM-017`) | `verification_requests`, `badges` | `/verifications` | `trust.verification_approved` |
| **1** | `subscriptions-and-entitlements` (`DOM-021`) | `subscriptions`, `entitlements` | `/circles/:id/subscription` | `subscription.activated` |
| **1** | `circle-lifecycle` (`DOM-022`) | `invitations`, `handovers`, `lifecycle_logs` | `/circles/:id/handover`, `/archive` | `circle.handover_completed` |
| **2** | `financial-management` (`DOM-004`) | `ledgers`, `contributions`, `payment_intents`, `reconciliations` | `/circles/:id/finance/*` | `finance.contribution_recorded`, `finance.payment_verified` |
| **2** | `financial-governance` (`DOM-005`) | `approval_policies`, `disbursement_approvals` | `/circles/:id/approvals/*` | `finance.disbursement_approved` |
| **2** | `lending-administration` (`DOM-006`) | `loans`, `guarantors`, `repayment_schedules` | `/circles/:id/loans/*` | `lending.loan_approved`, `lending.repayment_recorded` |
| **2** | `welfare-and-emergency` (`DOM-007`) | `welfare_cases`, `welfare_contributions` | `/circles/:id/welfare/*` | `welfare.request_submitted`, `welfare.assistance_approved` |
| **2** | `governance-and-voting` (`DOM-013`) | `votes`, `ballots`, `resolutions` | `/circles/:id/votes/*`, `/resolutions` | `governance.vote_opened`, `governance.resolution_adopted` |
| **2** | `dispute-resolution` (`DOM-014`) | `disputes`, `evidence`, `mediations` | `/circles/:id/disputes/*` | `dispute.filed`, `dispute.resolved` |
| **3** | `opportunities` (`DOM-008`) | `opportunities`, `applications` | `/opportunities/*` | `opportunity.published`, `opportunity.application_submitted` |
| **3** | `goals-and-execution` (`DOM-009`) | `goals`, `milestones` | `/circles/:id/goals/*` | `execution.goal_created`, `execution.milestone_completed` |
| **3** | `project-management` (`DOM-010`) | `projects`, `tasks`, `dependencies` | `/circles/:id/projects/*` | `execution.project_created`, `execution.task_completed` |
| **3** | `skills-and-knowledge` (`DOM-011`) | `skill_profiles`, `mentorships`, `sessions` | `/skills/*`, `/mentorships/*` | `skills.mentorship_matched` |
| **3** | `meetings-and-events` (`DOM-012`) | `meetings`, `agendas`, `minutes` | `/circles/:id/meetings/*` | `governance.meeting_scheduled`, `governance.minutes_published` |
| **4** | `notifications` (`DOM-018`) | `notifications`, `preferences` | `/notifications/*` | `notification.dispatched` |
| **4** | `search-and-discovery` (`DOM-019`) | `search_indices` (permission-filtered) | `/search` | `search.query_executed` |
| **4** | `analytics-and-reporting` (`DOM-020`) | `report_snapshots`, `metrics` | `/circles/:id/reports/*` | `analytics.report_generated` |
| **4** | `platform-administration` (`DOM-023`) | `staff_actions`, `policies` | `/admin/*` | `admin.staff_access_granted` |
| **4** | `customer-support` (`DOM-024`) | `tickets`, `ticket_comments` | `/support/tickets/*` | `support.ticket_created` |
| **5** | `collective-commerce` (`DOM-015`) | `suppliers`, `quotations`, `commitments`, `orders` | `/commerce/*` | `commerce.commitment_created` |
| **5** | `financial-and-participation-passport` (`DOM-016`) | `passport_shares`, `passport_disputes` | `/passport/*` | `passport.shared` |
