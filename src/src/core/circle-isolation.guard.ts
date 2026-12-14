import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { PrismaService } from './prisma.service';

/**
 * Enforces Circle boundary isolation (`REQ-005`, `BR-002`, `DEC-08`).
 * Verifies that the authenticated user holds an `active` membership in `:circleId`.
 */
@Injectable()
export class CircleIsolationGuard implements CanActivate {
  constructor(private readonly prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest();
    const circleId: string | undefined = req.params?.circleId;
    if (!circleId) return true;

    const userId: string | undefined = req.user?.id;
    if (!userId) {
      throw new ForbiddenException('Authenticated user required for Circle access');
    }

    const membership = await this.prisma.circleMembership.findUnique({
      where: { circleId_userId: { circleId, userId } },
      include: { roles: { include: { role: true } } },
    });

    if (!membership || membership.status !== 'active') {
      throw new ForbiddenException('Active membership in this Circle is required');
    }

    req.circleMembership = membership;
    return true;
  }
}
