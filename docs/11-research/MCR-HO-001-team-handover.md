# MyCircle — Master Product Discovery Consolidation

**Document ID:** MC-PDC-001  
**Document type:** Product Vision and Discovery Baseline  
**Status:** Consolidated — Pending Consistency and Gap Audit  
**Discovery decisions:** 74  
**Market entry:** Kenya-first  
**Implementation authority:** NOT GRANTED

---

## 1. Executive product definition

### 1.1 Product identity

MyCircle is a **social-economic ecosystem for organised communities**.

It is designed to connect people, organisations, resources, opportunities, skills, financial activities and collective initiatives within a trusted digital environment.

MyCircle is not intended to be merely:
- A chama contribution tracker.
- A generic social network.
- A messaging application.
- A financial management application.
- A conventional marketplace.

Its purpose is to help communities organise themselves, govern their activities, manage resources, discover opportunities and achieve measurable social and economic outcomes.

### 1.2 Initial target market

The initial audience is organised communities in Kenya, including:
- Chamas and savings groups.
- Welfare groups.
- Investment clubs.
- Associations.
- Community organisations.
- Established membership-based organisations.

The initial market is not a permanent restriction on future expansion.

### 1.3 Product philosophy

MyCircle follows five foundational pillars:

1. **Money:** Financial accountability, contributions, lending records and coordinated commerce.
2. **Community:** Membership, relationships, communication and collaboration.
3. **Opportunity:** Economic participation, skills, services, employment and partnerships.
4. **Trust:** Verification, governance, accountability, privacy and integrity.
5. **Intelligence:** Context-aware insights, reporting, recommendations and assisted workflows.

The product must balance the needs of ordinary members and administrators.

### 1.4 Guiding positioning

**MyCircle — Connect • Share • Grow**

More than saving together. Growing together.

---

## 2. Consolidated decisions — 74 confirmed choices

### A. Product identity and community architecture

| No. | Area | Confirmed decision |
|---:|---|---|
| 1 | Product identity | Social-economic ecosystem. |
| 2 | Initial audience | Organised communities, Kenya-first. |
| 3 | Product perspective | Balanced member and administrator experience. |
| 4 | Community structure | Configurable Circles on shared infrastructure. |
| 5 | Circle access | Configurable access; new Circles default to private. |
| 6 | Governance | Configurable governance with mandatory platform safeguards. |
| 7 | Roles | Hybrid core roles and custom roles. |
| 8 | Identity | Unified MyCircle identity with Circle-specific profiles. |
| 9 | People discovery | Configurable, member-controlled discovery and visibility. |
| 10 | Circle relationships | Configurable relationships between Circles. |
| 11 | Inter-Circle authority | Hybrid member proposals, representative approval and delegated authority. |
| 12 | Communication | Integrated communications, discussions, messaging, meetings, tasks and official records. |

**Architectural implications**

- A Circle is a configurable organisational environment, not a separate application.
- Membership, visibility and authority must remain distinct.
- Core roles include Owner, Administrator, Treasurer/Finance Officer, Secretary, Moderator and Member, with controlled custom roles.
- Membership in one Circle must not automatically expose membership in another.
- Formal inter-Circle relationships require appropriate authority.
- Conversations, official decisions, tasks and governance records must remain distinct information objects.

### B. Financial and economic architecture

| No. | Area | Confirmed decision |
|---:|---|---|
| 13 | Financial architecture | Optional financial modules per Circle. |
| 14 | Financial transactions | Recordkeeping and external-provider payment coordination. |
| 15 | Financial governance | Configurable approvals with mandatory safeguards. |
| 16 | Community lending | Loan recordkeeping and administration, not automatic lending decisions. |
| 17 | Welfare | Dedicated Welfare and Emergency module. |
| 18 | Opportunity distribution | Configurable audience and distribution. |
| 19 | Opportunity engagement | End-to-end opportunity lifecycle management. |
| 20 | Goals | Integrated goals and execution system. |
| 21 | Projects | Comprehensive project management. |
| 22 | Skills | Skills exchange, mentorship and knowledge-sharing platform. |
| 28 | Collective commerce | Coordinated community commerce. |
| 29 | Financial Passport | Member-controlled financial and participation records. |
| 34 | Payment integrations | Multi-provider payment ecosystem. |
| 53 | Commercial transactions | Managed transaction coordination. |

