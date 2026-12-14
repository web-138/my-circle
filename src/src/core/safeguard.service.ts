import { ForbiddenException, Injectable } from '@nestjs/common';

/**
 * Central Safeguard Engine (`ARC-003`, `BR-001`–`BR-012`).
 * Non-negotiable platform invariants that no domain module may bypass.
 */
@Injectable()
export class SafeguardService {
  /** BR-005 / Dual-Control: Initiator or subject cannot self-approve or self-vet. */
  assertNoSelfApproval(actorUserId: string, subjectUserId: string, actionLabel: string): void {
    if (actorUserId === subjectUserId) {
      throw new ForbiddenException(`Self-approval blocked (${actionLabel}): independent reviewer required`);
    }
  }

  /** BR-010 / DEC-49: Minors cannot hold financial/governance authority or access restricted flows. */
  assertAdultForAuthority(isMinor: boolean, actionLabel: string): void {
    if (isMinor) {
      throw new ForbiddenException(`Minor safeguarding restriction: cannot perform ${actionLabel}`);
    }
  }

  /** BR-001 / DEC-05: New Circles default to private unless explicitly configured otherwise. */
  resolveDefaultVisibility(requested?: string): 'private' | 'discoverable' {
    return requested === 'discoverable' ? 'discoverable' : 'private';
  }
}
