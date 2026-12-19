import { expect, test } from '@playwright/test';
import { getCircleCapabilities, hasCircleCapability } from '../src/utils/permissions';

const activeCircle = { status: 'Active' as const };
const archivedCircle = { status: 'Archived' as const };

test.describe('Circle and platform permission boundaries', () => {
  test('unassigned and former roles receive no circle write capabilities', () => {
    for (const role of [undefined, 'Former Secretary (Archived)', 'Not a Treasurer']) {
      const capabilities = getCircleCapabilities(role, activeCircle);
      expect(capabilities.has('circle:view')).toBe(true);
      expect(capabilities.has('circle:reconcile')).toBe(false);
      expect(capabilities.has('circle:members:invite')).toBe(false);
    }
  });

  test('combines only explicitly assigned circle roles', () => {
    expect(hasCircleCapability(['Voting Member', 'Treasurer'], 'circle:reconcile', activeCircle)).toBe(true);
    expect(hasCircleCapability(['Voting Member', 'Treasurer'], 'circle:governance:manage', activeCircle)).toBe(false);
    expect(hasCircleCapability(['Voting Member', 'Secretary'], 'circle:members:invite', activeCircle)).toBe(true);
  });

  test('archived circles are read-only and platform authority stays separate', () => {
    const archived = getCircleCapabilities(['Owner'], archivedCircle, true);

    expect(archived.has('circle:view')).toBe(true);
    expect(archived.has('circle:admin')).toBe(false);
    expect(archived.has('platform:kyc:review')).toBe(true);
    expect(getCircleCapabilities('super_admin', activeCircle).has('circle:admin')).toBe(false);
  });
});
