import { MemberCircle } from '../types/mycircle';

export type CircleCapability =
  | 'circle:view'
  | 'circle:contribute'
  | 'circle:loan:request'
  | 'circle:reconcile'
  | 'circle:loan:approve'
  | 'circle:governance:vote'
  | 'circle:governance:manage'
  | 'circle:welfare:submit'
  | 'circle:welfare:review'
  | 'circle:members:invite'
  | 'circle:admin'
  | 'platform:kyc:review';

export function getCircleCapabilities(
  role: string | undefined,
  circle?: Pick<MemberCircle, 'status'> | null,
  isPlatformAdmin = false,
): Set<CircleCapability> {
  const caps = new Set<CircleCapability>([
    'circle:view',
    'circle:contribute',
    'circle:loan:request',
    'circle:governance:vote',
    'circle:welfare:submit',
  ]);

  if (isPlatformAdmin) {
    caps.add('platform:kyc:review');
  }

  const normalized = (role || '').toLowerCase();

  if (normalized.includes('treasurer')) {
    caps.add('circle:reconcile');
    caps.add('circle:loan:approve');
  }
  if (normalized.includes('secretary') || normalized.includes('chair')) {
    caps.add('circle:governance:manage');
    caps.add('circle:members:invite');
  }
  if (normalized.includes('welfare')) {
    caps.add('circle:welfare:review');
  }
  if (normalized.includes('admin') || normalized.includes('committee')) {
    caps.add('circle:admin');
    caps.add('circle:members:invite');
    caps.add('circle:governance:manage');
  }

  // Archived circles are strictly read-only
  if (circle?.status === 'Archived') {
    caps.delete('circle:contribute');
    caps.delete('circle:loan:request');
    caps.delete('circle:reconcile');
    caps.delete('circle:loan:approve');
    caps.delete('circle:governance:vote');
    caps.delete('circle:governance:manage');
    caps.delete('circle:welfare:submit');
    caps.delete('circle:members:invite');
    caps.delete('circle:admin');
  }

  return caps;
}

export function hasCircleCapability(
  role: string | undefined,
  capability: CircleCapability,
  circle?: Pick<MemberCircle, 'status'> | null,
  isPlatformAdmin = false,
): boolean {
  return getCircleCapabilities(role, circle, isPlatformAdmin).has(capability);
}
