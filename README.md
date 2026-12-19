# MyCircle — Connect • Share • Grow

**Stage:** Discovery Consolidation & Documentation Planning  
**Implementation Authority:** NOT GRANTED  

MyCircle is a social-economic ecosystem designed to help organised communities (chamas, savings groups, welfare associations, investment clubs, and professional/interest groups) connect, manage shared responsibilities, build trust, and create economic and social value.

## Repository Structure

- `docs/` — Authoritative product, domain, UX, technical, data, security, AI, compliance, QA, delivery, operations, commercial, pilot, support, release, and reference documentation (`00-governance/` through `20-reference/` and `templates/`).
- `project/` — Active project management registers (`decisions/`, `risks/`, `assumptions/`, `dependencies/`, `approvals/`).

> **Note:** Application source code (`src/`) is intentionally omitted until explicit implementation authority is granted.

## Key Starting Points

- **Team Handover & Context:** [MCR-HO-001](docs/11-research/MCR-HO-001-team-handover.md)
- **Discovery Consolidation (74 Decisions):** [DSC-001](docs/11-research/DSC-001-discovery-consolidation.md)
- **Documentation Blueprint:** [DOC-001](docs/01-product/governance/DOC-001-repository-blueprint.md)
- **Production & Review Plan (Waves 0–6):** [DOC-002](docs/01-product/governance/DOC-002-documentation-production-plan.md)
- **Canonical Repository Map:** [DOC-003](docs/01-product/governance/DOC-003-canonical-repository-map.md)
- **Document Index:** [REF-006](docs/07-engineering/reference/REF-006-document-index.md)

## Rules of Engagement

1. **Implementation authority is NOT granted.** Do not add application code, database schemas, or infrastructure provisioning without formal authorisation in `project/approvals/implementation-authorisations.md`.
2. **Single source of truth.** Reference canonical specifications rather than duplicating them across domains.
3. **Follow the metadata standard.** Every major specification begins with the YAML frontmatter defined in [DOC-001](docs/01-product/governance/DOC-001-repository-blueprint.md).