**Architectural implications**

- Financial functionality is optional and configurable for each Circle.
- MyCircle does not directly hold community funds under the current product direction.
- Payment providers execute payment transactions; MyCircle coordinates, records and reconciles them.
- Provider-confirmed payments and manually verified payments must be distinguishable.
- Financial approval workflows require separation of duties and auditable records.
- Self-approval restrictions apply to relevant financial operations.
- Lending records may include requests, guarantors, agreements, repayment schedules, balances and reconciliation.
- MyCircle does not automatically convert participation into a credit score.
- Welfare requests, fundraising and assistance records require restricted access where appropriate.
- Opportunities support publication, applications, review, shortlisting, follow-up and outcomes.
- Goals connect to projects, tasks, budgets and relevant opportunities.
- Projects support teams, assignments, dependencies, milestones, timelines, documents and reporting.
- Skills exchange supports mentorship, paid, free and voluntary exchanges, workshops, referrals and feedback.
- Collective commerce supports quotations, comparisons, commitments, payment coordination, delivery and supplier feedback.
- Commercial transactions include cancellations, complaints and refund coordination, with responsibilities to be legally and operationally defined.
- The Financial Passport is portable and member-controlled. Sharing is permission-based and does not imply creditworthiness.

### C. Intelligence, trust and participation

| No. | Area | Confirmed decision |
|---:|---|---|
| 23 | AI and intelligence | Context-aware community intelligence. |
| 24 | Trust and verification | Layered, contextual verification and trust architecture. |
| 25 | Meetings and events | Integrated community meetings and events. |
| 26 | Notifications | Intelligent notification ecosystem. |
| 27 | Voice and accessibility | Multilingual voice-enabled ecosystem. |
| 36 | Voting | Configurable governance and decision engine. |
| 37 | Disputes | Structured dispute-resolution system. |
| 38 | Onboarding | Guided, role-aware onboarding. |
| 43 | Migration | Comprehensive community data migration. |
| 48 | Age and safeguarding | Age-aware participation architecture. |
| 54 | Identity assurance | Layered, risk-based verification. |
| 55 | AI governance | Permission-aware AI governance. |
| 56 | AI infrastructure | Hybrid AI infrastructure. |

**Architectural implications**

AI capabilities may include:
- Financial analysis and projections.
- Meeting summaries and action items.
- Goal and project insights.
- Skills and opportunity matching.
- Governance and document assistance.
- Unusual-activity detection and human-review alerts.

AI must inherit the requesting user's permissions. It cannot independently approve loans, authorise disbursements, make binding governance decisions or override permissions.

Trust and verification must distinguish:
- Individual identity.
- Circle legitimacy.
- Representative authority.
- Opportunity publisher credibility.
- Activity integrity.
- Reputation and dispute history.

Verification of one attribute must not imply universal trustworthiness.

Meetings support agendas, attendance, minutes, resolutions, voting and action items. Notifications support central inboxes, role awareness, priorities, digests, quiet hours and configurable channels.

Voice and language capabilities include English and Kiswahili, speech-to-text, text-to-speech, transcription, translation and assisted enquiries. Sensitive actions require confirmation and auditability.

Governance decisions distinguish informal polls, consultative discussions, formal votes, financial approvals and binding resolutions.

Dispute handling includes private submissions, evidence, impartial review, mediation, escalation, appeals and confidentiality. Administrators must not control cases involving themselves.

Onboarding supports members, administrators, Treasurers and other roles, including Circle configuration and migration.

Migration supports CSV/Excel, membership, financial history, projects, goals, documents and meeting records. Imported information retains provenance and is not automatically verified.

Minors may participate only in approved contexts with age-appropriate access, applicable guardian oversight and additional safeguarding controls.

