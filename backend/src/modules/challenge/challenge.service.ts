import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { LoggerService } from '@/shared/logger/logger.service';
import { CreateChallengeDto, UpdateChallengeDto } from './challenge.dto';
import { NotFoundException } from '@/shared/exceptions/app.exception';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class ChallengeService {
  constructor(
    private prisma: PrismaService,
    private logger: LoggerService
  ) {}

  async create(dto: CreateChallengeDto, userId: string) {
    const reqId = uuidv4();
    this.logger.log('Creating challenge', { reqId, userId });

    const challenge = await this.prisma.challenge.create({
      data: {
        title: dto.title,
        description: dto.description,
        difficulty: dto.difficulty || 'MEDIUM',
        capabilities: JSON.stringify(dto.capabilities || ['GIT']),
        starterConfig: JSON.stringify(dto.starterConfig || {}),
        evaluationRules: JSON.stringify(dto.evaluationRules || {}),
      },
    });

    this.logger.log('Challenge created', { reqId, challengeId: challenge.id });
    return this.formatChallenge(challenge);
  }

  async findAll() {
    const challenges = await this.prisma.challenge.findMany({
      orderBy: { createdAt: 'desc' },
    });

    return challenges.map(c => this.formatChallenge(c));
  }

  async findById(id: string) {
    const challenge = await this.prisma.challenge.findUnique({
      where: { id },
    });

    if (!challenge) {
      throw new NotFoundException('Challenge not found');
    }

    return this.formatChallenge(challenge);
  }

  async update(id: string, dto: UpdateChallengeDto, userId: string) {
    const reqId = uuidv4();
    this.logger.log('Updating challenge', { reqId, userId, challengeId: id });

    const existing = await this.prisma.challenge.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new NotFoundException('Challenge not found');
    }

    const updated = await this.prisma.challenge.update({
      where: { id },
      data: {
        ...(dto.title && { title: dto.title }),
        ...(dto.description && { description: dto.description }),
        ...(dto.difficulty && { difficulty: dto.difficulty }),
        ...(dto.capabilities && { capabilities: JSON.stringify(dto.capabilities) }),
        ...(dto.starterConfig && { starterConfig: JSON.stringify(dto.starterConfig) }),
        ...(dto.evaluationRules && { evaluationRules: JSON.stringify(dto.evaluationRules) }),
      },
    });

    this.logger.log('Challenge updated', { reqId, challengeId: id });
    return this.formatChallenge(updated);
  }

  async delete(id: string, userId: string) {
    const reqId = uuidv4();
    this.logger.log('Deleting challenge', { reqId, userId, challengeId: id });

    const existing = await this.prisma.challenge.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new NotFoundException('Challenge not found');
    }

    await this.prisma.challenge.delete({
      where: { id },
    });

    this.logger.log('Challenge deleted', { reqId, challengeId: id });
    return { message: 'Challenge deleted' };
  }

  private formatChallenge(challenge: any) {
    return {
      ...challenge,
      capabilities: JSON.parse(challenge.capabilities),
      starterConfig: JSON.parse(challenge.starterConfig),
      evaluationRules: JSON.parse(challenge.evaluationRules),
    };
  }
}
