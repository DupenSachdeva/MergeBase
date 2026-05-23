import { Injectable } from '@nestjs/common';
import { ISandboxProvider } from './interfaces/sandbox-provider.interface';
import { GitSandboxProvider } from './git/git-sandbox.provider';
import { LoggerService } from '@/shared/logger/logger.service';

@Injectable()
export class SandboxRegistry {
  private providers: Map<string, ISandboxProvider> = new Map();

  constructor(
    gitProvider: GitSandboxProvider,
    private logger: LoggerService
  ) {
    this.providers.set('GIT', gitProvider);
  }

  getProviders(capabilities: string[]): ISandboxProvider[] {
    const providers: ISandboxProvider[] = [];

    for (const capability of capabilities) {
      const provider = this.providers.get(capability);
      if (provider) {
        providers.push(provider);
      }
    }

    this.logger.log(`Resolved ${providers.length} sandbox providers for capabilities`, {
      capabilities,
    });

    return providers;
  }

  getProvider(capability: string): ISandboxProvider | undefined {
    return this.providers.get(capability);
  }
}
