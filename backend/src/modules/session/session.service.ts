import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { LoggerService } from '@/shared/logger/logger.service';
import { CreateSessionDto, UpdateSessionDto } from './session.dto';
import { NotFoundException } from '@/shared/exceptions/app.exception';
import { v4 as uuidv4 } from 'uuid';
import { SessionStatus } from '@/shared/constants';

@Injectable()
export class SessionService {
  constructor(
    private prisma: PrismaService,
    private logger: LoggerService
  ) {}

  async create(dto: CreateSessionDto, userId: string) {
    const reqId = uuidv4();
    this.logger.log('Creating session', { reqId, userId, challengeId: dto.challengeId });

    const challenge = await this.prisma.challenge.findUnique({
      where: { id: dto.challengeId },
    });

    if (!challenge) {
      throw new NotFoundException('Challenge not found');
    }

    const session = await this.prisma.challengeSession.create({
      data: {
        userId,
        challengeId: dto.challengeId,
        status: SessionStatus.PENDING,
      },
      include: { challenge: true },
    });

    this.logger.log('Session created', { reqId, sessionId: session.id, userId });
    return this.formatSession(session);
  }

  async findById(id: string) {
    const session = await this.prisma.challengeSession.findUnique({
      where: { id },
      include: { challenge: true, evaluation: true },
    });

    if (!session) {
      throw new NotFoundException('Session not found');
    }

    return this.formatSession(session);
  }

  async findByUserId(userId: string) {
    const sessions = await this.prisma.challengeSession.findMany({
      where: { userId },
      include: { challenge: true },
      orderBy: { createdAt: 'desc' },
    });

    return sessions.map(s => this.formatSession(s));
  }

  async update(id: string, dto: UpdateSessionDto, userId: string) {
    const reqId = uuidv4();

    const session = await this.prisma.challengeSession.findUnique({
      where: { id },
    });

    if (!session) {
      throw new NotFoundException('Session not found');
    }

    if (session.userId !== userId) {
      throw new NotFoundException('Session not found');
    }

    const updated = await this.prisma.challengeSession.update({
      where: { id },
      data: {
        ...(dto.status && { status: dto.status }),
        ...(dto.containerId && { containerId: dto.containerId }),
        ...(dto.status === SessionStatus.COMPLETED && { endedAt: new Date() }),
      },
      include: { challenge: true },
    });

    this.logger.log('Session updated', { reqId, sessionId: id, userId });
    return this.formatSession(updated);
  }

  async delete(id: string, userId: string) {
    const reqId = uuidv4();

    const session = await this.prisma.challengeSession.findUnique({
      where: { id },
    });

    if (!session) {
      throw new NotFoundException('Session not found');
    }

    if (session.userId !== userId) {
      throw new NotFoundException('Session not found');
    }

    await this.prisma.challengeSession.delete({
      where: { id },
    });

    this.logger.log('Session deleted', { reqId, sessionId: id, userId });
    return { message: 'Session deleted' };
  }

  private formatSession(session: any) {
    return {
      ...session,
      challenge: session.challenge ? {
        ...session.challenge,
        capabilities: JSON.parse(session.challenge.capabilities),
        starterConfig: JSON.parse(session.challenge.starterConfig),
        evaluationRules: JSON.parse(session.challenge.evaluationRules),
      } : undefined,
      evaluation: session.evaluation ? {
        ...session.evaluation,
        feedback: JSON.parse(session.evaluation.feedback),
      } : undefined,
    };
  }
}
