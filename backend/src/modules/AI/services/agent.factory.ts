import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ChatOpenAI } from '@langchain/openai';
import { StructuredToolInterface } from '@langchain/core/tools';
import { PromptFactory } from '../prompts/prompt.factory';
import { ToolRegistryService } from './tool-registry.service';

export interface AiAgentRuntime {
  model: ChatOpenAI;
  tools: StructuredToolInterface[];
  systemPrompt: string;
}

@Injectable()
export class AgentFactory {
  constructor(
    private readonly promptFactory: PromptFactory,
    private readonly toolRegistry: ToolRegistryService,
  ) {}

  async create({ capabilities }: { capabilities: string[] }): Promise<AiAgentRuntime> {
    const modelName = process.env.OLLAMA_MODEL;

    if (!modelName) {
      throw new InternalServerErrorException('OLLAMA_MODEL is not configured');
    }

    const systemPrompt = this.promptFactory.build(capabilities);
    const apiKey = process.env.OLLAMA_API_KEY;
    const model = new ChatOpenAI({
      apiKey: apiKey,
      configuration: {
          baseURL: process.env.OLLAMA_BASE_URL,
      },
      modelName,
      temperature: 0.7,
    });
    const tools = await this.toolRegistry.getTools();

    return {
      model,
      tools,
      systemPrompt,
    };
  }
}