### D. Access, commercial model and platform experience

| No. | Area | Confirmed decision |
|---:|---|---|
| 30 | Platform access | Integrated web and mobile ecosystem. |
| 31 | Monetisation | Diversified ecosystem revenue model. |
| 32 | Rollout | Phased ecosystem rollout. |
| 33 | Geographic launch | Kenya-first, single-country launch. |
| 35 | Data governance | Privacy-by-design and comprehensive security. |
| 39 | Integrations | Extensible integration ecosystem. |
| 40 | Analytics | Comprehensive analytics and reporting. |
| 41 | MVP | Integrated ecosystem MVP with controlled breadth. |
| 42 | Circle configuration | Hybrid templates and custom configuration. |
| 44 | Offline experience | Offline-capable experience. |
| 45 | Circle lifecycle | Comprehensive Circle lifecycle management. |
| 46 | Platform operations | Comprehensive platform administration and operational control. |
| 47 | Compliance | Integrated compliance and legal governance. |
| 49 | Support | Integrated multi-level support ecosystem. |
| 50 | Experience philosophy | Adaptive, role-aware experience. |
| 51 | Member home | Unified personal and community dashboard. |
| 52 | Search | Unified contextual search and discovery. |
| 57 | Localisation | Comprehensive localisation architecture. |
| 58 | Design | Warm, modern, human-centred design. |

**Architectural implications**

- Web provides a comprehensive organisational and administrative workspace.
- Android and iOS support daily member experiences.
- All platforms share identity, permissions, records and backend services.
- Monetisation combines free access, organisational subscriptions, premium capabilities, transparent marketplace fees, supplier subscriptions and partner revenue.
- Personal and financial data must not be sold.
- Kenya-first localisation includes KES, local workflows, English and Kiswahili.
- Templates provide starting configurations, not exemptions from safeguards.
- Offline actions remain pending until synchronised and validated by the server.
- Circle lifecycle covers invitations, membership, leadership succession, suspension, reactivation, archiving, dissolution and restructuring.
- Platform staff access is restricted, justified and audited.
- Compliance covers consent, data-subject rights, retention, deletion, breach management, provider records and financial-service boundaries.
- Support separates ordinary queries from financial, security and safeguarding incidents.
- Search must enforce underlying permissions.
- The unified dashboard must not expose private records across Circles.
- The design system must be shared across platforms while supporting role-specific workflows.

### E. Engineering and technical foundations

| No. | Area | Confirmed decision |
|---:|---|---|
| 59 | Technical architecture | Modular, API-first platform architecture. |
| 60 | Infrastructure | Hybrid, cloud-portable infrastructure. |
| 61 | Reliability | High-assurance reliability architecture. |
| 62 | Scalability | Progressive, workload-aware scalability. |
| 63 | Quality | Comprehensive quality engineering. |
| 64 | Security | Defence-in-depth security and independent assurance. |
| 65 | Data architecture | Domain-oriented shared data architecture. |
| 66 | Developer ecosystem | Governed API and integration ecosystem. |
| 67 | Business intelligence | Comprehensive analytics and measurement ecosystem. |
| 68 | Releases | Controlled, continuous product evolution. |
| 69 | Technology ownership | Open-source foundations with proprietary product ownership. |

**Architectural implications**

- Clearly separated business domains with shared identity and permission foundations.
- API-first backend and event-driven communication where appropriate.
- Independent AI orchestration layer.
- Containerised, cloud-portable services.
- Infrastructure-as-code, CI/CD and environment separation.
- PostgreSQL, Redis and object-storage capabilities as architectural considerations, subject to detailed engineering validation.
- Automated backups, point-in-time recovery, tested disaster recovery and measurable RTO/RPO.
- Workload-specific scaling and performance testing.
- Automated unit, integration, end-to-end, contract, security, financial and offline tests.
- Fine-grained authorisation, least privilege, encryption, secrets management and supply-chain security.
- Domain ownership, data lineage, versioned contracts and controlled cross-domain access.
- Scoped APIs, webhooks, partner sandboxes, rate limits and revocation.
- Governed metrics, privacy-preserving aggregate analytics and source-traceable reporting.
- Feature flags, pilot releases, rollback procedures and backward-compatible migrations.
- Open-source infrastructure is preferred where practical; MyCircle retains ownership of its product-specific code and intellectual property.

