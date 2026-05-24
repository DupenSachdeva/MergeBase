import { BadRequestException, Injectable, PipeTransform, ArgumentMetadata } from '@nestjs/common';
import { plainToClass } from 'class-transformer';
import { validate } from 'class-validator';

@Injectable()
export class ValidationExceptionPipe implements PipeTransform<any> {
  async transform(value: any, metadata: ArgumentMetadata) {
    if (!value) {
      throw new BadRequestException('Validation failed: No value provided');
    }

    const targetType = metadata.type as any;
    if (typeof targetType === 'function') {
      const object = plainToClass(targetType, value);
      const errors = await validate(object);

      if (errors.length > 0) {
        const messages = errors
          .map(error =>
            Object.values(error.constraints || {}).map(constraint => constraint)
          )
          .flat();

        throw new BadRequestException({
          statusCode: 400,
          message: 'Validation failed',
          errors: messages,
        });
      }
    }

    return value;
  }
}
