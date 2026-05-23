import { Controller, Get } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { LoggerService } from '@/shared/logger/logger.service';
import { execSync } from 'child_process';

@Controller('test')
export class TestController {
  constructor(
    private prisma: PrismaService,
    private logger: LoggerService
  ) {}

  @Get('health')
  health() {
    return {
      status: 'OK',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    };
  }

  @Get('db')
  async testDb() {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return {
        status: 'OK',
        database: 'Connected',
      };
    } catch (error) {
      return {
        status: 'ERROR',
        database: (error as any).message,
      };
    }
  }

  @Get('docker')
  testDocker() {
    try {
      const output = execSync('docker version --format="{{.Server.Version}}"', {
        timeout: 5000,
      }).toString();
      return {
        status: 'OK',
        docker: { version: output.trim() },
      };
    } catch (error) {
      return {
        status: 'ERROR',
        docker: (error as any).message,
      };
    }
  }

  @Get('socket')
  testSocket() {
    return {
      status: 'OK',
      socket: {
        namespace: '/terminal',
        events: ['terminal:connect', 'terminal:input', 'terminal:resize', 'terminal:disconnect'],
      },
    };
  }
}
