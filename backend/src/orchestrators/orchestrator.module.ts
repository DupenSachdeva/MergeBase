import { Module } from '@nestjs/common';
import { ChallengeOrchestratorController } from './challenge/challenge-orchestrator.controller';
import { StartChallengeOrchestrator } from './challenge/start-challenge.orchestrator';
import { SubmitChallengeOrchestrator } from './challenge/submit-challenge.orchestrator';
import { SandboxModule } from '@/providers/sandbox/sandbox.module';
import { VisualizerModule } from '@/providers/visualizer/visualizer.module';
import { EvaluationModule } from '@/providers/evaluation/evaluation.module';
import { SessionModule } from '@/modules/session/session.module';
import { ChallengeModule } from '@/modules/challenge/challenge.module';
import { PrismaService } from '@/prisma/prisma.service';
import { LoggerService } from '@/shared/logger/logger.service';

@Module({
  imports: [SandboxModule, VisualizerModule, EvaluationModule, SessionModule, ChallengeModule],
  controllers: [ChallengeOrchestratorController],
  providers: [StartChallengeOrchestrator, SubmitChallengeOrchestrator, PrismaService, LoggerService],
})
export class OrchestratorModule {}
