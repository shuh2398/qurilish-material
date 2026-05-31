import type { ICertificationRepository, CreateCertInput } from '../../domain/repositories/ICertificationRepository';
import type { Certification } from '../../domain/entities/Certification';
import { DomainError } from '../../domain/errors/DomainError';

export class CreateCertificationUseCase {
  constructor(private readonly certs: ICertificationRepository) {}

  async execute(input: CreateCertInput): Promise<Certification> {
    if (input.expiresAt <= input.issuedAt) {
      throw new DomainError("Muddati tugash sanasi berilgan sanadan keyin bo'lishi kerak");
    }
    if (!input.number.trim() || !input.issuedBy.trim() || !input.product.trim()) {
      throw new DomainError("Raqam, berilgan tashkilot va mahsulot bo'sh bo'lmasligi kerak");
    }
    return this.certs.create(input);
  }
}
