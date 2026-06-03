import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { AiService } from '../services/ai.service';

@WebSocketGateway({
  namespace: 'ai',
  cors: {
    origin: '*',
  },
})
export class AiGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server!: Server;

  constructor(private readonly aiService: AiService) {}

  handleConnection(client: Socket) {
    console.log(`AI Socket Connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    console.log(`AI Socket Disconnected: ${client.id}`);
  }

  @SubscribeMessage('ai:message')
  async handleAiMessage(
    @ConnectedSocket() client: Socket,
    @MessageBody()
    body: {
      aiSessionId?: string;
      userMessage?: string;
      capabilities?: string[];
      challengeId?: string;
      sessionId?: string;
    },
  ) {
    const aiSessionId = body?.aiSessionId;
    const userMessage = body?.userMessage?.trim();

    if (!aiSessionId || !userMessage) {
      client.emit('ai:error', {
        message: 'AI session id and user message are required',
      });
      return;
    }

    try {
      client.emit('ai:start', { aiSessionId });

      const finalResponse = await this.aiService.invoke({
        aiSessionId,
        userMessage,
        capabilities: body.capabilities ?? [],
        context: {
          challengeId: body.challengeId,
          sessionId: body.sessionId,
        },
        onToken: token => {
          client.emit('ai:token', {
            aiSessionId,
            token,
          });
        },
        onTool: tool => {
          client.emit('ai:tool', {
            aiSessionId,
            ...((tool as Record<string, unknown>) ?? {}),
          });
        },
        onThought: thought => {
          client.emit('ai:thought', {
            aiSessionId,
            thought,
          });
        },
      });

      client.emit('ai:end', {
        aiSessionId,
        response: finalResponse,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown AI error';
      console.log(message);
      client.emit('ai:error', {
        aiSessionId,
        message,
      });
    }
  }
}
