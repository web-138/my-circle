# MyCircle — Canonical Documentation Repository Map

**Version:** 1.0  
**Status:** Proposed repository structure  
**Organisation model:** Hybrid  
**Implementation authority:** Not granted

```text
mycircle/
│
├── README.md
├── CONTRIBUTING.md
├── CHANGELOG.md
├── LICENSE
│
├── docs/
│   │
│   ├── 00-governance/
│   │   ├── GOV-001-documentation-governance.md
│   │   ├── GOV-002-product-decision-authority.md
│   │   ├── GOV-003-document-lifecycle.md
│   │   ├── GOV-004-change-control-policy.md
│   │   ├── GOV-005-document-ownership-matrix.md
│   │   ├── GOV-006-review-and-approval-process.md
│   │   └── GOV-007-traceability-policy.md
│   │
│   ├── 01-product/
│   │   ├── STR-001-product-vision.md
│   │   ├── STR-002-product-positioning.md
│   │   ├── STR-003-target-market-and-personas.md
│   │   ├── STR-004-problem-and-value-proposition.md
│   │   ├── STR-005-product-principles.md
│   │   ├── STR-006-market-entry-strategy.md
│   │   ├── STR-007-business-model.md
│   │   ├── STR-008-product-success-framework.md
│   │   └── STR-009-long-term-product-strategy.md
│   │
│   ├── 02-discovery/
│   │   ├── DSC-001-discovery-consolidation.md
│   │   ├── DSC-002-decision-register.md
│   │   ├── DSC-003-assumptions-register.md
│   │   ├── DSC-004-open-questions-register.md
│   │   ├── DSC-005-validation-findings.md
│   │   └── DSC-006-discovery-change-history.md
│   │
│   ├── 03-product-requirements/
│   │   ├── REQ-001-master-product-requirements.md
│   │   ├── REQ-002-functional-requirements.md
│   │   ├── REQ-003-non-functional-requirements.md
│   │   ├── REQ-004-user-and-role-requirements.md
│   │   ├── REQ-005-platform-permission-requirements.md
│   │   ├── REQ-006-mvp-scope-and-boundaries.md
│   │   ├── REQ-007-acceptance-criteria.md
│   │   └── REQ-008-requirement-traceability-matrix.md
│   │
│   ├── 04-domain-architecture/
│   │   ├── DOM-001-domain-architecture-overview.md
│   │   ├── DOM-002-domain-boundaries-and-ownership.md
│   │   ├── DOM-003-domain-interaction-map.md
│   │   ├── DOM-004-cross-domain-workflows.md
│   │   └── DOM-005-domain-event-catalogue.md
│   │
│   ├── 05-domains/
│   │   │
│   │   ├── circle-and-community/
│   │   ├── identity-and-membership/
│   │   ├── communication/
│   │   ├── financial-management/
│   │   ├── financial-governance/
│   │   ├── lending-administration/
│   │   ├── welfare-and-emergency/
│   │   ├── opportunities/
│   │   ├── goals-and-execution/
│   │   ├── project-management/
│   │   ├── skills-and-knowledge/
│   │   ├── meetings-and-events/
│   │   ├── governance-and-voting/
│   │   ├── dispute-resolution/
│   │   ├── collective-commerce/
│   │   ├── financial-and-participation-passport/
│   │   ├── trust-and-verification/
│   │   ├── notifications/
│   │   ├── search-and-discovery/
│   │   ├── analytics-and-reporting/
│   │   ├── subscriptions-and-entitlements/
│   │   ├── circle-lifecycle/
│   │   ├── platform-administration/
│   │   └── customer-support/
│   │
│   ├── 06-experience-and-design/
│   │   ├── UX-001-experience-strategy.md
│   │   ├── UX-002-information-architecture.md
│   │   ├── UX-003-navigation-model.md
│   │   ├── UX-004-design-system.md
│   │   ├── UX-005-web-experience.md
│   │   ├── UX-006-android-experience.md
│   │   ├── UX-007-ios-experience.md
│   │   ├── UX-008-member-journeys.md
│   │   ├── UX-009-administrator-journeys.md
│   │   ├── UX-010-financial-officer-journeys.md
│   │   ├── UX-011-accessibility-and-localisation.md
│   │   ├── UX-012-offline-experience.md
│   │   └── UX-013-voice-experience.md
│   │
│   ├── 07-technical-architecture/
│   │   ├── ARC-001-system-architecture.md
│   │   ├── ARC-002-application-architecture.md
│   │   ├── ARC-003-backend-architecture.md
│   │   ├── ARC-004-web-architecture.md
│   │   ├── ARC-005-mobile-architecture.md
│   │   ├── ARC-006-modular-domain-architecture.md
│   │   ├── ARC-007-event-driven-architecture.md
│   │   ├── ARC-008-authentication-and-authorisation.md
│   │   ├── ARC-009-realtime-architecture.md
│   │   ├── ARC-010-offline-synchronisation.md
│   │   ├── ARC-011-technology-decisions.md
│   │   └── ARC-012-architecture-evolution.md
│   │
│   ├── 08-data-architecture/
│   │   ├── DATA-001-data-architecture.md
│   │   ├── DATA-002-conceptual-data-model.md
│   │   ├── DATA-003-logical-data-model.md
│   │   ├── DATA-004-physical-data-model.md
│   │   ├── DATA-005-identity-and-relationship-model.md
│   │   ├── DATA-006-domain-data-ownership.md
│   │   ├── DATA-007-data-classification.md
│   │   ├── DATA-008-retention-and-deletion.md
│   │   ├── DATA-009-data-migration.md
│   │   └── DATA-010-data-lineage-and-provenance.md
│   │
│   ├── 09-api-and-integrations/
│   │   ├── API-001-api-governance.md
│   │   ├── API-002-api-design-standards.md
│   │   ├── API-003-api-versioning.md
│   │   ├── API-004-authentication-and-scopes.md
│   │   ├── API-005-webhooks-and-events.md
│   │   ├── API-006-payment-provider-abstraction.md
│   │   ├── API-007-mobile-money-integrations.md
│   │   ├── API-008-bank-and-card-integrations.md
│   │   ├── API-009-verification-integrations.md
│   │   └── API-010-third-party-integration-governance.md
│   │
│   ├── 10-security-and-privacy/
│   │   ├── SEC-001-security-architecture.md
│   │   ├── SEC-002-threat-model.md
│   │   ├── SEC-003-authentication-security.md
│   │   ├── SEC-004-authorisation-and-least-privilege.md
│   │   ├── SEC-005-encryption-and-key-management.md
│   │   ├── SEC-006-secrets-management.md
│   │   ├── SEC-007-privacy-by-design.md
│   │   ├── SEC-008-consent-and-data-rights.md
│   │   ├── SEC-009-audit-and-security-logging.md
│   │   ├── SEC-010-vulnerability-management.md
│   │   ├── SEC-011-incident-response.md
│   │   ├── SEC-012-security-assurance.md
│   │   └── SEC-013-minor-safeguarding.md
│   │
│   ├── 11-ai-and-intelligence/
│   │   ├── AI-001-ai-architecture.md
│   │   ├── AI-002-ai-governance-and-permissions.md
│   │   ├── AI-003-context-aware-intelligence.md
│   │   ├── AI-004-financial-intelligence.md
│   │   ├── AI-005-meeting-intelligence.md
│   │   ├── AI-006-goal-and-project-intelligence.md
│   │   ├── AI-007-opportunity-and-skills-matching.md
│   │   ├── AI-008-anomaly-detection.md
│   │   ├── AI-009-voice-and-language-intelligence.md
│   │   ├── AI-010-model-selection-and-orchestration.md
│   │   ├── AI-011-model-evaluation.md
│   │   ├── AI-012-ai-data-use-and-retention.md
│   │   └── AI-013-human-approval-and-auditability.md
│   │
│   ├── 12-compliance-and-legal/
│   │   ├── LEG-001-compliance-architecture.md
│   │   ├── LEG-002-kenya-regulatory-assessment.md
│   │   ├── LEG-003-data-protection-assessment.md
│   │   ├── LEG-004-financial-services-boundaries.md
│   │   ├── LEG-005-payment-provider-compliance.md
│   │   ├── LEG-006-commercial-responsibilities.md
│   │   ├── LEG-007-age-and-safeguarding-requirements.md
│   │   └── LEG-008-regulatory-obligations-register.md
│   │
│   ├── 13-quality-and-testing/
│   │   ├── QA-001-quality-engineering-strategy.md
│   │   ├── QA-002-test-architecture.md
│   │   ├── QA-003-unit-and-integration-testing.md
│   │   ├── QA-004-end-to-end-testing.md
│   │   ├── QA-005-financial-integrity-testing.md
│   │   ├── QA-006-governance-and-voting-testing.md
│   │   ├── QA-007-permission-and-privacy-testing.md
│   │   ├── QA-008-offline-and-sync-testing.md
│   │   ├── QA-009-accessibility-and-localisation-testing.md
│   │   ├── QA-010-security-testing.md
│   │   ├── QA-011-performance-testing.md
│   │   └── QA-012-release-acceptance.md
│   │
│   ├── 14-delivery-and-roadmap/
│   │   ├── DEL-001-product-roadmap.md
│   │   ├── DEL-002-mvp-delivery-plan.md
│   │   ├── DEL-003-phase-1-plan.md
│   │   ├── DEL-004-phase-2-plan.md
│   │   ├── DEL-005-phase-3-plan.md
│   │   ├── DEL-006-phase-4-plan.md
│   │   ├── DEL-007-phase-5-plan.md
│   │   ├── DEL-008-dependency-and-sequencing-plan.md
│   │   └── DEL-009-release-readiness-gates.md
│   │
│   ├── 15-infrastructure-and-operations/
│   │   ├── OPS-001-infrastructure-architecture.md
│   │   ├── OPS-002-environment-strategy.md
│   │   ├── OPS-003-container-and-deployment-strategy.md
│   │   ├── OPS-004-ci-cd-and-infrastructure-as-code.md
│   │   ├── OPS-005-monitoring-and-observability.md
│   │   ├── OPS-006-backup-and-recovery.md
│   │   ├── OPS-007-disaster-recovery.md
│   │   ├── OPS-008-reliability-targets.md
│   │   ├── OPS-009-capacity-and-scalability.md
│   │   └── OPS-010-incident-and-service-management.md
│   │
│   ├── 16-commercial-and-market/
│   │   ├── COM-001-business-model.md
│   │   ├── COM-002-pricing-and-packaging.md
│   │   ├── COM-003-subscriptions-and-entitlements.md
│   │   ├── COM-004-market-entry-plan.md
│   │   ├── COM-005-growth-strategy.md
│   │   ├── COM-006-partnership-strategy.md
│   │   └── COM-007-commercial-validation.md
│   │
│   ├── 17-pilot-and-validation/
│   │   ├── PIL-001-pilot-programme-strategy.md
│   │   ├── PIL-002-organisation-selection.md
│   │   ├── PIL-003-pilot-onboarding.md
│   │   ├── PIL-004-pilot-success-metrics.md
│   │   ├── PIL-005-usability-and-workflow-validation.md
│   │   ├── PIL-006-financial-and-governance-validation.md
│   │   ├── PIL-007-feedback-and-issue-management.md
│   │   ├── PIL-008-go-no-go-framework.md
│   │   └── PIL-009-pilot-findings.md
│   │
│   ├── 18-support-and-customer-success/
│   │   ├── SUP-001-support-strategy.md
│   │   ├── SUP-002-help-centre-architecture.md
│   │   ├── SUP-003-support-ticket-workflows.md
│   │   ├── SUP-004-financial-and-security-escalation.md
│   │   └── SUP-005-customer-success.md
│   │
│   ├── 19-release-and-change-management/
│   │   ├── REL-001-release-management.md
│   │   ├── REL-002-versioning-policy.md
│   │   ├── REL-003-feature-rollout-policy.md
│   │   ├── REL-004-database-migration-policy.md
│   │   ├── REL-005-rollback-and-recovery.md
│   │   └── REL-006-release-notes.md
│   │
│   ├── 20-reference/
│   │   ├── REF-001-product-glossary.md
│   │   ├── REF-002-domain-glossary.md
│   │   ├── REF-003-role-and-permission-glossary.md
│   │   ├── REF-004-business-rules-catalogue.md
│   │   ├── REF-005-event-catalogue.md
│   │   ├── REF-006-document-index.md
│   │   └── REF-007-external-reference-register.md
│   │
│   └── templates/
│       ├── product-specification-template.md
│       ├── domain-specification-template.md
│       ├── requirement-template.md
│       ├── architecture-decision-template.md
│       ├── user-journey-template.md
│       ├── api-specification-template.md
│       ├── data-model-template.md
│       ├── test-plan-template.md
│       ├── risk-assessment-template.md
│       ├── review-report-template.md
│       └── change-request-template.md
│
├── project/
│   ├── decisions/
│   │   ├── decision-register.md
│   │   └── architecture-decisions.md
│   ├── risks/
│   │   ├── product-risk-register.md
│   │   ├── technical-risk-register.md
│   │   ├── security-risk-register.md
│   │   └── compliance-risk-register.md
│   ├── assumptions/
│   │   └── assumption-register.md
│   ├── dependencies/
│   │   └── dependency-register.md
│   └── approvals/
│       ├── document-approvals.md
│       ├── implementation-authorisations.md
│       └── release-approvals.md
│
└── src/
    └── [Application implementation — not authorised]
```

## Domain folder standard

Each domain directory will use a consistent internal structure:

```text
circle-and-community/
│
├── README.md
├── DOM-002-circle-domain-specification.md
│
├── requirements/
├── workflows/
├── user-journeys/
├── business-rules/
├── data-models/
├── permissions/
├── api-contracts/
├── events/
├── testing/
├── decisions/
└── references/
```

Not every folder needs to be populated immediately. Empty folders should be created only when the corresponding documentation is planned or needed.

## Domain ownership rule

Each domain owns its detailed functional specification, workflows, business rules and domain-level acceptance criteria.

Central documentation owns platform-wide standards, shared policies and cross-domain contracts.

A domain cannot independently redefine a shared platform safeguard or authoritative cross-domain rule.

## Repository boundaries

- `docs/`: authoritative product and engineering documentation.
- `project/`: active management registers and approvals.
- `src/`: application code, only after explicit implementation authorisation.
