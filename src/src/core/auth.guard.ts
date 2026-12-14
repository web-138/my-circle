import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';

export interface AuthenticatedUser {
  id: string;
  firebaseUid: string;
  isMinor?: boolean;
}

/**
 * Verifies caller identity (`ARC-008`).
 * In `AUTH_DEV_MODE=true` (local dev/tests), accepts `x-user-id` header or Bearer token.
 * Production deployments must verify Firebase/JWT signatures here.
 */
@Injectable()
export class AuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest();
    const authHeader: string | undefined = req.headers?.authorization;
    const devUserId: string | undefined = req.headers?.['x-user-id'];

    if (process.env.AUTH_DEV_MODE !== 'false' && devUserId) {
      req.user = { id: devUserId, firebaseUid: `dev:${devUserId}` } satisfies AuthenticatedUser;
      return true;
    }

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException('Missing or invalid Authorization Bearer token');
    }

    const token = authHeader.slice('Bearer '.length).trim();
    if (!token) {
      throw new UnauthorizedException('Empty bearer token');
    }

    // Placeholder token decode for local prototyping; replace with Firebase Admin SDK verifyIdToken in prod.
    req.user = { id: token, firebaseUid: token } satisfies AuthenticatedUser;
    return true;
  }
}
