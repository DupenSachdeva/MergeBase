import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Socket, Server } from 'socket.io';
import { PtyService } from './pty.service';
import { SessionService } from '@/modules/session/session.service';
import { LoggerService } from '@/shared/logger/logger.service';
import { v4 as uuidv4 } from 'uuid';

@WebSocketGateway({ namespace: 'terminal', cors: { origin: '*' } })
export class PtyGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server!: Server;

  private clientSessions = new Map<string, string>();

  constructor(
    private pty: PtyService,
    private sessions: SessionService,
    private logger: LoggerService
  ) {}

  handleConnection(client: Socket) {
    const reqId = uuidv4();
    this.logger.log('Terminal client connected', { reqId, clientId: client.id });
  }

  handleDisconnect(client: Socket) {
    const reqId = uuidv4();
    const sessionId = this.clientSessions.get(client.id);

    if (sessionId) {
      this.pty.destroyPty(sessionId);
      this.clientSessions.delete(client.id);
    }

    this.logger.log('Terminal client disconnected', { reqId, clientId: client.id, sessionId });
  }

  @SubscribeMessage('terminal:connect')
  async handleTerminalConnect(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { sessionId?: string; containerId?: string }
  ) {
    const reqId = uuidv4();
    const sessionId = data?.sessionId;

    this.logger.log('Terminal connect requested', {
      reqId,
      sessionId,
      requestedContainerId: data?.containerId,
    });

    try {
      if (!sessionId) {
        client.emit('terminal:error', {
          sessionId,
          error: 'Terminal session id is required',
        });
        return;
      }

      const session = await this.sessions.findById(sessionId);
      const containerId = session.containerId;

      if (!containerId) {
        client.emit('terminal:error', {
          sessionId,
          error: 'Terminal session is missing sandbox container information',
        });
        return;
      }

      const ptyProcess = this.pty.createPty(sessionId, containerId);
      this.clientSessions.set(client.id, sessionId);

      ptyProcess.onData((output: string) => {
        client.emit('terminal:output', {
          sessionId,
          data: output,
        });
      });

      ptyProcess.onExit(() => {
        this.logger.log('Terminal process exited', { reqId, sessionId });
        client.emit('terminal:exit', { sessionId });
        this.pty.destroyPty(sessionId);
      });

      client.emit('terminal:ready', { sessionId });
      this.logger.log('Terminal ready', { reqId, sessionId });
    } catch (error) {
      this.logger.error('Failed to connect terminal', { reqId, sessionId }, error);
      client.emit('terminal:error', {
        sessionId,
        error: 'Failed to connect to terminal',
      });
    }
  }

  @SubscribeMessage('terminal:input')
  handleTerminalInput(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { sessionId: string; input: string }
  ) {
    const { sessionId, input } = data;
    const ptyProcess = this.pty.getPty(sessionId);

    if (!ptyProcess) {
      client.emit('terminal:error', {
        sessionId,
        error: 'Terminal not connected',
      });
      return;
    }

    try {
      ptyProcess.write(input);
    } catch (error) {
      const reqId = uuidv4();
      this.logger.error('Error writing to terminal', { reqId, sessionId }, error);
      client.emit('terminal:error', {
        sessionId,
        error: 'Failed to write to terminal',
      });
    }
  }

  @SubscribeMessage('terminal:resize')
  handleTerminalResize(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { sessionId: string; cols: number; rows: number }
  ) {
    const { sessionId, cols, rows } = data;
    const ptyProcess = this.pty.getPty(sessionId);

    if (!ptyProcess) {
      return;
    }

    try {
      ptyProcess.resize(cols, rows);
    } catch (error) {
      const reqId = uuidv4();
      this.logger.error('Error resizing terminal', { reqId, sessionId }, error);
    }
  }

  @SubscribeMessage('terminal:disconnect')
  handleTerminalDisconnect(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { sessionId?: string }
  ) {
    const sessionId = data?.sessionId ?? this.clientSessions.get(client.id);
    if (!sessionId) {
      return;
    }

    this.pty.destroyPty(sessionId);
    this.clientSessions.delete(client.id);
    client.emit('terminal:disconnected', { sessionId });
  }
}
