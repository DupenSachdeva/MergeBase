import { Injectable } from '@nestjs/common';
import {
  AIMessage,
  BaseMessage,
  HumanMessage,
  SystemMessage,
  ToolMessage,
} from '@langchain/core/messages';
import { AgentFactory } from './agent.factory';

@Injectable()
export class AiService {
  private readonly memory = new Map<string, BaseMessage[]>();

  constructor(private readonly agentFactory: AgentFactory) {}

  async invoke({
    aiSessionId,
    userMessage,
    capabilities,
    context,
    onToken,
    onTool,
    onThought,
  }: {
    aiSessionId: string;
    userMessage: string;
    capabilities: string[];
    context?: {
      challengeId?: string;
      sessionId?: string;
    };
    onToken: (token: string) => void;
    onTool: (tool: unknown) => void;
    onThought: (thought: string) => void;
  }) {
    const messages = this.memory.get(aiSessionId) ?? [];
    const contextualMessage = this.withContext(userMessage, context);

    messages.push(new HumanMessage(contextualMessage));

    const runtime = await this.agentFactory.create({ capabilities });
    const model = runtime.model.bindTools(runtime.tools);
    const modelMessages: BaseMessage[] = [new SystemMessage(runtime.systemPrompt), ...messages];

    onThought('Checking whether tools are needed');

    let planningMessage = await model.invoke(modelMessages);
    modelMessages.push(planningMessage);

    for (let iteration = 0; iteration < 5 && planningMessage.tool_calls?.length; iteration += 1) {
      for (const toolCall of planningMessage.tool_calls) {
        const selectedTool = runtime.tools.find(tool => tool.name === toolCall.name);

        if (!selectedTool) {
          modelMessages.push(
            new ToolMessage({
              content: `Tool ${toolCall.name} is not available.`,
              tool_call_id: toolCall.id ?? toolCall.name,
              name: toolCall.name,
            }),
          );
          continue;
        }

        onTool({
          tool: toolCall.name,
          input: toolCall.args,
        });

        const result = await selectedTool.invoke(toolCall.args ?? {});
        modelMessages.push(
          new ToolMessage({
            content: this.stringifyToolResult(result),
            tool_call_id: toolCall.id ?? toolCall.name,
            name: toolCall.name,
          }),
        );
      }

      planningMessage = await model.invoke(modelMessages);
      modelMessages.push(planningMessage);
    }

    const finalOutput =
      this.stringifyContent(planningMessage.content) ||
      'I could not generate a response. Please try again.';

    onToken(finalOutput);

    messages.push(new AIMessage(finalOutput));
    this.memory.set(aiSessionId, messages.slice(-20));

    return finalOutput;
  }

  private stringifyToolResult(result: unknown) {
    if (typeof result === 'string') {
      return result;
    }

    return JSON.stringify(result);
  }

  private stringifyContent(content: AIMessage['content']) {
    if (typeof content === 'string') {
      return content;
    }

    return content
      .map(part => {
        if (typeof part === 'string') {
          return part;
        }

        if ('text' in part && typeof part.text === 'string') {
          return part.text;
        }

        return '';
      })
      .join('');
  }

  private withContext(
    userMessage: string,
    context?: {
      challengeId?: string;
      sessionId?: string;
    },
  ) {
    if (!context?.challengeId && !context?.sessionId) {
      return userMessage;
    }

    return `
Context:
- challengeId: ${context.challengeId ?? 'unknown'}
- sessionId: ${context.sessionId ?? 'unknown'}

User question:
${userMessage}
`;
  }
}
