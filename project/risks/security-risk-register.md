# Security Risk Register

| Risk ID | Description | Likelihood | Impact | Mitigation | Owner | Status |
|---|---|---|---|---|---|---|
| SRK-001 | Cross-Circle data leakage via search, dashboards, or AI context (`DEC-08`, `DEC-56`). | Medium | Critical | Mandatory tenant/Circle isolation checks (`REQ-005`) and release-blocking tests (`QA-007`). | Security Lead | Open |
| SRK-002 | Fraudulent manual payment claims or self-approved disbursements (`DEC-14`, `DEC-15`). | Medium | Critical | Reject screenshot-only proof; enforce multi-party approvals and audit logs. | Security Lead | Open |
| SRK-003 | Minor safeguarding exposure in messaging/opportunities (`DEC-49`). | Low | Critical | Restrict minor permissions and enforce guardian oversight (`SEC-013`). | Security Lead | Open |
