import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../core/prisma.service';

export interface LedgerPostingLine {
  accountId: string;
  debitMinor: number;
  creditMinor: number;
}

export interface PostLedgerTransactionInput {
  transactionType: string;
  referenceType: string;
  referenceId: string;
  idempotencyKey: string;
  reversesTxId?: string;
  entries: LedgerPostingLine[];
}

/**
 * Pure validator for double-entry accounting invariants (MYCIRCLE-MGR-PRD-001 §14).
 * Enforces integer minor units (KES cents) and balanced debits === credits.
 */
export function assertBalancedLedgerEntries(entries: LedgerPostingLine[]): {
  totalDebitMinor: number;
  totalCreditMinor: number;
} {
  if (!entries || entries.length < 2) {
    throw new BadRequestException('A double-entry transaction requires at least 2 entries.');
  }

  let totalDebitMinor = 0;
  let totalCreditMinor = 0;

  for (const line of entries) {
    if (!Number.isInteger(line.debitMinor) || !Number.isInteger(line.creditMinor)) {
      throw new BadRequestException('Monetary amounts must be integer minor units (KES cents).');
    }
    if (line.debitMinor < 0 || line.creditMinor < 0) {
      throw new BadRequestException('Debit and credit amounts must be non-negative.');
    }
    if (line.debitMinor === 0 && line.creditMinor === 0) {
      throw new BadRequestException('Zero-value ledger lines are not permitted.');
    }
    if (line.debitMinor > 0 && line.creditMinor > 0) {
      throw new BadRequestException('A single ledger line cannot have both debit and credit.');
    }
    totalDebitMinor += line.debitMinor;
    totalCreditMinor += line.creditMinor;
  }

  if (totalDebitMinor !== totalCreditMinor || totalDebitMinor <= 0) {
    throw new BadRequestException(
      `Unbalanced ledger transaction: debit=${totalDebitMinor} !== credit=${totalCreditMinor}`,
    );
  }

  return { totalDebitMinor, totalCreditMinor };
}

@Injectable()
export class MgrLedgerService {
  constructor(private readonly prisma: PrismaService) {}

  async postTransaction(input: PostLedgerTransactionInput, txClient?: any) {
    const db = txClient ?? this.prisma;
    assertBalancedLedgerEntries(input.entries);

    // Idempotency check: duplicate key returns existing immutable transaction
    const existing = await db.ledgerTransaction.findUnique({
      where: { idempotencyKey: input.idempotencyKey },
      include: { entries: true },
    });
    if (existing) {
      return { transaction: existing, deduplicated: true };
    }

    const created = await db.ledgerTransaction.create({
      data: {
        transactionType: input.transactionType,
        referenceType: input.referenceType,
        referenceId: input.referenceId,
        idempotencyKey: input.idempotencyKey,
        reversesTxId: input.reversesTxId,
        status: 'posted',
        entries: {
          create: input.entries.map((e) => ({
            accountId: e.accountId,
            debitMinor: e.debitMinor,
            creditMinor: e.creditMinor,
            currency: 'KES',
          })),
        },
      },
      include: { entries: true },
    });

    return { transaction: created, deduplicated: false };
  }

  /**
   * Posted entries are immutable — corrections create an explicit reversal transaction.
   */
  async reverseTransaction(originalTxId: string, reversalIdempotencyKey: string) {
    const original = await this.prisma.ledgerTransaction.findUnique({
      where: { id: originalTxId },
      include: { entries: true },
    });
    if (!original) {
      throw new BadRequestException('Original ledger transaction not found.');
    }

    return this.postTransaction({
      transactionType: 'reversal',
      referenceType: 'ledger_transaction',
      referenceId: original.id,
      idempotencyKey: reversalIdempotencyKey,
      reversesTxId: original.id,
      entries: original.entries.map((e) => ({
        accountId: e.accountId,
        debitMinor: e.creditMinor,
        creditMinor: e.debitMinor,
      })),
    });
  }
}
