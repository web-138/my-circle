import { Global, Module } from '@nestjs/common';
import { AuthGuard } from './auth.guard';
import { AuditService } from './audit.service';
import { CircleIsolationGuard } from './circle-isolation.guard';
import { PlatformAdminGuard } from './platform-admin.guard';
import { PrismaService } from './prisma.service';
import { SafeguardService } from './safeguard.service';

@Global()
@Module({
  providers: [PrismaService, AuthGuard, CircleIsolationGuard, PlatformAdminGuard, SafeguardService, AuditService],
  exports: [PrismaService, AuthGuard, CircleIsolationGuard, PlatformAdminGuard, SafeguardService, AuditService],
})
export class CoreModule {}
