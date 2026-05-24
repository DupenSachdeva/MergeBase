import { Module } from '@nestjs/common';
import { PtyService } from './pty.service';
import { PtyGateway } from './pty.gateway';
import { SessionModule } from '@/modules/session/session.module';
import { LoggerService } from '@/shared/logger/logger.service';

@Module({
  imports: [SessionModule],
  providers: [PtyService, PtyGateway, LoggerService],
  exports: [PtyService],
})
export class PtyModule {}
