import { Module } from '@nestjs/common';
import { GitSandboxProvider } from './git/git-sandbox.provider';
import { SandboxRegistry } from './sandbox.registry';
import { LoggerService } from '@/shared/logger/logger.service';

@Module({
  providers: [GitSandboxProvider, SandboxRegistry, LoggerService],
  exports: [SandboxRegistry, GitSandboxProvider],
})
export class SandboxModule {}
