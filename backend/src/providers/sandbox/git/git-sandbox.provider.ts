import { Injectable } from '@nestjs/common';
import { ISandboxProvider, SandboxState } from '../interfaces/sandbox-provider.interface';
import { LoggerService } from '@/shared/logger/logger.service';
import { execSync } from 'child_process';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class GitSandboxProvider implements ISandboxProvider {
  constructor(private logger: LoggerService) {}

  async createSandbox(sessionId: string, config: any): Promise<SandboxState> {
    const reqId = uuidv4();
    this.logger.log('Creating Git sandbox', { reqId, sessionId });

    const containerId = `mergebase-git-${sessionId.slice(0, 8)}`;

    try {
      // Create Docker container
      const createCmd = `docker run -d --name ${containerId} -v /workspace:/workspace ubuntu:22.04 sleep infinity`;
      execSync(createCmd, { timeout: 30000 });

      this.logger.log('Container created', { reqId, sessionId, containerId });

      // Setup Git inside container
      const setupCommands = [
        'apt-get update',
        'apt-get install -y git',
        'cd /workspace && git init',
        'cd /workspace && git config user.email "test@mergebase.dev"',
        'cd /workspace && git config user.name "Test User"',
        'cd /workspace && git init --bare remote.git',
        'cd /workspace && git remote add origin /workspace/remote.git',
      ];

      for (const cmd of setupCommands) {
        execSync(`docker exec ${containerId} bash -c "${cmd}"`, { timeout: 30000 });
      }

      // Create initial commits based on config
      if (config?.initialCommits) {
        for (const commitMsg of config.initialCommits) {
          execSync(
            `docker exec ${containerId} bash -c "cd /workspace && echo 'content' > file.txt && git add . && git commit -m '${commitMsg}'"`,
            { timeout: 30000 }
          );
        }
      }

      this.logger.log('Git sandbox setup completed', { reqId, sessionId, containerId });

      return {
        containerId,
        status: 'READY',
        createdAt: new Date(),
        metadata: { provider: 'GitSandboxProvider' },
      };
    } catch (error) {
      this.logger.error('Failed to create Git sandbox', { reqId, sessionId }, error);
      throw error;
    }
  }

  async destroySandbox(sessionId: string, containerId: string): Promise<void> {
    const reqId = uuidv4();
    this.logger.log('Destroying Git sandbox', { reqId, sessionId, containerId });

    try {
      execSync(`docker rm -f ${containerId}`, { timeout: 30000 });
      this.logger.log('Git sandbox destroyed', { reqId, sessionId, containerId });
    } catch (error) {
      this.logger.error('Error destroying sandbox', { reqId, sessionId }, error);
    }
  }

  async getState(containerId: string): Promise<SandboxState> {
    try {
      const output = execSync(`docker inspect ${containerId}`, { timeout: 10000 });
      const info = JSON.parse(output.toString())[0];

      return {
        containerId,
        status: info.State.Status,
        createdAt: new Date(info.Created),
        metadata: info,
      };
    } catch (error) {
      throw new Error(`Failed to get sandbox state: ${error}`);
    }
  }

  async healthCheck(containerId: string): Promise<boolean> {
    try {
      execSync(`docker exec ${containerId} bash -c "cd /workspace && git status"`, {
        timeout: 10000,
      });
      return true;
    } catch {
      return false;
    }
  }

  getCapabilities(): string[] {
    return ['GIT'];
  }
}
