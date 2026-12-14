# Technical Risk Register

| Risk ID | Description | Likelihood | Impact | Mitigation | Owner | Status |
|---|---|---|---|---|---|---|
| TRK-001 | Offline sync conflicts on pending financial/governance actions (`DEC-44`). | Medium | High | Keep offline financial/governance actions strictly pending until server validation (`ARC-010`). | Technical Architect | Open |
| TRK-002 | Payment provider outages or duplicate webhook events (`DEC-34`). | High | High | Provider-independent abstraction, idempotency keys, and reconciliation checks (`API-006`). | Backend Lead | Open |
