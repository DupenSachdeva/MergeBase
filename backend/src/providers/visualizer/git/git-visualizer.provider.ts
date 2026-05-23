import { Injectable } from '@nestjs/common';
import {
  IVisualizerProvider,
  Visualization,
  VisualizationNode,
  VisualizationEdge,
  VisualizationRef,
} from '../interfaces/visualizer.interface';
import { LoggerService } from '@/shared/logger/logger.service';
import { execSync } from 'child_process';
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
      const output = execSync(
        `docker exec ${containerId} bash -c "cd /workspace && git log --all --pretty=format:'%H|%s' 2>/dev/null || echo ''"`,
        { timeout: 10000 }
      ).toString();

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
      const output = execSync(
        `docker exec ${containerId} bash -c "cd /workspace && git rev-list --all --parents 2>/dev/null | head -100 || echo ''"`,
        { timeout: 10000 }
      ).toString();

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
      const branchOutput = execSync(
        `docker exec ${containerId} bash -c "cd /workspace && git branch -a --format='%(refname:short)|%(objectname:short)' 2>/dev/null || echo ''"`,
        { timeout: 10000 }
      ).toString();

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
        const headOutput = execSync(
          `docker exec ${containerId} bash -c "cd /workspace && git rev-parse HEAD 2>/dev/null || echo ''"`,
          { timeout: 10000 }
        ).toString();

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
        const tagOutput = execSync(
          `docker exec ${containerId} bash -c "cd /workspace && git tag 2>/dev/null || echo ''"`,
          { timeout: 10000 }
        ).toString();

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
}
