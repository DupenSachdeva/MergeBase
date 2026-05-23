import { Injectable } from '@nestjs/common';
import { IEvaluationProvider } from './interfaces/evaluation.interface';
import { GitEvaluationProvider } from './git/git-evaluation.provider';
import { LoggerService } from '@/shared/logger/logger.service';

@Injectable()
export class EvaluationRegistry {
  private providers: Map<string, IEvaluationProvider> = new Map();

  constructor(
    gitEvaluator: GitEvaluationProvider,
    private logger: LoggerService
  ) {
    this.providers.set('GIT', gitEvaluator);
  }

  getProviders(capabilities: string[]): IEvaluationProvider[] {
    const providers: IEvaluationProvider[] = [];

    for (const capability of capabilities) {
      const provider = this.providers.get(capability);
      if (provider) {
        providers.push(provider);
      }
    }

    return providers;
  }

  getProvider(capability: string): IEvaluationProvider | undefined {
    return this.providers.get(capability);
  }
}
