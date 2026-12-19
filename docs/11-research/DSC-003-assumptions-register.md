---
document_id: DSC-003
title: Discovery Assumptions Register
version: 0.1
status: draft
owner: product_owner
reviewers: [product_owner]
created: 2026-12-13
updated: 2026-12-13
production_wave: Wave 1
related_decisions: [DEC-02, DEC-33, DEC-48, DEC-72]
related_requirements: []
related_documents: [DSC-001, MCR-HO-001]
implementation_authority: not_granted
---

# DSC-003 — Discovery Assumptions Register

## 1. Purpose

Track key product, market, technical, and regulatory assumptions underlying the 74 discovery decisions so each can be validated before pilot or implementation.

## 2. Baseline Assumptions

| ID | Assumption | Area | Validation Path |
|---|---|---|---|
| ASM-001 | Organised Kenyan communities (chamas, welfare groups, investment clubs) will adopt a unified ecosystem over fragmented WhatsApp + spreadsheet tools. | Market | Kenyan Pilot (`PIL-001`) |
| ASM-002 | External payment coordination + provider-verified webhooks/confirmations satisfies community accountability without MyCircle custodying funds. | Finance / Legal | Legal review (`LEG-004`) + Pilot |
| ASM-003 | English and Kiswahili cover initial launch usability across target Kenyan organisations. | Localisation | Pilot usability testing (`PIL-005`) |
| ASM-004 | Organisations are willing to pay tiered subscriptions while essential safeguards remain free. | Commercial | Commercial validation (`COM-007`) |
| ASM-005 | Hybrid AI (open-source/self-hosted + specialised APIs) can meet latency and cost targets within strict permission boundaries. | AI | AI evaluation (`AI-011`) |
