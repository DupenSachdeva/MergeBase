import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { SandboxRegistry } from '@/providers/sandbox/sandbox.registry';
import { VisualizerRegistry } from '@/providers/visualizer/visualizer.registry';
import { EvaluationRegistry } from '@/providers/evaluation/evaluation.registry';
import { SessionService } from '@/modules/session/session.service';
import { ChallengeService } from '@/modules/challenge/challenge.service';
import { LoggerService } from '@/shared/logger/logger.service';
import { NotFoundException, ValidationException } from '@/shared/exceptions/app.exception';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class StartChallengeOrchestrator {
  constructor(
    private prisma: PrismaService,
    private sandboxRegistry: SandboxRegistry,
    private visualizerRegistry: VisualizerRegistry,
    private sessionService: SessionService,
    private challengeService: ChallengeService,
    private logger: LoggerService
  ) {}

  async execute(challengeId: string, userId: string) {
    const reqId = uuidv4();
    this.logger.log('Starting challenge orchestration', { reqId, userId, challengeId });

    // 1. Validate user
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // 2. Fetch challenge
    const challenge = await this.challengeService.findById(challengeId);

    if (!challenge) {
      throw new NotFoundException('Challenge not found');
    }

    // 3. Create session
    const session = await this.sessionService.create({ challengeId }, userId);
    this.logger.log('Session created', { reqId, sessionId: session.id });

    // 4. Resolve sandbox providers
    const sandboxProviders = this.sandboxRegistry.getProviders(challenge.capabilities);

    if (sandboxProviders.length === 0) {
      throw new ValidationException(`No sandbox providers available for: ${challenge.capabilities}`);
    }

    // 5. Create sandbox
    let containerId: string | undefined;

    try {
      const provider = sandboxProviders[0];
      const sandboxState = await provider.createSandbox(session.id, challenge.starterConfig);
      containerId = sandboxState.containerId;

      this.logger.log('Sandbox created', { reqId, sessionId: session.id, containerId });

      // 6. Attach container to session
      await this.sessionService.update(session.id, { containerId, status: 'RUNNING' }, userId);

      // Get visualization
      const visualizer = this.visualizerRegistry.getProvider('GIT');
      const visualization = visualizer
        ? await visualizer.generateVisualization(containerId)
        : { nodes: [], edges: [], refs: [] };

      // 7. Return session info
      const updatedSession = await this.sessionService.findById(session.id);

      return {
        session: updatedSession,
        visualization,
        terminal: {
          url: `ws://${process.env.HOST || 'localhost'}:${process.env.PORT || 3000}/terminal`,
          events: ['terminal:connect', 'terminal:input', 'terminal:resize', 'terminal:disconnect'],
        },
      };
    } catch (error) {
      // Cleanup on failure
      if (containerId) {
        const provider = sandboxProviders[0];
        try {
          await provider.destroySandbox(session.id, containerId);
        } catch (cleanupError) {
          this.logger.error('Error cleaning up sandbox', { reqId, containerId }, cleanupError);
        }
      }

      await this.sessionService.update(session.id, { status: 'FAILED' }, userId);
      this.logger.error('Challenge start failed', { reqId, sessionId: session.id }, error);
      throw error;
    }
  }
}
