# MyCircle — Architecture Decision Register

| ADR ID | Title | Status | Owner | Date |
|---|---|---|---|---|
| ADR-001 | Backend Stack & Hosting Topology (NestJS Modular Monolith + Worker) | Proposed | Technical Architect | 2026-12-14 |

---

## ADR-001: Backend Stack & Hosting Topology

- **Status:** Proposed (Awaiting Team Review; `implementation_authority: not_granted`)
- **Date:** 2026-12-14
- **Related Decisions:** `DEC-30`, `DEC-34`, `DEC-60`, `DEC-61`, `DEC-63`

### Context
MyCircle requires a modular, API-first backend (`DEC-60`), cloud-portable PostgreSQL + Redis + Object Storage (`DEC-61`), persistent background workers for payment webhook reconciliation (`DEC-34`) and notifications (`DEC-26`), and low-cost early prototyping.

### Decision (Proposed)
1. **Backend Framework:** **NestJS (TypeScript)** structured as a **Modular Monolith** (24 isolated domain modules) + **BullMQ / Redis Worker** process.
2. **Data & Storage:** Portable **PostgreSQL** (with mandatory `circle_id` scoping / RLS), **Redis**, and **S3-compatible Object Storage**.
3. **Prototyping Hosting Split:**
   - **Web UI:** Vercel (Hobby for non-commercial prototyping; Pro required before commercial launch).
   - **Auth & Push:** Firebase (Spark) for Firebase Auth (phone/email) and FCM push notifications.
   - **Backend (NestJS API + Worker) + PostgreSQL + Redis:** Container/VPS host (e.g., Railway, Render, Fly.io, or small VPS) so persistent workers, WebSockets, and outbound payment-provider calls (M-Pesa/Airtel) run without serverless timeout or Spark network restrictions.
