import { Injectable } from '@nestjs/common';
import { spawn, IPty } from 'node-pty';
import { LoggerService } from '@/shared/logger/logger.service';
import { v4 as uuidv4 } from 'uuid';

interface PtyProcessInfo {
  pty: IPty;
  sessionId: string;
  containerId: string;
  createdAt: Date;
}

@Injectable()
export class PtyService {
  private ptyProcesses = new Map<string, PtyProcessInfo>();

  constructor(private logger: LoggerService) {}

  createPty(sessionId: string, containerId: string, cols: number = 120, rows: number = 30): IPty {
    const reqId = uuidv4();
    this.logger.log('Creating PTY process', { reqId, sessionId, containerId });

    try {
      const command = `docker`;
      const args = ['exec', '-i', containerId, 'bash', '-i'];

      const pty = spawn(command, args, {
        name: 'xterm-color',
        cols,
        rows,
        cwd: '/workspace',
      });

      this.ptyProcesses.set(sessionId, {
        pty,
        sessionId,
        containerId,
        createdAt: new Date(),
      });

      this.logger.log('PTY process created successfully', { reqId, sessionId });
      return pty;
    } catch (error) {
      this.logger.error('Failed to create PTY process', { reqId, sessionId }, error);
      throw error;
    }
  }

  getPty(sessionId: string): IPty | undefined {
    return this.ptyProcesses.get(sessionId)?.pty;
  }

  destroyPty(sessionId: string) {
    const reqId = uuidv4();
    const info = this.ptyProcesses.get(sessionId);

    if (!info) {
      this.logger.warn('PTY process not found', { reqId, sessionId });
      return;
    }

    try {
      if (info.pty) {
        try {
          info.pty.kill();
        } catch {
          // Process might already be dead
        }
      }
      this.ptyProcesses.delete(sessionId);
      this.logger.log('PTY process destroyed', { reqId, sessionId });
    } catch (error) {
      this.logger.error('Error destroying PTY', { reqId, sessionId }, error);
    }
  }

  listActivePtyProcesses(): any[] {
    return Array.from(this.ptyProcesses.values()).map(info => ({
      sessionId: info.sessionId,
      containerId: info.containerId,
      createdAt: info.createdAt,
    }));
  }

  cleanup() {
    const reqId = uuidv4();
    this.logger.log('Cleaning up all PTY processes', { reqId });

    for (const [sessionId] of this.ptyProcesses) {
      this.destroyPty(sessionId);
    }

    this.logger.log('All PTY processes cleaned up', { reqId });
  }
}
