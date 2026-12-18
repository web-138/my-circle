import { Body, Controller, Get, NotFoundException, Param, Post, Req, UseGuards } from '@nestjs/common';
import { AuditService } from '../../core/audit.service';
import { AuthGuard } from '../../core/auth.guard';
import { PlatformAdminGuard } from '../../core/platform-admin.guard';
import { PrismaService } from '../../core/prisma.service';
import { SafeguardService } from '../../core/safeguard.service';

@Controller('verifications')
export class TrustAndVerificationController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly safeguards: SafeguardService,
    private readonly audit: AuditService,
  ) {}

  @Get('health')
  health() { return { module: 'trust-and-verification', status: 'ok' }; }

  @UseGuards(AuthGuard)
  @Post('passkey/toggle')
  async togglePasskey(@Req() req: any, @Body() body: { enrolled: boolean }) {
    return this.prisma.user.update({
      where: { id: req.user.id },
      data: { passkeyEnrolled: Boolean(body.enrolled) },
      select: { id: true, passkeyEnrolled: true },
    });
  }

  @UseGuards(AuthGuard)
  @Post()
  async submitVerification(
    @Req() req: any,
    @Body() body: { tier: 'tier_1' | 'tier_2' | 'tier_3'; evidenceRef: string; county?: string; ward?: string; standing?: string },
  ) {
    const vr = await this.prisma.verificationRequest.create({
      data: {
        userId: req.user.id,
        tier: body.tier,
        evidenceRef: body.evidenceRef,
        county: body.county ?? null,
        ward: body.ward ?? null,
        standing: body.standing ?? null,
        status: 'pending',
      },
    });
    await this.audit.logAndEmit({
      actorUserId: req.user.id,
      action: 'trust.verification_requested',
      resourceType: 'verification_request',
      resourceId: vr.id,
      eventName: 'trust.verification_requested',
      metadata: { tier: body.tier },
    });
    return vr;
  }

  @UseGuards(AuthGuard, PlatformAdminGuard)
  @Post(':id/approve')
  async approveVerification(@Req() req: any, @Param('id') id: string) {
    const vr = await this.prisma.verificationRequest.findUnique({ where: { id } });
    if (!vr) throw new NotFoundException('Verification request not found');

    this.safeguards.assertNoSelfApproval(req.user.id, vr.userId, 'verification_approval');

    const updated = await this.prisma.verificationRequest.update({
      where: { id },
      data: { status: 'approved', reviewedByUserId: req.user.id },
    });
    await this.audit.logAndEmit({
      actorUserId: req.user.id,
      action: 'trust.verification_approved',
      resourceType: 'verification_request',
      resourceId: updated.id,
      eventName: 'trust.verification_approved',
    });
    return updated;
  }
}
