import { Module } from '@nestjs/common';
import { GitEvaluationProvider } from './git/git-evaluation.provider';
import { EvaluationRegistry } from './evaluation.registry';
import { LoggerService } from '@/shared/logger/logger.service';

@Module({
  providers: [GitEvaluationProvider, EvaluationRegistry, LoggerService],
  exports: [EvaluationRegistry, GitEvaluationProvider],
})
export class EvaluationModule {}
