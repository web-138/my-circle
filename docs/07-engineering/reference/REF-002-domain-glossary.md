---
document_id: REF-002
title: Domain Glossary
version: 0.1
status: draft
owner: product_owner
reviewers: [product_owner]
created: 2026-12-13
updated: 2026-12-13
production_wave: Wave 0
related_decisions: [DEC-73]
related_requirements: []
related_documents: [DARC-001, REF-001]
implementation_authority: not_granted
---

# REF-002 — Domain Glossary

## Domain & Technical Terms

- **External Payment Coordination:** Recording and reconciling financial activity executed through external payment providers (mobile money, bank transfers, cards) without MyCircle directly holding community funds (`DEC-14`, `DEC-34`).
- **Provider-Verified Confirmation:** Transaction confirmation received and verified from an integrated payment provider, distinct from manual reconciliation (`DEC-14`).
- **Manual Reconciliation:** Explicit human verification and recording of an off-platform payment; screenshots alone are insufficient proof (`DEC-14`).
- **Circle Connection Levels:** Configurable inter-Circle relationship tiers (`Discover`, `Follow`, `Connect`, `Partner`, `Collaborate`) that never merge memberships or expose private financial records (`DEC-10`).
- **Permission-Inheriting AI:** AI services that strictly inherit the requesting user's access permissions, cite evidence, and require human approval for consequential actions (`DEC-23`, `DEC-56`).
- **Risk-Adaptive Specification Depth:** Documentation depth scaled to domain risk: *Comprehensive* (high-risk), *Detailed* (medium-risk), *Lean* (low-risk).
