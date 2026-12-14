/**
 * Pure Client-Side M-Pesa Paybill & Kenyan Bank CSV Statement Parser
 *
 * SPARK FREE-TIER DESIGN:
 * - Parses pasted Safaricom M-Pesa confirmation SMS lines or standard Kenyan
 *   Paybill/Bank CSV rows 100% locally in the browser (0 Cloud Functions, 0 reads).
 * - Produces read-only SUGGESTED MATCHES only. Never mutates the ledger or
 *   independently certifies that funds were received.
 */

import {
  LedgerEntry,
  StatementMatchConfidence,
  StatementMatchRow,
} from '../../types/mycircle';

export const SAMPLE_MPESA_PAYBILL_CSV = [
  'Date,RefCode,Sender,AmountKES,Channel',
  '2026-06-14,UF14Q90XTR,254722***418 BRIAN KAMAU,25000,M-Pesa Paybill',
  '2026-06-15,UF15M22PQR,254711***903 GRACE MWANGI,25000,M-Pesa Paybill',
  '2026-06-05,UF59K82LMN,254700***102 AMINA OCHIENG,25000,M-Pesa Paybill',
  '2026-06-16,UF16Z44KLM,254728***615 UNKNOWN SENDER,18500,M-Pesa Paybill',
].join('\n');

export const SAMPLE_BANK_EFT_CSV = [
  'Date,RefCode,Sender,AmountKES,Channel',
  '2026-06-14,NCBA-EFT-88210,DAVID NJOROGE EQUITY TRF,50000,Bank EFT',
  '2026-06-15,UF14Q90XTR,BRIAN KAMAU PARTIAL VARIANCE,24000,Bank EFT',
].join('\n');

export const SAMPLE_MPESA_SMS_PASTE = [
  'UF14Q90XTR Confirmed. Ksh25,000.00 sent to KILIMANI BUILDERS PAYBILL for account KBC-004 on 14/6/26 at 3:14 PM.',
  'UF19W77BVC Confirmed. Ksh12,500.00 sent to KILIMANI BUILDERS PAYBILL for account KBC-019 on 19/6/26 at 10:08 AM.',
].join('\n');

interface RawParsedLine {
  rawLine: string;
  refCode: string;
  date: string;
  senderMask: string;
  amountKES: number;
  channel: 'M-Pesa Paybill (External)' | 'Bank EFT (External)';
}

function normalizeRef(code: string): string {
  return code.trim().toUpperCase().replace(/[^A-Z0-9-]/g, '');
}

function parseSingleLine(line: string): RawParsedLine | null {
  const trimmed = line.trim();
  if (!trimmed) return null;
  // Skip CSV header rows
  if (/^date\s*,/i.test(trimmed) || /^ref/i.test(trimmed)) return null;

  // Format A: Raw Kenyan M-Pesa confirmation SMS
  // Example: "UF14Q90XTR Confirmed. Ksh25,000.00 sent to ... on 14/6/26 ..."
  const smsMatch = trimmed.match(
    /^([A-Z0-9]{8,14})\s+Confirmed\.?\s+Ksh\s*([0-9,]+(?:\.\d{1,2})?)/i
  );
  if (smsMatch) {
    const refCode = normalizeRef(smsMatch[1]);
    const amountKES = Math.round(Number(smsMatch[2].replace(/,/g, '')));
    const dateMatch = trimmed.match(/on\s+(\d{1,2}\/\d{1,2}\/\d{2,4})/i);
    const dateStr = dateMatch ? dateMatch[1] : new Date().toISOString().slice(0, 10);
    const acctMatch = trimmed.match(/account\s+([A-Z0-9-]+)/i);
    return {
      rawLine: trimmed,
      refCode,
      date: dateStr,
      senderMask: acctMatch ? `Paybill Acct ${acctMatch[1]}` : 'M-Pesa SMS Sender',
      amountKES: Number.isFinite(amountKES) ? amountKES : 0,
      channel: 'M-Pesa Paybill (External)',
    };
  }

  // Format B: Standard CSV: Date,RefCode,Sender,AmountKES[,Channel]
  const cols = trimmed.split(',').map((c) => c.trim());
  if (cols.length >= 4) {
    const date = cols[0] || new Date().toISOString().slice(0, 10);
    const refCode = normalizeRef(cols[1]);
    const senderMask = cols[2] || 'Masked Remitter';
    const amountKES = Math.round(Number(cols[3].replace(/[^0-9.]/g, '')));
    const rawChan = (cols[4] ?? '').toLowerCase();
    const channel: 'M-Pesa Paybill (External)' | 'Bank EFT (External)' =
      rawChan.includes('bank') || rawChan.includes('eft')
        ? 'Bank EFT (External)'
        : 'M-Pesa Paybill (External)';

    if (refCode.length >= 5 && Number.isFinite(amountKES) && amountKES > 0) {
      return { rawLine: trimmed, refCode, date, senderMask, amountKES, channel };
    }
  }

  return null;
}

