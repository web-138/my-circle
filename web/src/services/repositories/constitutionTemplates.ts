/**
 * Kenyan Baseline Constitutional Templates (Illustrative Governance Drafts)
 *
 * DISCLAIMER: Templates are illustrative structural starting points for
 * Kenyan Chamas, Investment Clubs, and Welfare Societies. Circles must review
 * and adapt clauses with qualified legal counsel for statutory compliance.
 */

import { ConstitutionClause } from '../../types/mycircle';

export interface ConstitutionTemplatePack {
  key: 'chama' | 'investment' | 'welfare';
  name: string;
  frameworkLabel: string;
  defaultNoticeDays: number;
  clauses: ConstitutionClause[];
}

export const KENYAN_CONSTITUTION_TEMPLATES: Record<'chama' | 'investment' | 'welfare', ConstitutionTemplatePack> = {
  chama: {
    key: 'chama',
    name: 'Kenyan Chama & Table Banking Charter',
    frameworkLabel: 'Registered Self-Help Group / Chama Charter (7–14 Day Notice)',
    defaultNoticeDays: 14,
    clauses: [
      {
        id: 'cl-chama-1',
        articleNumber: 'Article I',
        title: 'Membership Eligibility & Good Standing',
        category: 'Membership & Quorum',
        body: 'Membership is open to vetted Kenyan residents admitted via single-use officer invitation and ratified by the sitting. Good standing requires settled monthly dues within the 7-day grace window.',
      },
      {
        id: 'cl-chama-2',
        articleNumber: 'Article II',
        title: 'Non-Custodial Treasury & External Remittance',
        category: 'Non-Custodial Treasury',
        body: 'All circle funds remain strictly in the circle’s own registered Kenyan bank account or M-Pesa Paybill. MyCircle serves exclusively as a structured ledger and reconciliation record.',
      },
      {
        id: 'cl-chama-3',
        articleNumber: 'Article III',
        title: 'Quorum & Formal Notice Period',
        category: 'Membership & Quorum',
        body: 'Ordinary sittings require at least 60% of eligible voting members present (in-person or verified hybrid) and formal written notice issued according to the circle’s configured statutory notice window.',
      },
      {
        id: 'cl-chama-4',
        articleNumber: 'Article IV',
        title: 'Member Bridge Loans & Two-Guarantor Rule',
        category: 'Loans & Guarantors',
        body: 'Internal bridge facilities shall not exceed 3x a member’s reconciled equity and require at least two guarantors in good standing before Treasurer disbursement sign-off.',
      },
      {
        id: 'cl-chama-5',
        articleNumber: 'Article V',
        title: 'Officer Rotation & Ceremonial Elections',
        category: 'Elections & Officers',
        body: 'Chairperson, Secretary, and Treasurer serve two-year renewable terms elected via secret ballot overseen by an Independent Election Admin.',
      },
      {
        id: 'cl-chama-6',
        articleNumber: 'Article VI',
        title: 'Voluntary Neutral Mediation First',
        category: 'Disputes & Dissolution',
        body: 'Disputes arising under this charter shall first be submitted to confidential voluntary mediation before any external statutory or court proceedings.',
      },
    ],
  },
  investment: {
    key: 'investment',
    name: 'Kenyan Investment Club & Land Syndicate Charter',
    frameworkLabel: 'Investment Club / Societies Act Aligned Framework (14–21 Day Notice)',
    defaultNoticeDays: 14,
    clauses: [
      {
        id: 'cl-inv-1',
        articleNumber: 'Article I',
        title: 'Capital Units, Quorum & Supermajority Thresholds',
        category: 'Membership & Quorum',
        body: 'Ordinary motions require 51% approval at a quorate sitting (≥60% eligible turnout). Land acquisition, disposal, or constitutional changes require a 67% special supermajority.',
      },
      {
        id: 'cl-inv-2',
        articleNumber: 'Article II',
        title: 'Non-Custodial Escrow & Dual-Signatory Verification',
        category: 'Non-Custodial Treasury',
        body: 'Capital calls are remitted directly to the syndicate’s commercial bank escrow account. Every member declaration must undergo three-stage Treasurer review against bank statements before reconciliation.',
      },
      {
        id: 'cl-inv-3',
        articleNumber: 'Article III',
        title: 'Secret Ballot Mandate Above Capital Threshold',
        category: 'Elections & Officers',
        body: 'Any capital disbursement or contractor mandate exceeding KES 250,000 must be ratified via decoupled secret ballot with non-identifying voter receipts.',
      },
      {
        id: 'cl-inv-4',
        articleNumber: 'Article IV',
        title: 'Ardhisasa Registry & Valuation Safeguards',
        category: 'Non-Custodial Treasury',
        body: 'No land purchase completion balance shall be authorized without an official Ardhisasa registry search, licensed valuer report, and locked Governance Resolution.',
      },
      {
        id: 'cl-inv-5',
        articleNumber: 'Article V',
        title: 'Member Exit & Unit Transfer Valuation',
        category: 'Loans & Guarantors',
        body: 'Exiting members shall give 60 days written notice; unit buyouts are valued against the latest reconciled quarterly asset register.',
      },
      {
        id: 'cl-inv-6',
        articleNumber: 'Article VI',
        title: 'Confidential Mediation & Arbitration Clause',
        category: 'Disputes & Dissolution',
        body: 'Interpretive or valuation disputes are referred first to a neutral mediation panel and thereafter to Nairobi Centre for International Arbitration (NCIA) rules where applicable.',
      },
    ],
  },
  welfare: {
    key: 'welfare',
    name: 'Kenyan Welfare & Benevolence Society Charter',
    frameworkLabel: 'Community Welfare / Societies Act Framework (7–14 Day Notice)',
    defaultNoticeDays: 7,
    clauses: [
      {
        id: 'cl-wel-1',
        articleNumber: 'Article I',
        title: 'Household Solidarity & Benevolence Coverage',
        category: 'Welfare Solidarity',
        body: 'Every active household in good standing is entitled to dignified bereavement, hospitalization, and emergency solidarity support within 48 hours of Welfare Officer verification.',
      },
      {
        id: 'cl-wel-2',
        articleNumber: 'Article II',
        title: 'Strict Privacy & Redacted Notice Discipline',
        category: 'Welfare Solidarity',
        body: 'Medical diagnoses, hospital invoices, and household hardship details are isolated exclusively to the Welfare Officer desk and never broadcast in open circle feeds or unredacted SMS alerts.',
      },
      {
        id: 'cl-wel-3',
        articleNumber: 'Article III',
        title: 'Emergency Sitting Notice Flexibility',
        category: 'Membership & Quorum',
        body: 'Ordinary sittings follow the configured statutory notice window (7 days minimum), while emergency bereavement convocations may convene within 48 hours with Chair & Secretary sign-off.',
      },
      {
        id: 'cl-wel-4',
        articleNumber: 'Article IV',
        title: 'Non-Custodial Solidarity Reserve',
        category: 'Non-Custodial Treasury',
        body: 'Monthly household levies are paid directly into the society’s dedicated bank or Paybill reserve; Treasurer reconciles statements monthly ahead of sitting reports.',
      },
      {
        id: 'cl-wel-5',
        articleNumber: 'Article V',
        title: 'Compassionate Attendance Credits & Mediation',
        category: 'Disputes & Dissolution',
        body: 'Documented bereavement delegation counts as excused standing. Any eligibility disagreement is handled privately through voluntary elder mediation.',
      },
    ],
  },
};
