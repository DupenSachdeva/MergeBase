import { Injectable } from '@nestjs/common';
import { tool } from '@langchain/core/tools';
import { z } from 'zod';
import { execFileSync } from 'child_process';
import { SessionService } from '@/modules/session/session.service';

@Injectable()
export class GetGitStateTool {
  constructor(private readonly sessionService: SessionService) {}

  build() {
    return tool(
      async ({ sessionId }) => {
        try {
          const session = await this.sessionService.findById(sessionId);

          if (!session.containerId) {
            return 'Session does not have a running sandbox container.';
          }

          const branch = this.runGit(session.containerId, ['branch', '--show-current']);
          const branches = this.runGit(session.containerId, [
            'branch',
            '-a',
            '--format=%(refname:short)',
          ]);
          const status = this.runGit(session.containerId, ['status', '--short', '--branch']);
          const log = this.runGit(session.containerId, [
            'log',
            '--all',
            '--decorate',
            '--oneline',
            '--graph',
            '--max-count=20',
          ]);

          return `
Current Branch:
${branch || 'detached HEAD'}

Branches:
${branches || 'No branches found'}

Status:
${status || 'Clean working tree'}

Recent History:
${log || 'No commits found'}
`;
        } catch (error) {
          const message = error instanceof Error ? error.message : 'Unknown error';
          return `Unable to read Git state: ${message}`;
        }
      },
      {
        name: 'get_git_state',
        description: 'Get the current Git state for a challenge session.',
        schema: z.object({
          sessionId: z.string(),
        }),
      },
    );
  }

  private runGit(containerId: string, args: string[]) {
    return execFileSync('docker', ['exec', containerId, 'git', '-C', '/workspace', ...args], {
      timeout: 10000,
      stdio: ['ignore', 'pipe', 'pipe'],
      encoding: 'utf8',
    }).trim();
  }
}
