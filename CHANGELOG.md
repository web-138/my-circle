# Changelog

All notable changes to the MyCircle documentation repository are recorded here.

## [0.1.0] - 2026-12-13

### Added
- Bootstrapped canonical repository structure (`docs/00-governance/` through `docs/20-reference/`, `docs/templates/`, and `project/` registers).
- Created root `README.md`, `CONTRIBUTING.md`, and `CHANGELOG.md`.
- Initialized all planned document stubs with standard YAML metadata (`status: planned`, `implementation_authority: not_granted`).
- Initialized 24 domain folders under `docs/05-domains/` with `README.md` and `DOM-###` domain specification stubs.
- Initialized `docs/templates/` (11 specification/review templates) and `project/` registers.

### Reconciled & Cleaned
- Moved loose root drafts into canonical paths:
  - `product-discovery-consolidation-v1.md` → `docs/02-discovery/DSC-001-discovery-consolidation.md`
  - `product-cosolidation.md` → `docs/02-discovery/MCR-HO-001-team-handover.md`
  - `Architecture-repo-blueprint.md` → `docs/00-governance/DOC-001-repository-blueprint.md`
  - `dependency-driven-documentation.md` → `docs/00-governance/DOC-002-documentation-production-plan.md`
  - `documentation-structure.md` → `docs/00-governance/DOC-003-canonical-repository-map.md`
- Adopted `00`–`20` directory numbering from `DOC-003` (`05-domains/` dedicated).
- Resolved `DOM-` vs `DARC-` ID collision: `04-domain-architecture/` uses `DARC-001`–`DARC-005`; `05-domains/` uses `DOM-001`–`DOM-024`.
- Omitted `src/` until explicit implementation authority is granted.
