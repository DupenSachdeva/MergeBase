import { Injectable } from '@nestjs/common';
import {
  IEvaluationProvider,
  EvaluationResult,
} from '../interfaces/evaluation.interface';
import { LoggerService } from '@/shared/logger/logger.service';
import { execSync } from 'child_process';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class GitEvaluationProvider implements IEvaluationProvider {
  constructor(private logger: LoggerService) {}

  async evaluate(containerId: string, rules: any): Promise<EvaluationResult> {
    const reqId = uuidv4();
    this.logger.log('Evaluating Git challenge', { reqId, containerId });

    const feedback: string[] = [];
    let score = 0;
    let success = true;

    try {
      // Check required branches
      if (rules?.requiredBranches) {
        for (const branch of rules.requiredBranches) {
          const exists = await this.branchExists(containerId, branch);
          if (exists) {
            score += 10;
            feedback.push(`✓ Branch '${branch}' exists`);
          } else {
            success = false;
            feedback.push(`✗ Branch '${branch}' not found`);
          }
        }
      }

      // Check required commits
      if (rules?.requiredCommits) {
        for (const message of rules.requiredCommits) {
          const exists = await this.commitMessageExists(containerId, message);
          if (exists) {
            score += 15;
            feedback.push(`✓ Commit with message '${message}' found`);
          } else {
            success = false;
            feedback.push(`✗ Commit with message '${message}' not found`);
          }
        }
      }

      // Check merge commits
      if (rules?.requiredMerges) {
        for (const { source, target } of rules.requiredMerges) {
          const isMerged = await this.checkMerge(containerId, source, target);
          if (isMerged) {
            score += 20;
            feedback.push(`✓ Branch '${source}' merged into '${target}'`);
          } else {
            success = false;
            feedback.push(`✗ Branch '${source}' not merged into '${target}'`);
          }
        }
      }

      // Check repository state
      const isClean = await this.isRepositoryClean(containerId);
      if (isClean) {
        score += 5;
        feedback.push(`✓ Repository is clean`);
      } else {
        feedback.push(`⚠ Repository has uncommitted changes`);
      }

      // Validate Git history
      const historyValid = await this.validateGitHistory(containerId);
      if (historyValid) {
        score += 10;
        feedback.push(`✓ Git history is valid`);
      } else {
        success = false;
        feedback.push(`✗ Git history is invalid`);
      }

      // Cap score at 100
      score = Math.min(score, 100);

      this.logger.log('Evaluation completed', {
        reqId,
        containerId,
        score,
        success,
      });

      return {
        success,
        score,
        feedback,
        details: { evaluatedAt: new Date().toISOString() },
      };
    } catch (error) {
      this.logger.error('Evaluation failed', { reqId, containerId }, error);
      return {
        success: false,
        score: 0,
        feedback: ['Evaluation error: ' + (error as any).message],
        details: {},
      };
    }
  }

  private async branchExists(containerId: string, branchName: string): Promise<boolean> {
    try {
      execSync(
        `docker exec ${containerId} bash -c "cd /workspace && git show-ref --verify refs/heads/${branchName}"`,
        { timeout: 10000 }
      );
      return true;
    } catch {
      return false;
    }
  }

  private async commitMessageExists(containerId: string, message: string): Promise<boolean> {
    try {
      const output = execSync(
        `docker exec ${containerId} bash -c "cd /workspace && git log --all --oneline 2>/dev/null | grep -i '${message}' || echo ''"`,
        { timeout: 10000 }
      ).toString();

      return output.trim().length > 0;
    } catch {
      return false;
    }
  }

  private async checkMerge(
    containerId: string,
    source: string,
    target: string
  ): Promise<boolean> {
    try {
      const output = execSync(
        `docker exec ${containerId} bash -c "cd /workspace && git log ${target} --all --oneline 2>/dev/null | grep -E '(Merge|merge)' || echo ''"`,
        { timeout: 10000 }
      ).toString();

      return output.trim().length > 0;
    } catch {
      return false;
    }
  }

  private async isRepositoryClean(containerId: string): Promise<boolean> {
    try {
      const output = execSync(
        `docker exec ${containerId} bash -c "cd /workspace && git status --porcelain 2>/dev/null || echo ''"`,
        { timeout: 10000 }
      ).toString();

      return output.trim().length === 0;
    } catch {
      return false;
    }
  }

  private async validateGitHistory(containerId: string): Promise<boolean> {
    try {
      execSync(
        `docker exec ${containerId} bash -c "cd /workspace && git fsck --full 2>/dev/null"`,
        { timeout: 10000 }
      );
      return true;
    } catch {
      return false;
    }
  }

  getCapabilities(): string[] {
    return ['GIT'];
  }
}
