import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './modules/auth/auth.module';
import { ChallengeModule } from './modules/challenge/challenge.module';
import { SessionModule } from './modules/session/session.module';
import { PtyModule } from './modules/pty/pty.module';
import { LoggingModule } from './modules/logging/logging.module';
import { OrchestratorModule } from './orchestrators/orchestrator.module';
import { SandboxModule } from './providers/sandbox/sandbox.module';
import { VisualizerModule } from './providers/visualizer/visualizer.module';
import { EvaluationModule } from './providers/evaluation/evaluation.module';
import { AiModule } from './modules/AI/ai.module';
import { PrismaService } from './prisma/prisma.service';
import { LoggerService } from './shared/logger/logger.service';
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
    LoggingModule,
    OrchestratorModule,
    SandboxModule,
    VisualizerModule,
    EvaluationModule,
    AiModule,
  ],
  controllers: [TestController, VisualizerController],
  providers: [PrismaService, LoggerService],
})
export class AppModule {}