### F. Commercial growth, launch and governance

| No. | Area | Confirmed decision |
|---:|---|---|
| 70 | Growth | Structured ecosystem growth. |
| 71 | Market entry | Controlled, pilot-led launch. |
| 72 | Pilot methodology | Structured, representative pilot programme. |
| 73 | Product governance | Structured product governance. |
| 74 | Success philosophy | Balanced commercial and community impact. |

**Architectural and operational implications**

Growth will rely on trusted organisational relationships, referrals, migration assistance, partnerships, ambassadors and controlled discovery.

Launch begins with selected Kenyan organisations and expands after structured validation.

Pilot measurement includes baseline metrics, workflow tests, member satisfaction, retention, financial integrity, governance participation and actual community outcomes.

Product governance requires accountable ownership, documented decisions, cross-functional reviews and controlled requirement changes.

Success must balance business sustainability with:
- Healthy and active communities.
- Financial accountability.
- Welfare outcomes.
- Completed opportunities and projects.
- Skills and knowledge exchange.
- Member participation.
- Trust and governance quality.

---

## 3. Consolidated product capability map

The 74 decisions establish the following connected product ecosystem.

| Product domain | Principal capabilities |
|---|---|
| Identity and membership | Accounts, profiles, verification, applications, invitations, membership lifecycle |
| Circles | Creation, templates, configuration, roles, permissions, governance, relationships |
| Communication | Announcements, discussions, messaging, activity and official records |
| Finance | Contributions, savings records, financial reporting, reconciliation and approvals |
| Lending | Requests, guarantors, loan records, repayment schedules and balances |
| Welfare | Emergency requests, fundraising, assistance, approvals and restricted records |
| Opportunities | Listings, distribution, applications, selection and outcomes |
| Goals | Objectives, targets, milestones and progress |
| Projects | Teams, tasks, dependencies, budgets, documents and reporting |
| Skills exchange | Skills profiles, mentorship, learning, services and referrals |
| Meetings | Events, agendas, attendance, minutes, voting and actions |
| Governance | Rules, elections, votes, resolutions and approvals |
| Trust | Verification, authority, reputation, moderation and disputes |
| Collective commerce | Suppliers, quotations, group purchases, orders and fulfilment |
| Financial Passport | Portable, permission-controlled participation records |
| Intelligence | AI assistance, analysis, recommendations and anomaly alerts |
| Search and discovery | Permission-aware search, member and Circle discovery |
| Notifications | Priority, reminders, digests, preferences and escalation |
| Reporting | Financial, organisational, project, welfare and impact analytics |
| Platform operations | Support, compliance, subscriptions, monitoring and security |

These are product domains, not yet a final microservice or code-module decomposition.

---

## 4. Cross-cutting non-negotiable principles

1. **Member protection:** Platform-level safeguards cannot be removed by Circle configuration or subscription downgrade.
2. **Permission inheritance:** Search, AI, integrations and reporting must respect the requesting user's authorisation.
3. **Financial integrity:** Financial records require traceability, reconciliation and independent approval where appropriate.
4. **No direct custody:** MyCircle coordinates payments through external providers under the current product direction.
5. **No fabricated verification:** Imported or manually supplied records must not be represented as independently verified.
6. **Privacy by design:** Circle membership and sensitive records must not be exposed automatically across communities.
7. **Human accountability:** AI assists but does not replace authorised human decisions.
8. **Offline honesty:** Pending actions must never appear as completed transactions or approvals.
9. **Organisational continuity:** Leadership changes must not destroy institutional records.
10. **Auditable authority:** Administrative and staff actions affecting sensitive information must be traceable.
11. **Transparent monetisation:** Personal and financial data are not commercial assets to sell.
12. **Controlled evolution:** Critical financial, governance, privacy and security changes require stronger review and release gates.

