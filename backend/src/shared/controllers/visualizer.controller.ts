import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { VisualizerRegistry } from '@/providers/visualizer/visualizer.registry';
import { SessionService } from '@/modules/session/session.service';
import { JwtAuthGuard } from '@/shared/guards/jwt-auth.guard';
import { CurrentUser } from '@/shared/decorators/current-user.decorator';
import { NotFoundException } from '@/shared/exceptions/app.exception';

@Controller('visualizer')
export class VisualizerController {
  constructor(
    private visualizerRegistry: VisualizerRegistry,
    private sessionService: SessionService
  ) {}

  @Get('git/:sessionId')
  @UseGuards(JwtAuthGuard)
  async getGitVisualization(@Param('sessionId') sessionId: string, @CurrentUser() user: any) {
    const session = await this.sessionService.findById(sessionId);

    if (!session) {
      throw new NotFoundException('Session not found');
    }

    if (session.userId !== user.id) {
      throw new NotFoundException('Session not found');
    }

    if (!session.containerId) {
      throw new NotFoundException('Container not found');
    }

    const visualizer = this.visualizerRegistry.getProvider('GIT');

    if (!visualizer) {
      throw new NotFoundException('Visualizer not found');
    }

    const visualization = await visualizer.generateVisualization(session.containerId);
    return visualization;
  }
}
