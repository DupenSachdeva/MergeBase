import { Injectable } from '@nestjs/common';
import { IVisualizerProvider } from './interfaces/visualizer.interface';
import { GitVisualizerProvider } from './git/git-visualizer.provider';
import { LoggerService } from '@/shared/logger/logger.service';

@Injectable()
export class VisualizerRegistry {
  private providers: Map<string, IVisualizerProvider> = new Map();

  constructor(
    gitVisualizer: GitVisualizerProvider,
    private logger: LoggerService
  ) {
    this.providers.set('GIT', gitVisualizer);
  }

  getProviders(capabilities: string[]): IVisualizerProvider[] {
    const providers: IVisualizerProvider[] = [];

    for (const capability of capabilities) {
      const provider = this.providers.get(capability);
      if (provider) {
        providers.push(provider);
      }
    }

    return providers;
  }

  getProvider(capability: string): IVisualizerProvider | undefined {
    return this.providers.get(capability);
  }
}
