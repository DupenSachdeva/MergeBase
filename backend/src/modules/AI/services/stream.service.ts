import { Injectable } from '@nestjs/common';

@Injectable()
export class StreamService {
  normalizeToken(token: unknown) {
    return typeof token === 'string' ? token : '';
  }
}
