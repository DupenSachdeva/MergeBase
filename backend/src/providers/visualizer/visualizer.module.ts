import { Module } from '@nestjs/common';
import { GitVisualizerProvider } from './git/git-visualizer.provider';
import { VisualizerRegistry } from './visualizer.registry';
import { LoggerService } from '@/shared/logger/logger.service';

@Module({
  providers: [GitVisualizerProvider, VisualizerRegistry, LoggerService],
  exports: [VisualizerRegistry, GitVisualizerProvider],
})
export class VisualizerModule {}
