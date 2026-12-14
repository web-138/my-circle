import { Module } from '@nestjs/common';
import { ProjectManagementController } from './project-management.controller';

@Module({ controllers: [ProjectManagementController] })
export class ProjectManagementModule {}
