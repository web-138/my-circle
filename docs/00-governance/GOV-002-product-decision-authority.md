---
document_id: GOV-002
title: Product Decision Authority
version: 0.1
status: draft
owner: product_owner
reviewers: [product_owner]
created: 2026-12-13
updated: 2026-12-13
production_wave: Wave 0
related_decisions: [DEC-73]
related_requirements: []
related_documents: [GOV-001, DSC-001, MCR-HO-001]
implementation_authority: not_granted
---

# GOV-002 — Product Decision Authority

## 1. Purpose

Define who holds decision-making authority for MyCircle product direction, architecture, specifications, and implementation approvals (Decision `DEC-73`).

## 2. Authority Separation

| Decision Category | Primary Authority | Review / Sign-off Required |
|---|---|---|
| Product vision, scope, and confirmed discovery baseline (`DEC-01`–`DEC-74`) | Designated Product Owner | Architecture, Security/Privacy/Compliance review for material changes |
| Domain specifications (`DOM-001`–`DOM-024`) | Domain Lead | Cross-domain dependency review + Product Architecture consistency check |
| Shared platform standards (Identity, Permissions, Finance, AI, Security, Data) | Central Architecture / Security Leads | Product Owner approval |
| Compliance & Kenyan legal boundaries | Compliance / Legal Specialist | Product Owner approval |
| Implementation & release authorisation | Designated Product Owner | Release readiness & QA/Security gates |

## 3. Confirmed Decisions vs. Recommendations

- **Confirmed decisions** (`DEC-01`–`DEC-74`) are binding baseline constraints.
- **Recommendations and proposed technical solutions** must be explicitly labelled as proposals until formally approved in `project/decisions/`.
- **AI systems** have zero decision authority: AI cannot approve loans, disburse funds, resolve disputes, or override governance.
