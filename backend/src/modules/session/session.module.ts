import { Module } from '@nestjs/common';
import { SessionService } from './session.service';
import { SessionController } from './session.controller';
import { PrismaService } from '@/prisma/prisma.service';
import { LoggerService } from '@/shared/logger/logger.service';

@Module({
  providers: [SessionService, PrismaService, LoggerService],
  controllers: [SessionController],
  exports: [SessionService],
})
export class SessionModule {}
