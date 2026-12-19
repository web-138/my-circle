---
document_id: REF-003
title: Role and Permission Glossary
version: 0.1
status: draft
owner: security_lead
reviewers: [product_owner]
created: 2026-12-13
updated: 2026-12-13
production_wave: Wave 0
related_decisions: [DEC-73]
related_requirements: []
related_documents: [DSC-001, REQ-005]
implementation_authority: not_granted
---

# REF-003 — Role and Permission Glossary

## Core Circle Roles (`DEC-07`)

Role names alone never grant unrestricted access; all permissions require explicit definition.

- **Owner:** Founding/ultimate Circle steward; subject to platform safeguards and succession rules (`DEC-46`).
- **Administrator:** Manages Circle configuration, membership, and operations; cannot unilaterally bypass financial approvals or adjudicate disputes involving themselves (`DEC-15`, `DEC-37`).
- **Treasurer / Finance Officer:** Manages financial records, reconciliation, and reporting; subject to self-approval restrictions and multi-party disbursement safeguards (`DEC-15`).
- **Secretary:** Manages meetings, agendas, minutes, resolutions, and governance records (`DEC-25`, `DEC-36`).
- **Moderator:** Manages community discussions and content guidelines within the Circle.
- **Member:** Standard participant with access to permitted Circle views, contributions, voting, opportunities, and personal dashboard.
- **Custom Roles:** Circle-defined roles built from explicit permission sets within platform-wide safeguards (`DEC-06`, `DEC-07`).
- **Platform Staff:** Internal operations/support personnel; strictly separated from Circle governance with audited, justified access (`DEC-47`).
