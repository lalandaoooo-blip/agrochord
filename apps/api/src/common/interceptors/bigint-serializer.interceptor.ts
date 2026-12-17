import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, map } from 'rxjs';

export function serializeBigIntValue(value: unknown): unknown {
  if (typeof value === 'bigint') {
    const asNumber = Number(value);
    return Number.isSafeInteger(asNumber) ? asNumber : value.toString();
  }

  if (value === null || value === undefined || value instanceof Date) {
    return value;
  }

  if (Array.isArray(value)) {
    return value.map((item) => serializeBigIntValue(item));
  }

  if (typeof value === 'object') {
    const serializedRecord: Record<string, unknown> = {};
    for (const [entryKey, entryValue] of Object.entries(value)) {
      serializedRecord[entryKey] = serializeBigIntValue(entryValue);
    }
    return serializedRecord;
  }

  return value;
}

@Injectable()
export class BigIntSerializerInterceptor implements NestInterceptor {
  public intercept(
    _context: ExecutionContext,
    next: CallHandler,
  ): Observable<unknown> {
    return next.handle().pipe(map((payload) => serializeBigIntValue(payload)));
  }
}
