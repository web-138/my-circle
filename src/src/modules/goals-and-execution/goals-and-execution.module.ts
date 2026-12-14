import { Module } from '@nestjs/common';
import { GoalsAndExecutionController } from './goals-and-execution.controller';

@Module({ controllers: [GoalsAndExecutionController] })
export class GoalsAndExecutionModule {}
