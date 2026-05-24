import { io, Socket } from 'socket.io-client';
import { env } from '@/lib/env';
import { authStorage } from '@/lib/storage';

export type TerminalSocket = Socket<
  {
    'terminal:ready': (payload: { sessionId: string }) => void;
    'terminal:output': (payload: { sessionId: string; data: string }) => void;
    'terminal:exit': (payload: { sessionId: string }) => void;
    'terminal:error': (payload: { sessionId: string; error: string }) => void;
  },
  {
    'terminal:connect': (payload: { sessionId: string; containerId?: string }) => void;
    'terminal:input': (payload: { sessionId: string; input: string }) => void;
    'terminal:resize': (payload: { sessionId: string; cols: number; rows: number }) => void;
    'terminal:disconnect': (payload: { sessionId: string }) => void;
  }
>;

class SocketService {
  private terminalSocket: TerminalSocket | null = null;

  getTerminalSocket() {
    if (this.terminalSocket) {
      return this.terminalSocket;
    }

    this.terminalSocket = io(`${env.socketUrl}/terminal`, {
      transports: ['websocket'],
      autoConnect: false,
      reconnection: true,
      reconnectionAttempts: 8,
      reconnectionDelay: 700,
      auth: {
        token: authStorage.getAccessToken(),
      },
    });

    return this.terminalSocket;
  }

  connectTerminal() {
    const socket = this.getTerminalSocket();
    socket.auth = { token: authStorage.getAccessToken() };
    if (!socket.connected) {
      socket.connect();
    }
    return socket;
  }

  disconnectTerminal() {
    if (this.terminalSocket) {
      this.terminalSocket.removeAllListeners();
      this.terminalSocket.disconnect();
      this.terminalSocket = null;
    }
  }
}

export const socketService = new SocketService();
