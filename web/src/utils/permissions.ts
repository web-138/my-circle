import type { MemberCircle } from '../types/mycircle';

export type CircleCapability =
  | 'circle:view'
  | 'circle:contribute'
  | 'circle:loan:request'
  | 'circle:reconcile'
  | 'circle:loan:approve'
  | 'circle:governance:vote'
  | 'circle:governance:manage'
  | 'circle:disputes:review'
  | 'circle:welfare:submit'
  | 'circle:welfare:review'
  | 'circle:members:invite'
  | 'circle:admin'
  | 'platform:kyc:review';

const MEMBER_ROLES = new Set([
  'member',
  'voting member',
  'committee member',
  'committee admin',
  'secretary',
  'treasurer',
  'welfare officer',
  'chairperson',
  'founder/chairperson',
  'election admin',
  'advisory elder',
  'moderator',
  'owner',
  'administrator',
  'circle admin',
]);

function normalizedRoles(role?: string | readonly string[]) {
  const roles = typeof role === 'string' ? [role] : role ?? [];
  return new Set(roles.map((value) => value.trim().toLowerCase()).filter(Boolean));
}

export function getCircleCapabilities(
  role: string | readonly string[] | undefined,
  circle?: Pick<MemberCircle, 'status'> | null,
  isPlatformAdmin = false,
): Set<CircleCapability> {
  const roles = normalizedRoles(role);
  const caps = new Set<CircleCapability>(['circle:view']);

  if (isPlatformAdmin) caps.add('platform:kyc:review');

  const hasCircleMembership = [...roles].some((assignedRole) => MEMBER_ROLES.has(assignedRole));
  if (!hasCircleMembership) return caps;

  caps.add('circle:contribute');
  caps.add('circle:loan:request');
  caps.add('circle:governance:vote');
  caps.add('circle:welfare:submit');

  if (roles.has('treasurer')) {
    caps.add('circle:reconcile');
    caps.add('circle:loan:approve');
  }
  if (
    roles.has('committee member') ||
    roles.has('committee admin') ||
    roles.has('secretary') ||
    roles.has('welfare officer') ||
    roles.has('chairperson') ||
    roles.has('founder/chairperson') ||
    roles.has('election admin') ||
    roles.has('owner') ||
    roles.has('administrator')
  ) {
    caps.add('circle:disputes:review');
  }
  if (
    roles.has('chairperson') ||
    roles.has('founder/chairperson') ||
    roles.has('election admin') ||
    roles.has('committee admin') ||
    roles.has('owner') ||
    roles.has('administrator') ||
    roles.has('circle admin')
  ) {
    caps.add('circle:governance:manage');
  }
  if (roles.has('welfare officer')) caps.add('circle:welfare:review');
  if (
    roles.has('committee member') ||
    roles.has('committee admin') ||
    roles.has('secretary') ||
    roles.has('treasurer') ||
    roles.has('welfare officer') ||
    roles.has('chairperson') ||
    roles.has('founder/chairperson') ||
    roles.has('election admin') ||
    roles.has('owner') ||
    roles.has('administrator') ||
    roles.has('circle admin')
  ) {
    caps.add('circle:members:invite');
  }
  if (
    roles.has('owner') ||
    roles.has('administrator') ||
    roles.has('circle admin') ||
    roles.has('committee admin')
  ) {
    caps.add('circle:admin');
    caps.add('circle:governance:manage');
  }

  if (circle?.status !== undefined && circle.status !== 'Active') {
    caps.delete('circle:contribute');
    caps.delete('circle:loan:request');
    caps.delete('circle:reconcile');
    caps.delete('circle:loan:approve');
    caps.delete('circle:governance:vote');
    caps.delete('circle:governance:manage');
    caps.delete('circle:disputes:review');
    caps.delete('circle:welfare:submit');
    caps.delete('circle:welfare:review');
    caps.delete('circle:members:invite');
    caps.delete('circle:admin');
  }

  return caps;
}

export function hasCircleCapability(
  role: string | readonly string[] | undefined,
  capability: CircleCapability,
  circle?: Pick<MemberCircle, 'status'> | null,
  isPlatformAdmin = false,
): boolean {
  return getCircleCapabilities(role, circle, isPlatformAdmin).has(capability);
}
