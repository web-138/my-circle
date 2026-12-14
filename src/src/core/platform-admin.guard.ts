import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from './prisma.service';

export const PLATFORM_STAFF_ROLES = [
  'super_admin',
  'trust_safety_officer',
  'support_agent',
  'compliance_auditor',
] as const;

export type PlatformStaffRole = (typeof PLATFORM_STAFF_ROLES)[number];

/**
 * Enforces Platform Staff RBAC (`DOM-023`, `DEC-47`, `REQ-005`).
 * - Requires an authenticated user (`AuthGuard`) with a non-null `platformRole`.
 * - Staff privileges are strictly separated from Circle governance authority.
 */
@Injectable()
export class PlatformAdminGuard implements CanActivate {
  constructor(private readonly prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest();
    const userId: string | undefined = req.user?.id;

    if (!userId) {
      throw new UnauthorizedException('Authentication required for platform administration');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, platformRole: true, staffPermissions: true, email: true, displayName: true },
    });

    if (!user || !user.platformRole || !PLATFORM_STAFF_ROLES.includes(user.platformRole as PlatformStaffRole)) {
      throw new ForbiddenException('Platform staff authorization required (DEC-47)');
    }

    req.platformStaff = {
      id: user.id,
      platformRole: user.platformRole,
      staffPermissions: Array.isArray(user.staffPermissions) ? user.staffPermissions : [],
      email: user.email,
      displayName: user.displayName,
    };
    return true;
  }
}
