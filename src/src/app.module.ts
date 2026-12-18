import { Module } from '@nestjs/common';
import { CoreModule } from './core/core.module';
import { CircleAndCommunityModule } from './modules/circle-and-community/circle-and-community.module';
import { IdentityAndMembershipModule } from './modules/identity-and-membership/identity-and-membership.module';
import { CommunicationModule } from './modules/communication/communication.module';
import { TrustAndVerificationModule } from './modules/trust-and-verification/trust-and-verification.module';
import { SubscriptionsAndEntitlementsModule } from './modules/subscriptions-and-entitlements/subscriptions-and-entitlements.module';
import { CircleLifecycleModule } from './modules/circle-lifecycle/circle-lifecycle.module';
import { FinancialManagementModule } from './modules/financial-management/financial-management.module';
import { FinancialGovernanceModule } from './modules/financial-governance/financial-governance.module';
import { LendingAdministrationModule } from './modules/lending-administration/lending-administration.module';
import { WelfareAndEmergencyModule } from './modules/welfare-and-emergency/welfare-and-emergency.module';
import { OpportunitiesModule } from './modules/opportunities/opportunities.module';
import { GoalsAndExecutionModule } from './modules/goals-and-execution/goals-and-execution.module';
import { ProjectManagementModule } from './modules/project-management/project-management.module';
import { SkillsAndKnowledgeModule } from './modules/skills-and-knowledge/skills-and-knowledge.module';
import { MeetingsAndEventsModule } from './modules/meetings-and-events/meetings-and-events.module';
import { GovernanceAndVotingModule } from './modules/governance-and-voting/governance-and-voting.module';
import { DisputeResolutionModule } from './modules/dispute-resolution/dispute-resolution.module';
import { CollectiveCommerceModule } from './modules/collective-commerce/collective-commerce.module';
import { FinancialAndParticipationPassportModule } from './modules/financial-and-participation-passport/financial-and-participation-passport.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { SearchAndDiscoveryModule } from './modules/search-and-discovery/search-and-discovery.module';
import { AnalyticsAndReportingModule } from './modules/analytics-and-reporting/analytics-and-reporting.module';
import { PlatformAdministrationModule } from './modules/platform-administration/platform-administration.module';
import { CustomerSupportModule } from './modules/customer-support/customer-support.module';
import { MerryGoRoundModule } from './modules/merry-go-round/merry-go-round.module';
import { MessagingModule } from './modules/messaging/messaging.module';

@Module({
  imports: [
    CoreModule,
    CircleAndCommunityModule,
    IdentityAndMembershipModule,
    CommunicationModule,
    TrustAndVerificationModule,
    SubscriptionsAndEntitlementsModule,
    CircleLifecycleModule,
    FinancialManagementModule,
    FinancialGovernanceModule,
    LendingAdministrationModule,
    WelfareAndEmergencyModule,
    OpportunitiesModule,
    GoalsAndExecutionModule,
    ProjectManagementModule,
    SkillsAndKnowledgeModule,
    MeetingsAndEventsModule,
    GovernanceAndVotingModule,
    DisputeResolutionModule,
    CollectiveCommerceModule,
    FinancialAndParticipationPassportModule,
    NotificationsModule,
    SearchAndDiscoveryModule,
    AnalyticsAndReportingModule,
    PlatformAdministrationModule,
    CustomerSupportModule,
    MerryGoRoundModule,
    MessagingModule,
  ],
})
export class AppModule {}
