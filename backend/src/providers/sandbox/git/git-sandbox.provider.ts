import { Injectable } from '@nestjs/common';
import { ISandboxProvider, SandboxState } from '../interfaces/sandbox-provider.interface';
import { LoggerService } from '@/shared/logger/logger.service';
import { execFileSync } from 'child_process';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class GitSandboxProvider implements ISandboxProvider {
  constructor(private logger: LoggerService) {}

  async createSandbox(sessionId: string, config: any): Promise<SandboxState> {
    const reqId = uuidv4();
    this.logger.log('Creating Git sandbox', { reqId, sessionId });

    const containerId = this.createContainerName(sessionId, reqId);
    const workspaceVolume = `${containerId}-workspace`;

    try {
      this.runDocker([
        'run',
        '-d',
        '--name',
        containerId,
        '--mount',
        `type=volume,source=${workspaceVolume},target=/workspace`,
        '--workdir',
        '/workspace',
        'ubuntu:22.04',
        'sleep',
        'infinity',
      ]);

      this.logger.log('Container created', { reqId, sessionId, containerId });

      await this.setupGitRepository(reqId, sessionId, containerId);

      // Create initial commits based on config
      await this.createInitialCommits(containerId, config?.initialCommits);

      this.logger.log('Git sandbox setup completed', { reqId, sessionId, containerId });

      return {
        containerId,
        status: 'READY',
        createdAt: new Date(),
        metadata: { provider: 'GitSandboxProvider', workspaceVolume },
      };
    } catch (error) {
      this.logger.error('Failed to create Git sandbox', { reqId, sessionId }, error);
      this.cleanupContainer(containerId);
      this.cleanupVolume(workspaceVolume);
      throw error;
    }
  }

  async destroySandbox(sessionId: string, containerId: string): Promise<void> {
    const reqId = uuidv4();
    this.logger.log('Destroying Git sandbox', { reqId, sessionId, containerId });

    try {
      this.cleanupContainer(containerId);
      this.cleanupVolume(`${containerId}-workspace`);
      this.logger.log('Git sandbox destroyed', { reqId, sessionId, containerId });
    } catch (error) {
      this.logger.error('Error destroying sandbox', { reqId, sessionId }, error);
    }
  }

  async getState(containerId: string): Promise<SandboxState> {
    try {
      const output = this.runDocker(['inspect', containerId], 10000);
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
      this.runInContainer(containerId, ['git', '-C', '/workspace', 'status'], 10000);
      return true;
    } catch {
      return false;
    }
  }

  getCapabilities(): string[] {
    return ['GIT'];
  }

  private async setupGitRepository(
    reqId: string,
    sessionId: string,
    containerId: string
  ): Promise<void> {
    this.runInContainer(
      containerId,
      ['sh', '-c', 'apt-get update && apt-get install -y --no-install-recommends git ca-certificates'],
      60000
    );
    this.logger.log('Installed Git in sandbox container', { reqId, sessionId, containerId });

    const gitCommands = [
      ['git', '-C', '/workspace', 'init'],
      ['git', '-C', '/workspace', 'config', 'user.email', 'test@mergebase.dev'],
      ['git', '-C', '/workspace', 'config', 'user.name', 'Test User'],
      ['git', '-C', '/workspace', 'init', '--bare', 'remote.git'],
      ['git', '-C', '/workspace', 'remote', 'add', 'origin', '/workspace/remote.git'],
    ];

    for (const args of gitCommands) {
      this.runInContainer(containerId, args);
      this.logger.log('Executed setup command', {
        reqId,
        sessionId,
        containerId,
        cmd: args.join(' '),
      });
    }
  }

  private async createInitialCommits(containerId: string, initialCommits: unknown): Promise<void> {
    if (!Array.isArray(initialCommits)) {
      return;
    }

    for (const [index, commitMsg] of initialCommits.entries()) {
      if (typeof commitMsg !== 'string' || commitMsg.trim().length === 0) {
        continue;
      }

      this.runInContainer(containerId, [
        'sh',
        '-c',
        'printf "%s\\n" "$1" > /workspace/file.txt',
        'sh',
        `content ${index + 1}`,
      ]);
      this.runInContainer(containerId, ['git', '-C', '/workspace', 'add', 'file.txt']);
      this.runInContainer(containerId, ['git', '-C', '/workspace', 'commit', '-m', commitMsg]);
    }
  }

  private createContainerName(sessionId: string, reqId: string): string {
    const safeSessionId = sessionId.toLowerCase().replace(/[^a-z0-9_.-]/g, '-').slice(0, 24);
    return `mergebase-git-${safeSessionId || 'session'}-${reqId.slice(0, 8)}`;
  }

  private cleanupContainer(containerId: string): void {
    try {
      this.runDocker(['rm', '-f', containerId]);
    } catch {
      // The container may not exist if creation failed early.
    }
  }

  private cleanupVolume(volumeName: string): void {
    try {
      this.runDocker(['volume', 'rm', '-f', volumeName]);
    } catch {
      // The volume may not exist if container creation failed early.
    }
  }

  private runDocker(args: string[], timeout = 30000): Buffer {
    return execFileSync('docker', args, { timeout });
  }

  private runInContainer(containerId: string, args: string[], timeout = 30000): Buffer {
    return this.runDocker(['exec', containerId, ...args], timeout);
  }
}
