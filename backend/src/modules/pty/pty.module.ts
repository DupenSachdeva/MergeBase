import { Module } from '@nestjs/common';
import { PtyService } from './pty.service';
import { PtyGateway } from './pty.gateway';
import { LoggerService } from '@/shared/logger/logger.service';

@Module({
  providers: [PtyService, PtyGateway, LoggerService],
  exports: [PtyService],
})
export class PtyModule {}
