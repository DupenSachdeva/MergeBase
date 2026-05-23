import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  UseGuards,
  HttpCode,
} from '@nestjs/common';
import { StartChallengeOrchestrator } from './start-challenge.orchestrator';
import { SubmitChallengeOrchestrator } from './submit-challenge.orchestrator';
import { StartChallengeDto, SubmitChallengeDto } from './challenge-orchestrator.dto';
import { JwtAuthGuard } from '@/shared/guards/jwt-auth.guard';
import { CurrentUser } from '@/shared/decorators/current-user.decorator';

@Controller('orchestrators/challenges')
export class ChallengeOrchestratorController {
  constructor(
    private startOrchestrator: StartChallengeOrchestrator,
    private submitOrchestrator: SubmitChallengeOrchestrator
  ) {}

  @Post('start')
  @UseGuards(JwtAuthGuard)
  @HttpCode(200)
  async start(@Body() dto: StartChallengeDto, @CurrentUser() user: any) {
    return this.startOrchestrator.execute(dto.challengeId, user.id);
  }

  @Post('submit/:sessionId')
  @UseGuards(JwtAuthGuard)
  @HttpCode(200)
  async submit(@Param('sessionId') sessionId: string, @CurrentUser() user: any) {
    return this.submitOrchestrator.execute(sessionId, user.id);
  }
}
