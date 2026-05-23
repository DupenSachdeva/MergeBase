import {
  Controller,
  Post,
  Get,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
  HttpCode,
} from '@nestjs/common';
import { SessionService } from './session.service';
import { CreateSessionDto, UpdateSessionDto } from './session.dto';
import { JwtAuthGuard } from '@/shared/guards/jwt-auth.guard';
import { CurrentUser } from '@/shared/decorators/current-user.decorator';

@Controller('sessions')
export class SessionController {
  constructor(private sessions: SessionService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @HttpCode(201)
  create(@Body() dto: CreateSessionDto, @CurrentUser() user: any) {
    return this.sessions.create(dto, user.id);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  findById(@Param('id') id: string) {
    return this.sessions.findById(id);
  }

  @Get('user/:userId')
  @UseGuards(JwtAuthGuard)
  findByUserId(@Param('userId') userId: string, @CurrentUser() user: any) {
    if (user.id !== userId) {
      throw new Error('Forbidden');
    }
    return this.sessions.findByUserId(userId);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  update(@Param('id') id: string, @Body() dto: UpdateSessionDto, @CurrentUser() user: any) {
    return this.sessions.update(id, dto, user.id);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @HttpCode(200)
  delete(@Param('id') id: string, @CurrentUser() user: any) {
    return this.sessions.delete(id, user.id);
  }
}
