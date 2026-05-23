import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { EvaluationRegistry } from '@/providers/evaluation/evaluation.registry';
import { SandboxRegistry } from '@/providers/sandbox/sandbox.registry';
import { SessionService } from '@/modules/session/session.service';
import { ChallengeService } from '@/modules/challenge/challenge.service';
import { LoggerService } from '@/shared/logger/logger.service';
import { NotFoundException } from '@/shared/exceptions/app.exception';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class SubmitChallengeOrchestrator {
  constructor(
    private prisma: PrismaService,
    private evaluationRegistry: EvaluationRegistry,
    private sandboxRegistry: SandboxRegistry,
    private sessionService: SessionService,
    private challengeService: ChallengeService,
    private logger: LoggerService
  ) {}

  async execute(sessionId: string, userId: string) {
    const reqId = uuidv4();
    this.logger.log('Submitting challenge', { reqId, userId, sessionId });

    // 1. Fetch session
    const session = await this.sessionService.findById(sessionId);

    if (!session) {
      throw new NotFoundException('Session not found');
    }

    if (session.userId !== userId) {
      throw new NotFoundException('Session not found');
    }

    if (!session.containerId) {
      throw new NotFoundException('Sandbox not initialized');
    }

    // 2. Fetch challenge
    const challenge = await this.challengeService.findById(session.challengeId);

    if (!challenge) {
      throw new NotFoundException('Challenge not found');
    }

    // 3. Resolve evaluators
    const evaluators = this.evaluationRegistry.getProviders(challenge.capabilities);

    if (evaluators.length === 0) {
      throw new NotFoundException('No evaluators available');
    }

    // 4. Evaluate challenge
    const evaluator = evaluators[0];
    const result = await evaluator.evaluate(session.containerId, challenge.evaluationRules);

    this.logger.log('Challenge evaluated', {
      reqId,
      sessionId,
      success: result.success,
      score: result.score,
    });

    // 5. Store result
    const evaluation = await this.prisma.evaluationResult.create({
      data: {
        sessionId,
        success: result.success,
        score: result.score,
        feedback: JSON.stringify(result.feedback),
      },
    });

    // 6. Update session status
    await this.sessionService.update(sessionId, { status: 'COMPLETED' }, userId);

    // 7. Return evaluation response
    return {
      evaluation: {
        id: evaluation.id,
        sessionId: evaluation.sessionId,
        success: evaluation.success,
        score: evaluation.score,
        feedback: result.feedback,
        evaluatedAt: evaluation.evaluatedAt,
      },
    };
  }
}
