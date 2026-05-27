import { ExceptionFilter, Catch, ArgumentsHost, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { Response } from 'express';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message: string = 'Internal server error';
    let code = 50000;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const responseBody = exception.getResponse();
      if (typeof responseBody === 'object' && responseBody !== null) {
        message = (responseBody as any).message || JSON.stringify(responseBody);
        if (Array.isArray(message)) {
          message = message.join('; ');
        }
      } else {
        message = String(responseBody);
      }

      if (status === HttpStatus.BAD_REQUEST) code = 40000;
      else if (status === HttpStatus.UNAUTHORIZED) code = 40101;
      else if (status === HttpStatus.FORBIDDEN) code = 40300;
      else if (status === HttpStatus.NOT_FOUND) code = 40400;
    }

    this.logger.error(`[${code}] ${status} - ${message}`, exception instanceof Error ? exception.stack : '');

    response.status(status).json({ code, data: null, message });
  }
}
