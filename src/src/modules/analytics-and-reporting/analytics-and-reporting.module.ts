import { Module } from '@nestjs/common';
import { AnalyticsAndReportingController } from './analytics-and-reporting.controller';

@Module({ controllers: [AnalyticsAndReportingController] })
export class AnalyticsAndReportingModule {}