---

## 5. Confirmed rollout direction

The approved high-level rollout is:

| Phase | Strategic focus |
|---|---|
| Phase 1 | Core community infrastructure |
| Phase 2 | Finance, welfare and governance |
| Phase 3 | Opportunities, skills, goals and projects |
| Phase 4 | Intelligence, voice and advanced automation |
| Phase 5 | Collective commerce, Financial Passports and integrations |

The MVP is an **integrated ecosystem MVP**, not an isolated single-feature product.

However, this does not mean every module must launch with its full eventual sophistication. Scope, dependencies, release gates and pilot readiness still need to be established.

---

## 6. Decisions that must not be mistaken for final engineering specifications

The discovery establishes product direction, not every implementation detail.

The following remain subject to detailed design and validation:

- Exact role-permission matrices.
- Financial approval thresholds and quorum rules.
- Circle templates and their default configurations.
- Payment provider selection and integration contracts.
- Lending and financial-service legal boundaries.
- Identity-verification providers and assurance levels.
- Data-retention schedules and deletion exceptions.
- Consent models and AI interaction retention.
- Offline data scope, conflict policies and device protections.
- Subscription prices, quotas and entitlement definitions.
- Service availability, RTO and RPO targets.
- Database schema and domain boundaries.
- API contracts and event definitions.
- Infrastructure sizing and deployment topology.
- Security control implementation and independent assurance scope.
- Pilot size, duration, participant criteria and numerical success thresholds.
- Exact MVP feature boundaries and release acceptance criteria.

These must become explicit, reviewed requirements rather than undocumented assumptions.

---

## 7. Documentation strategy

The product must be documented as a connected set of authoritative artefacts, not one enormous specification.

The proposed documentation architecture will be developed after inspecting the actual repository and existing documentation.

The expected documentation families are:

1. Product strategy and vision.
2. Product requirements and domain specifications.
3. UX research and experience specifications.
4. Functional workflows and business rules.
5. Governance, finance, trust and compliance specifications.
6. Technical architecture and data design.
7. API and integration contracts.
8. AI architecture and governance.
9. Security, privacy and operational assurance.
10. Testing, validation and release management.
11. Infrastructure and deployment.
12. Migration, onboarding and support operations.
13. Pilot programme and product analytics.
14. Implementation planning and decision records.

Each artefact should have an owner, status, version, dependencies, review history and authority level.

---

## 8. Proposed next steps

### Step 1 — Consistency and gap audit

Review all 74 decisions for:
- Contradictions.
- Duplicated requirements.
- Missing dependencies.
- Unclear boundaries.
- Unconfirmed defaults.
- Regulatory and operational risks.
- Scope conflicts.

### Step 2 — Product architecture map

Translate the confirmed decisions into:
- Product domains.
- Capabilities and sub-capabilities.
- Actors and permissions.
- Cross-domain workflows.
- Shared platform services.
- Critical data relationships.

### Step 3 — Existing repository and docs-folder inspection

Inspect the actual project structure before proposing changes.

Identify:
- Existing documents.
- Existing specifications.
- Existing architectural decisions.
- Duplicated or outdated material.
- Missing documentation.
- Existing naming and versioning conventions.

### Step 4 — Canonical documentation plan

Produce a documentation register and dependency map, then agree on the folder structure.

### Step 5 — Team-facing documentation production

Prepare and review each specification in dependency order.

### Step 6 — Implementation readiness review

Only after the required documents have been reviewed and approved should the team prepare an implementation plan.

**Implementation authority remains NOT GRANTED.**

---

## 9. Document authority

This consolidation is the authoritative summary of the 74 confirmed product-discovery choices.

It does not replace the original decision history, detailed specifications or future approved technical documents.

If a future requirement conflicts with this baseline, the conflict must be documented and resolved through the product-governance process.

**Current status: Product discovery decisions consolidated; consistency audit and documentation architecture pending.**