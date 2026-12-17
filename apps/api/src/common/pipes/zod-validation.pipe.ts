import {
  BadRequestException,
  Injectable,
  type PipeTransform,
} from '@nestjs/common';
import type { ZodTypeAny } from 'zod';

@Injectable()
export class ZodValidationPipe<TSchema extends ZodTypeAny>
  implements PipeTransform
{
  public constructor(private readonly schema: TSchema) {}

  public transform(value: unknown): ReturnType<TSchema['parse']> {
    const result = this.schema.safeParse(value);

    if (!result.success) {
      const messages = result.error.issues.map((issue) => {
        const fieldPath = issue.path.join('.');
        return fieldPath.length > 0
          ? `${fieldPath}: ${issue.message}`
          : issue.message;
      });

      throw new BadRequestException({
        error: 'VALIDATION_ERROR',
        message: messages,
      });
    }

    return result.data as ReturnType<TSchema['parse']>;
  }
}
