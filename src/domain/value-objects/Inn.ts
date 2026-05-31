import { DomainError } from '../errors/DomainError';

// O'zbekiston INN — 9 raqamli
export class Inn {
  private constructor(public readonly value: string) {}

  static create(raw: string): Inn {
    const digits = (raw ?? '').replace(/\D/g, '');
    if (digits.length !== 9) {
      throw new DomainError(`INN 9 raqamdan iborat bo'lishi kerak: "${raw}"`);
    }
    return new Inn(digits);
  }
}
