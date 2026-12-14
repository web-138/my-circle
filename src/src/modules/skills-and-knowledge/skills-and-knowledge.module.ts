import { Module } from '@nestjs/common';
import { SkillsAndKnowledgeController } from './skills-and-knowledge.controller';

@Module({ controllers: [SkillsAndKnowledgeController] })
export class SkillsAndKnowledgeModule {}
