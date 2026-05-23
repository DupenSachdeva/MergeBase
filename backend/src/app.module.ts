import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './modules/auth/auth.module';
import { ChallengeModule } from './modules/challenge/challenge.module';
import { SessionModule } from './modules/session/session.module';
import { PtyModule } from './modules/pty/pty.module';
import { PrismaService } from './prisma/prisma.service';
import { LoggerService } from './shared/logger/logger.service';
import { StartChallengeOrchestrator } from './orchestrators/challenge/start-challenge.orchestrator';
import { SubmitChallengeOrchestrator } from './orchestrators/challenge/submit-challenge.orchestrator';
import { ChallengeOrchestratorController } from './orchestrators/challenge/challenge-orchestrator.controller';
import { SandboxRegistry } from './providers/sandbox/sandbox.registry';
import { GitSandboxProvider } from './providers/sandbox/git/git-sandbox.provider';
import { VisualizerRegistry } from './providers/visualizer/visualizer.registry';
import { GitVisualizerProvider } from './providers/visualizer/git/git-visualizer.provider';
import { EvaluationRegistry } from './providers/evaluation/evaluation.registry';
import { GitEvaluationProvider } from './providers/evaluation/git/git-evaluation.provider';
import { TestController } from './shared/controllers/test.controller';
import { VisualizerController } from './shared/controllers/visualizer.controller';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    AuthModule,
    ChallengeModule,
    SessionModule,
    PtyModule,
  ],
  controllers: [
    ChallengeOrchestratorController,
    TestController,
    VisualizerController,
  ],
  providers: [
    PrismaService,
    LoggerService,
    StartChallengeOrchestrator,
    SubmitChallengeOrchestrator,
    GitSandboxProvider,
    SandboxRegistry,
    GitVisualizerProvider,
    VisualizerRegistry,
    GitEvaluationProvider,
    EvaluationRegistry,
  ],
})
export class AppModule {}
