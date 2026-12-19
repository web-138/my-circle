---
document_id: REF-004
title: Business Rules Catalogue
version: 0.1
status: draft
owner: product_owner
reviewers: [product_owner]
created: 2026-12-13
updated: 2026-12-13
production_wave: Wave 0
related_decisions: [DEC-73]
related_requirements: []
related_documents: [DSC-001, MCR-HO-001]
implementation_authority: not_granted
---

# REF-004 — Business Rules Catalogue

## Platform-Wide Mandatory Safeguards

1. **BR-001 (Private by Default):** Newly created Circles default to private; Circle discovery must not expose private content (`DEC-05`).
2. **BR-002 (Cross-Circle Isolation):** Membership in one Circle must never automatically reveal membership or activity in another (`DEC-08`).
3. **BR-003 (No Fund Custody):** MyCircle coordinates and records payments via external providers; it does not directly custody community funds (`DEC-14`, `DEC-28`).
4. **BR-004 (Verified Payments):** Screenshots alone are never sufficient proof of payment; confirmations must be provider-verified or explicitly manually reconciled (`DEC-14`).
5. **BR-005 (No Self-Approval):** Financial officers and administrators cannot self-approve significant or risky disbursements; multi-party approvals apply (`DEC-15`).
6. **BR-006 (No Automatic Credit Scoring):** Community participation or contributions must not automatically generate credit scores (`DEC-16`, `DEC-29`).
7. **BR-007 (Impartial Disputes):** Administrators cannot control or decide dispute cases involving themselves (`DEC-37`).
8. **BR-008 (AI Human Gate):** AI cannot approve loans, disburse funds, decide disputes, or override governance (`DEC-23`, `DEC-37`, `DEC-56`).
9. **BR-009 (Notification Integrity):** AI prioritisation must never silently suppress critical financial, security, or governance notifications (`DEC-26`).
10. **BR-010 (Minor Safeguarding):** Minors may only participate in approved Circle types with restricted messaging, financial, and opportunity controls (`DEC-49`).
11. **BR-011 (Safeguards Not Paywalled):** Essential financial transparency, privacy, and governance safeguards cannot be restricted to paid tiers (`DEC-31`, `DEC-45`).
12. **BR-012 (Offline Pending State):** Offline financial approvals and transactions remain pending until validated by the server (`DEC-44`).
