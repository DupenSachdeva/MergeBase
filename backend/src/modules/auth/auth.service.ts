import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
import { LoggerService } from '@/shared/logger/logger.service';
import { SignupDto, LoginDto } from './auth.dto';
import { AuthException, ConflictException } from '@/shared/exceptions/app.exception';
import * as bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwt: JwtService,
    private config: ConfigService,
    private logger: LoggerService
  ) {}

  async signup(dto: SignupDto) {
    const reqId = uuidv4();
    this.logger.log('Auth signup attempt', { reqId, email: dto.email });

    const existing = await this.prisma.user.findFirst({
      where: {
        OR: [{ email: dto.email }, { username: dto.username }],
      },
    });

    if (existing) {
      this.logger.warn('Signup failed - user exists', { reqId, email: dto.email });
      throw new ConflictException('Email or username already in use');
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);
    const user = await this.prisma.user.create({
      data: {
        email: dto.email,
        username: dto.username,
        password: hashedPassword,
      },
    });

    this.logger.log('User created successfully', { reqId, userId: user.id });

    const tokens = this.generateTokens(user.id, user.email);
    return {
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
      },
      ...tokens,
    };
  }

  async login(dto: LoginDto) {
    const reqId = uuidv4();
    this.logger.log('Auth login attempt', { reqId, email: dto.email });

    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (!user) {
      this.logger.warn('Login failed - user not found', { reqId, email: dto.email });
      throw new AuthException('Invalid credentials');
    }

    const passwordMatch = await bcrypt.compare(dto.password, user.password);

    if (!passwordMatch) {
      this.logger.warn('Login failed - invalid password', { reqId, userId: user.id });
      throw new AuthException('Invalid credentials');
    }

    this.logger.log('User logged in successfully', { reqId, userId: user.id });

    const tokens = this.generateTokens(user.id, user.email);
    return {
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
      },
      ...tokens,
    };
  }

  async getCurrentUser(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        username: true,
        createdAt: true,
      },
    });

    if (!user) {
      throw new AuthException('User not found');
    }

    return user;
  }

  private generateTokens(userId: string, email: string) {
    const accessToken = this.jwt.sign(
      { sub: userId, email },
      {
        expiresIn: this.config.get('JWT_EXPIRATION'),
        secret: this.config.get('JWT_SECRET'),
      }
    );

    const refreshToken = this.jwt.sign(
      { sub: userId, type: 'refresh' },
      {
        expiresIn: this.config.get('JWT_REFRESH_EXPIRATION'),
        secret: this.config.get('JWT_SECRET'),
      }
    );

    return {
      accessToken,
      refreshToken,
      expiresIn: this.parseExpiryTime(this.config.get('JWT_EXPIRATION') || '24h'),
    };
  }

  private parseExpiryTime(expiry: string): number {
    const match = expiry.match(/(\d+)([a-z])/);
    if (!match) return 3600;

    const [, value, unit] = match;
    const num = parseInt(value, 10);

    switch (unit) {
      case 's':
        return num;
      case 'm':
        return num * 60;
      case 'h':
        return num * 3600;
      case 'd':
        return num * 86400;
      default:
        return 3600;
    }
  }

  async refreshToken(oldRefreshToken: string) {
    const reqId = uuidv4();

    try {
      const decoded = this.jwt.verify(oldRefreshToken, {
        secret: this.config.get('JWT_SECRET'),
      }) as any;

      if (decoded.type !== 'refresh') {
        throw new AuthException('Invalid token type');
      }

      const user = await this.prisma.user.findUnique({
        where: { id: decoded.sub },
      });

      if (!user) {
        throw new AuthException('User not found');
      }

      this.logger.log('Token refreshed', { reqId, userId: user.id });
      return this.generateTokens(user.id, user.email);
    } catch (error) {
      this.logger.error('Token refresh failed', { reqId }, error);
      throw new AuthException('Invalid refresh token');
    }
  }
}
