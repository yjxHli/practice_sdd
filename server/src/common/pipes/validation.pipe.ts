import { ValidationPipe as NestValidationPipe, ValidationError, BadRequestException } from '@nestjs/common';

export class ValidationPipe extends NestValidationPipe {
  constructor() {
    super({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      exceptionFactory: (errors: ValidationError[]) => {
        const messages = errors.map(error => {
          const constraints = error.constraints ? Object.values(error.constraints) : [];
          return constraints[0] || 'Validation failed';
        });
        return new BadRequestException({ code: 40000, data: null, message: messages.join('; ') });
      },
    });
  }
}
