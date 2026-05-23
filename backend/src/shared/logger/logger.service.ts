import { Injectable, Logger as NestLogger } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';

export interface LogContext {
  reqId?: string;
  userId?: string;
  sessionId?: string;
  containerId?: string;
  [key: string]: any;
}

@Injectable()
export class LoggerService {
  private logger = new NestLogger();

  private formatLog(level: string, message: string, context: LogContext, meta?: any): string {
    const logEntry = {
      timestamp: new Date().toISOString(),
      level,
      message,
      ...context,
      ...(meta && { meta }),
    };
    return JSON.stringify(logEntry);
  }

  log(message: string, context: LogContext = {}, meta?: any) {
    if (!context.reqId) {
      context.reqId = uuidv4();
    }
    this.logger.log(this.formatLog('INFO', message, context, meta));
  }

  warn(message: string, context: LogContext = {}, meta?: any) {
    if (!context.reqId) {
      context.reqId = uuidv4();
    }
    this.logger.warn(this.formatLog('WARN', message, context, meta));
  }

  error(message: string, context: LogContext = {}, error?: any) {
    if (!context.reqId) {
      context.reqId = uuidv4();
    }
    this.logger.error(
      this.formatLog('ERROR', message, context, {
        error: error?.message || error,
        stack: error?.stack,
      })
    );
  }

  debug(message: string, context: LogContext = {}, meta?: any) {
    if (!context.reqId) {
      context.reqId = uuidv4();
    }
    this.logger.debug(this.formatLog('DEBUG', message, context, meta));
  }
}
