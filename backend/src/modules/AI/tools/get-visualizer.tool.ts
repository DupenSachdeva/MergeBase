import { Injectable } from '@nestjs/common';
import { tool } from '@langchain/core/tools';
import { z } from 'zod';
import { SessionService } from '@/modules/session/session.service';
import { VisualizerRegistry } from '@/providers/visualizer/visualizer.registry';

@Injectable()
export class GetVisualizerTool {
  constructor(
    private readonly sessionService: SessionService,
    private readonly visualizerRegistry: VisualizerRegistry,
  ) {}

  build() {
    return tool(
      async ({ sessionId, capability }) => {
        try {
          const session = await this.sessionService.findById(sessionId);

          if (!session.containerId) {
            return 'Session does not have a running sandbox container.';
          }

          const visualizer = this.visualizerRegistry.getProvider(capability ?? 'GIT');

          if (!visualizer) {
            return `No visualizer found for ${capability ?? 'GIT'}.`;
          }

          const visualization = await visualizer.generateVisualization(session.containerId);

          return JSON.stringify(visualization, null, 2);
        } catch (error) {
          const message = error instanceof Error ? error.message : 'Unknown error';
          return `Unable to get visualization: ${message}`;
        }
      },
      {
        name: 'get_visualizer',
        description: 'Get the current challenge visualization data for a session.',
        schema: z.object({
          sessionId: z.string(),
          capability: z.string().default('GIT').optional(),
        }),
      },
    );
  }
}