/**
 * Pure deterministic parser & suggestion matcher.
 * Never mutates ledger; flags already-reconciled references as Duplicate Blocked.
 */
export function parseAndSuggestStatementMatches(params: {
  circleId: string;
  rawInput: string;
  batchId: string;
  circleLedger: LedgerEntry[];
}): StatementMatchRow[] {
  const lines = params.rawInput.split(/\r?\n/);
  const seenRefsInBatch = new Set<string>();
  const rows: StatementMatchRow[] = [];

  for (let i = 0; i < lines.length; i += 1) {
    const parsed = parseSingleLine(lines[i]);
    if (!parsed) continue;

    // Duplicate guard inside the same uploaded batch
    if (seenRefsInBatch.has(parsed.refCode)) {
      rows.push({
        id: `${params.batchId}-row-${i}`,
        batchId: params.batchId,
        circleId: params.circleId,
        rawLine: parsed.rawLine,
        parsedRefCode: parsed.refCode,
        parsedDate: parsed.date,
        parsedAmountKES: parsed.amountKES,
        senderMask: parsed.senderMask,
        channel: parsed.channel,
        confidence: 'Duplicate Already Reconciled',
        stage: 'Suggested',
        treasurerNote: 'Duplicate reference code inside the same statement batch — blocked from reconciliation.',
      });
      continue;
    }
    seenRefsInBatch.add(parsed.refCode);

    const matchingLedger = params.circleLedger.find(
      (entry) => normalizeRef(entry.referenceCode) === parsed.refCode
    );

    let confidence: StatementMatchConfidence = 'Unmatched';
    let suggestedLedgerId: string | undefined;
    let suggestedMemberName: string | undefined;
    let suggestedDeclaredKES: number | undefined;
    let treasurerNote: string | undefined;

    if (matchingLedger) {
      suggestedLedgerId = matchingLedger.id;
      suggestedMemberName = matchingLedger.memberName;
      suggestedDeclaredKES = matchingLedger.amountKES;

      if (matchingLedger.status === 'Sample Reconciled') {
        confidence = 'Duplicate Already Reconciled';
        treasurerNote = `Reference ${parsed.refCode} is already reconciled in the circle ledger — duplicate reconciliation blocked.`;
      } else if (matchingLedger.amountKES === parsed.amountKES) {
        confidence = 'Exact Ref & Amount';
      } else {
        confidence = 'Amount Variance';
        treasurerNote = `Statement shows KES ${parsed.amountKES.toLocaleString('en-KE')} vs. member declaration KES ${matchingLedger.amountKES.toLocaleString('en-KE')}. Verify bank slip before approval.`;
      }
    }

    rows.push({
      id: `${params.batchId}-row-${i}`,
      batchId: params.batchId,
      circleId: params.circleId,
      rawLine: parsed.rawLine,
      parsedRefCode: parsed.refCode,
      parsedDate: parsed.date,
      parsedAmountKES: parsed.amountKES,
      senderMask: parsed.senderMask,
      channel: parsed.channel,
      confidence,
      suggestedLedgerId,
      suggestedMemberName,
      suggestedDeclaredKES,
      stage: 'Suggested',
      treasurerNote,
    });
  }

  return rows;
}
