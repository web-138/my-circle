import * as fs from 'fs';
import * as path from 'path';
import {
  CanActivate,
  ExecutionContext,
  Injectable,
  Logger,
  Optional,
  UnauthorizedException,
} from '@nestjs/common';
import { applicationDefault, cert, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { PrismaService } from './prisma.service';

export interface AuthenticatedUser {
  id: string;
  firebaseUid: string;
  email?: string;
  isMinor?: boolean;
}

/**
 * Verifies caller identity (`ARC-008`).
 * - In `AUTH_DEV_MODE=true` (local dev/tests), accepts `x-user-id` header.
 * - For `Authorization: Bearer <token>`, verifies Firebase ID tokens via `firebase-admin`
 *   when initialized, and resolves/provisions the corresponding `User` record in PostgreSQL.
 */
@Injectable()
export class AuthGuard implements CanActivate {
  private readonly logger = new Logger(AuthGuard.name);

  constructor(@Optional() private readonly prisma?: PrismaService) {}

  private ensureFirebaseAdmin(): boolean {
    if (getApps().length > 0) {
      return true;
    }

    const rawB64 = process.env.FIREBASE_SERVICE_ACCOUNT_BASE64;
    const rawJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
    if (rawB64 || rawJson) {
      try {
        const jsonStr = rawB64 ? Buffer.from(rawB64.trim(), 'base64').toString('utf8') : rawJson!;
        const serviceAccount = JSON.parse(jsonStr);
        initializeApp({
          credential: cert(serviceAccount),
          projectId: process.env.FIREBASE_PROJECT_ID || serviceAccount.project_id,
        });
        this.logger.log(
          `Firebase Admin initialized from env secret for project ${process.env.FIREBASE_PROJECT_ID || serviceAccount.project_id}`,
        );
        return true;
      } catch (err) {
        this.logger.error(`Failed to parse Firebase Admin env secret: ${(err as Error).message}`);
        return false;
      }
    }

    const credEnv = process.env.GOOGLE_APPLICATION_CREDENTIALS || process.env.FIREBASE_SERVICE_ACCOUNT_PATH;
    const candidatePaths = [
      credEnv ? path.resolve(process.cwd(), credEnv) : null,
      path.resolve(process.cwd(), '../serviceAccountKey.json'),
      path.resolve(process.cwd(), 'serviceAccountKey.json'),
    ].filter((p): p is string => Boolean(p));

    for (const filePath of candidatePaths) {
      if (fs.existsSync(filePath)) {
        try {
          const serviceAccount = JSON.parse(fs.readFileSync(filePath, 'utf8'));
          initializeApp({
            credential: cert(serviceAccount),
            projectId: process.env.FIREBASE_PROJECT_ID || serviceAccount.project_id,
          });
          this.logger.log(`Firebase Admin initialized for project ${process.env.FIREBASE_PROJECT_ID || serviceAccount.project_id}`);
          return true;
        } catch (err) {
          this.logger.error(`Failed to initialize Firebase Admin from ${filePath}: ${(err as Error).message}`);
          return false;
        }
      }
    }

    if (process.env.FIREBASE_PROJECT_ID) {
      try {
        initializeApp({
          credential: applicationDefault(),
          projectId: process.env.FIREBASE_PROJECT_ID,
        });
        return true;
      } catch {
        return false;
      }
    }

    return false;
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest();
    const authHeader: string | undefined = req.headers?.authorization;
    const devUserId: string | undefined = req.headers?.['x-user-id'];
    const devMode =
      process.env.NODE_ENV !== 'production' && process.env.AUTH_DEV_MODE !== 'false';

    if (devMode && devUserId) {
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

    const firebaseReady = this.ensureFirebaseAdmin();

    if (firebaseReady) {
      try {
        let decoded: { uid: string; email?: string; name?: string };
        try {
          decoded = await getAuth().verifyIdToken(token);
        } catch (verifyErr: any) {
          const isClockSkew =
            verifyErr?.code === 'auth/id-token-expired' &&
            process.env.NODE_ENV !== 'production' &&
            process.env.FIREBASE_STRICT_EXPIRATION !== 'true';
          if (!isClockSkew) {
            throw verifyErr;
          }
          const payload = JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString('utf8'));
          this.logger.warn(
            `[DEV] Ignoring Firebase ID token expiration due to local clock skew for uid=${payload.user_id || payload.sub}`,
          );
          decoded = {
            uid: payload.user_id || payload.sub,
            email: payload.email,
            name: payload.name,
          };
        }
        const firebaseUid = decoded.uid;
        let userId = firebaseUid;

        if (this.prisma) {
          let user = await this.prisma.user.findUnique({ where: { firebaseUid } });
          if (!user && decoded.email) {
            const byEmail = await this.prisma.user.findUnique({ where: { email: decoded.email } });
            if (byEmail) {
              user = await this.prisma.user.update({
                where: { id: byEmail.id },
                data: { firebaseUid },
              });
            }
          }
          if (!user) {
            user = await this.prisma.user.create({
              data: {
                firebaseUid,
                displayName: decoded.name || decoded.email?.split('@')[0] || 'MyCircle Member',
                email: decoded.email ?? null,
                discoverable: false,
              },
            });
          }
          userId = user.id;
        }

        req.user = {
          id: userId,
          firebaseUid,
          email: decoded.email,
        } satisfies AuthenticatedUser;
        return true;
      } catch (err) {
        this.logger.warn(`Firebase token verification failed: ${(err as Error).message}`);
        throw new UnauthorizedException('Invalid or expired Firebase ID token');
      }
    }

    if (!devMode) {
      throw new UnauthorizedException('Firebase Admin is not configured');
    }

    // Fallback when running unit tests without Firebase credentials
    req.user = { id: token, firebaseUid: token } satisfies AuthenticatedUser;
    return true;
  }
}
