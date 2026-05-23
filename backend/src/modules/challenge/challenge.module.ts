import { Module } from '@nestjs/common';
import { ChallengeService } from './challenge.service';
import { ChallengeController } from './challenge.controller';
import { PrismaService } from '@/prisma/prisma.service';
import { LoggerService } from '@/shared/logger/logger.service';

@Module({
  providers: [ChallengeService, PrismaService, LoggerService],
  controllers: [ChallengeController],
  exports: [ChallengeService],
})
export class ChallengeModule {}
