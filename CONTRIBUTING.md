# Contributing to MyCircle Documentation

## Authority & Scope

This repository is currently in **Discovery Consolidation & Documentation Planning**.  
**Implementation authority is NOT granted.**

## Document Standards

1. **Metadata Frontmatter:** Every major specification must include the standard YAML frontmatter:
   - `document_id`, `title`, `version`, `status`, `owner`, `reviewers`, `created`, `updated`, `related_decisions`, `related_requirements`, `related_documents`, `implementation_authority`
2. **Document Lifecycle:** `planned` → `draft` → `internal_review` → `team_review` → `approved` → `superseded` / `archived`.
3. **Identifier Conventions:**
   - `GOV-###` (`00-governance/`), `STR-###` (`01-product/`), `DSC-###` (`02-discovery/`), `REQ-###` (`03-product-requirements/`), `DARC-###` (`04-domain-architecture/`), `DOM-###` (`05-domains/`), `UX-###` (`06-experience-and-design/`), `ARC-###` (`07-technical-architecture/`), `DATA-###` (`08-data-architecture/`), `API-###` (`09-api-and-integrations/`), `SEC-###` (`10-security-and-privacy/`), `AI-###` (`11-ai-and-intelligence/`), `LEG-###` (`12-compliance-and-legal/`), `QA-###` (`13-quality-and-testing/`), `DEL-###` (`14-delivery-and-roadmap/`), `OPS-###` (`15-infrastructure-and-operations/`), `COM-###` (`16-commercial-and-market/`), `PIL-###` (`17-pilot-and-validation/`), `SUP-###` (`18-support-and-customer-success/`), `REL-###` (`19-release-and-change-management/`), `REF-###` (`20-reference/`).
4. **Domain Ownership:** Domains own their detailed specifications, workflows, and business rules, but may never override central platform safeguards (identity, permissions, financial integrity, privacy, or AI governance).
5. **Change Control:** Proposed changes to confirmed discovery decisions (`DEC-01` through `DEC-74`) must be logged in `project/decisions/decision-register.md` and approved by the Product Owner.
