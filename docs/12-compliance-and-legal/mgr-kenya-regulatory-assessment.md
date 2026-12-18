# Kenya Payment & Financial Regulatory Assessment — MyCircle Merry-Go-Round

**Document ID:** MYCIRCLE-MGR-COMP-001  
**Spec Reference:** MYCIRCLE-MGR-PRD-001 (§20.5)  
**Jurisdiction:** Republic of Kenya  
**Status:** Pre-Launch Compliance Baseline (Requires Qualified Legal & CBK Partner Sign-Off Before Live Money)

---

## 1. Core Financial Custody Principle

MyCircle **must not** assume that building an in-app wallet or Merry-Go-Round ledger automatically authorizes it to hold customer funds. Under Kenyan law, customer funds custody and payment settlement must be operated through appropriately licensed payment service providers (PSPs) or commercial bank partners.

## 2. Regulatory Checkpoints Before Live-Money Launch

| Area | Governing Framework | Engineering & Operational Obligation |
| :--- | :--- | :--- |
| **Payment Systems** | National Payment System Act (NPSA) & CBK PSP Regulations | Partner with a CBK-licensed PSP / commercial bank for M-Pesa STK Push, B2C payouts, and bank EFT settlement; never commingle customer funds with operating accounts. |
| **Safeguarding & Custody** | Trust / Escrow Account Requirements | Ring-fence circle funds (`merry_go_round` ledger accounts) per group; reconcile internal double-entry ledger against provider settlement reports daily. |
| **SACCO / Deposit-Taking Boundary** | SASRA (SACCO Societies Act) | Initial MGR release strictly excludes loans, interest-bearing savings, and automatic lending of group funds (PRD §3.2) to remain outside deposit-taking SACCO scope unless explicitly licensed. |
| **KYC / AML / CFT** | Proceeds of Crime and Anti-Money Laundering Act (POCAMLA) | Verify recipient identity and payout destination prior to disbursement; enforce transaction limits, dual-control payout approval, and immutable audit trails. |
| **Data Protection** | Kenya Data Protection Act (2019) | Encrypt PII/payment references in transit and at rest; restrict phone/payment identifiers to authorized officers; record explicit member consent for group rules and recurring mandates. |
| **Consumer Disclosures & Disputes** | CBK Consumer Protection Guidelines | Explicitly disclose *Actual Funds Collected* (never promise a guaranteed payout when contributions are missing); provide structured dispute filing, SLA tracking, and separate authorized refund/reversal transactions. |

## 3. Go-Live Gate

Real-money M-Pesa / wallet settlement **remains disabled** until:
1. Licensed PSP / bank safeguarding agreement is executed.
2. Independent legal counsel signs off on NPSA / SASRA boundary classification.
3. End-to-end sandbox reconciliation and dual-control payout tests pass QA sign-off.
