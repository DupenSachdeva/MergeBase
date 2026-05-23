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
import { ChallengeService } from './challenge.service';
import { CreateChallengeDto, UpdateChallengeDto } from './challenge.dto';
import { JwtAuthGuard } from '@/shared/guards/jwt-auth.guard';
import { CurrentUser } from '@/shared/decorators/current-user.decorator';

@Controller('challenges')
export class ChallengeController {
  constructor(private challenges: ChallengeService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @HttpCode(201)
  create(@Body() dto: CreateChallengeDto, @CurrentUser() user: any) {
    return this.challenges.create(dto, user.id);
  }

  @Get()
  findAll() {
    return this.challenges.findAll();
  }

  @Get(':id')
  findById(@Param('id') id: string) {
    return this.challenges.findById(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  update(@Param('id') id: string, @Body() dto: UpdateChallengeDto, @CurrentUser() user: any) {
    return this.challenges.update(id, dto, user.id);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @HttpCode(200)
  delete(@Param('id') id: string, @CurrentUser() user: any) {
    return this.challenges.delete(id, user.id);
  }
}
