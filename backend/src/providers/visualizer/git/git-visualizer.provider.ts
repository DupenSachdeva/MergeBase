import { Injectable } from '@nestjs/common';
import {
  IVisualizerProvider,
  Visualization,
  VisualizationNode,
  VisualizationEdge,
  VisualizationRef,
} from '../interfaces/visualizer.interface';
import { LoggerService } from '@/shared/logger/logger.service';
import { execFileSync } from 'child_process';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class GitVisualizerProvider implements IVisualizerProvider {
  constructor(private logger: LoggerService) {}

  async generateVisualization(containerId: string): Promise<Visualization> {
    const reqId = uuidv4();
    this.logger.log('Generating Git visualization', { reqId, containerId });

    try {
      const nodes = await this.getCommitNodes(containerId);
      const edges = await this.getCommitEdges(containerId);
      const refs = await this.getRefs(containerId);

      this.logger.log('Visualization generated', {
        reqId,
        containerId,
        nodeCount: nodes.length,
        edgeCount: edges.length,
      });

      return { nodes, edges, refs };
    } catch (error) {
      this.logger.error('Failed to generate visualization', { reqId, containerId }, error);
      throw error;
    }
  }

  private async getCommitNodes(containerId: string): Promise<VisualizationNode[]> {
    try {
      const output = this.runGit(containerId, ['log', '--all', '--pretty=format:%H|%s']).toString();

      if (!output.trim()) {
        return [];
      }

      return output
        .trim()
        .split('\n')
        .filter(line => line.length > 0)
        .map(line => {
          const [sha, message] = line.split('|');
          return {
            id: sha,
            label: message.slice(0, 50),
            sha,
            type: 'commit' as const,
          };
        });
    } catch {
      return [];
    }
  }

  private async getCommitEdges(containerId: string): Promise<VisualizationEdge[]> {
    try {
      const output = this.runGit(containerId, [
        'rev-list',
        '--all',
        '--parents',
        '--max-count=100',
      ]).toString();

      if (!output.trim()) {
        return [];
      }

      const edges: VisualizationEdge[] = [];

      output
        .trim()
        .split('\n')
        .forEach(line => {
          const parts = line.split(' ');
          if (parts.length > 1) {
            const child = parts[0];
            for (let i = 1; i < parts.length; i++) {
              edges.push({ from: child, to: parts[i] });
            }
          }
        });

      return edges;
    } catch {
      return [];
    }
  }

  private async getRefs(containerId: string): Promise<VisualizationRef[]> {
    const refs: VisualizationRef[] = [];

    try {
      // Get branches
      const branchOutput = this.runGit(containerId, [
        'branch',
        '-a',
        '--format=%(refname:short)|%(objectname:short)',
      ]).toString();

      branchOutput
        .trim()
        .split('\n')
        .filter(line => line.length > 0)
        .forEach(line => {
          const [name, sha] = line.split('|');
          refs.push({
            name,
            sha,
            type: 'branch',
          });
        });

      // Get HEAD
      try {
        const headOutput = this.runGit(containerId, ['rev-parse', 'HEAD']).toString();

        if (headOutput.trim()) {
          refs.push({
            name: 'HEAD',
            sha: headOutput.trim(),
            type: 'HEAD',
          });
        }
      } catch {}

      // Get tags
      try {
        const tagOutput = this.runGit(containerId, ['tag']).toString();

        tagOutput
          .trim()
          .split('\n')
          .filter(line => line.length > 0)
          .forEach(tag => {
            refs.push({
              name: tag,
              sha: tag,
              type: 'tag',
            });
          });
      } catch {}
    } catch (error) {
      this.logger.debug('Error fetching refs', { containerId }, error);
    }

    return refs;
  }

  getCapabilities(): string[] {
    return ['GIT'];
  }

  private runGit(containerId: string, args: string[], timeout = 10000): Buffer {
    return execFileSync('docker', ['exec', containerId, 'git', '-C', '/workspace', ...args], {
      timeout,
      stdio: ['ignore', 'pipe', 'ignore'],
    });
  }
}
