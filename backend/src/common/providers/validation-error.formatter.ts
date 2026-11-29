import { Injectable } from '@nestjs/common';
import { ValidationError } from 'class-validator';
import { FieldErrors } from '../dto/api-response.dto';

@Injectable()
export class ValidationErrorFormatter {
  format(errors: ValidationError[], parent = ''): FieldErrors {
    return errors.reduce<FieldErrors>((result, error) => {
      const field = parent ? `${parent}.${error.property}` : error.property;

      if (error.constraints) {
        result[field] = Object.values(error.constraints);
      }
      if (error.children?.length) {
        Object.assign(result, this.format(error.children, field));
      }
      return result;
    }, {});
  }
}
