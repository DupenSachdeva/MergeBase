import { NotFoundException, ConflictException } from '@nestjs/common';

export class ResourceUtils {
  static notFound(resource: string, id?: string): NotFoundException {
    const message = id ? `${resource} with id '${id}' not found` : `${resource} not found`;
    return new NotFoundException(message);
  }

  static alreadyExists(resource: string, field: string): ConflictException {
    return new ConflictException(`${resource} with this ${field} already exists`);
  }

  static isValidUUID(uuid: string): boolean {
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    return uuidRegex.test(uuid);
  }

  static isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  static sanitizeString(str: string, maxLength: number = 255): string {
    return str.substring(0, maxLength).trim();
  }

  static parseJSON<T>(jsonString: string, fallback: T): T {
    try {
      return JSON.parse(jsonString) as T;
    } catch {
      return fallback;
    }
  }

  static stringifyJSON(obj: any): string {
    try {
      return JSON.stringify(obj);
    } catch {
      return '{}';
    }
  }
}
