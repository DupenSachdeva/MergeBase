import { ExceptionFilter, Catch, ArgumentsHost, HttpException } from '@nestjs/common';
import { Response } from 'express';
import { LoggerService } from '../logger/logger.service';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  constructor(private logger: LoggerService) {}

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest();

    let status = 500;
    let message = 'Internal server error';
    let error: any;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const res = exception.getResponse();
      error = typeof res === 'object' ? (res as any).message : res;
      message = typeof res === 'object' ? (res as any).message : res;
    } else if (exception instanceof Error) {
      message = exception.message;
    }

    const reqId = request.headers['x-request-id'] || request.id;
    const userId = request.user?.id;

    this.logger.error(
      `${request.method} ${request.path} - ${status}`,
      { reqId, userId },
      exception
    );

    response.status(status).json({
      statusCode: status,
      message,
      timestamp: new Date().toISOString(),
      path: request.path,
      ...(process.env.NODE_ENV === 'development' && { error }),
    });
  }
}
