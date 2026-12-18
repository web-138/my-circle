import { ForbiddenException, ValidationPipe } from '@nestjs/common';
import { GUARDS_METADATA } from '@nestjs/common/constants';
import { IdentityAndMembershipController } from '../modules/identity-and-membership/identity-and-membership.controller';
import { TrustAndVerificationController } from '../modules/trust-and-verification/trust-and-verification.controller';
import { AuthGuard } from './auth.guard';
import { PlatformAdminGuard } from './platform-admin.guard';

describe('API Security Regression Suite', () => {
  it('blocks PUT /users/register from overwriting another user firebaseUid', async () => {
    const mockService = { upsertUser: jest.fn() } as any;
    const controller = new IdentityAndMembershipController(mockService);

    expect(() =>
      controller.registerOrSync(
        { user: { id: 'u1', firebaseUid: 'fb-uid-1' } },
        { firebaseUid: 'fb-uid-2', email: 'victim@example.com', displayName: 'Victim' } as any,
      ),
    ).toThrow(ForbiddenException);
    expect(mockService.upsertUser).not.toHaveBeenCalled();
  });

  it('enforces AuthGuard and PlatformAdminGuard on verification approval', () => {
    const guards = Reflect.getMetadata(
      GUARDS_METADATA,
      TrustAndVerificationController.prototype.approveVerification,
    );
    expect(guards).toEqual(expect.arrayContaining([AuthGuard, PlatformAdminGuard]));
  });

  it('rejects non-whitelisted payload properties via ValidationPipe', async () => {
    const pipe = new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    });
    class SampleDto {}
    await expect(
      pipe.transform({ role: 'super_admin' }, { type: 'body', metatype: SampleDto }),
    ).rejects.toThrow();
  });
});
