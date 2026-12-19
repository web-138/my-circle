---
document_id: REQ-004
title: User and Role Requirements
version: 0.1
status: draft
owner: product_owner
reviewers: [product_owner]
created: 2026-12-13
updated: 2026-12-13
production_wave: Wave 1
related_decisions: [DEC-03, DEC-07, DEC-47, DEC-49]
related_requirements: []
related_documents: [REF-003, REQ-005]
implementation_authority: not_granted
---

# REQ-004 — User and Role Requirements

## 1. Role Requirements

- **Balanced UX (`DEC-03`):** Web supports deep administration/reporting; mobile supports fast everyday participation.
- **Core + Custom Roles (`DEC-07`):** Owner, Administrator, Treasurer/Finance Officer, Secretary, Moderator, Member, plus custom permission-scoped roles. Role labels alone grant zero implicit access.
- **Guided Onboarding (`DEC-38`):** Role-aware onboarding tailored to Members, Administrators, and Treasurers.
- **Minor Safeguarding (`DEC-49`):** Minors restricted to approved Circle types with guardian oversight and restricted DM/financial/opportunity permissions.
- **Platform Staff (`DEC-47`):** Separated, least-privilege, audited access; staff cannot exercise Circle governance authority.
