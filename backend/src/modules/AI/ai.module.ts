import { Module } from '@nestjs/common';
import { ChallengeModule } from '../challenge/challenge.module';
import { SessionModule } from '../session/session.module';
import { VisualizerModule } from '@/providers/visualizer/visualizer.module';
import { AiGateway } from './gateway/ai.gateway';
import { PromptFactory } from './prompts/prompt.factory';
import { AgentFactory } from './services/agent.factory';
import { AiService } from './services/ai.service';
import { StreamService } from './services/stream.service';
import { ToolRegistryService } from './services/tool-registry.service';
import { GetChallengeTool } from './tools/get-challenge.tool';
import { GetGitStateTool } from './tools/get-git-state.tool';
import { GetVisualizerTool } from './tools/get-visualizer.tool';

@Module({
  imports: [ChallengeModule, SessionModule, VisualizerModule],
  providers: [
    AiGateway,
    AiService,
    AgentFactory,
    ToolRegistryService,
    StreamService,
    PromptFactory,
    GetChallengeTool,
    GetGitStateTool,
    GetVisualizerTool,
  ],
  exports: [AiService],
})
export class AiModule {}
