import type { ICertificationRepository, UpdateCertInput } from '../../domain/repositories/ICertificationRepository';
import type { Certification } from '../../domain/entities/Certification';
import { NotFoundError } from '../../domain/errors/DomainError';

export class UpdateCertificationUseCase {
  constructor(private readonly certs: ICertificationRepository) {}
  async execute(id: string, input: UpdateCertInput): Promise<Certification> {
    const existing = await this.certs.findById(id);
    if (!existing) throw new NotFoundError('Sertifikat topilmadi');
    return this.certs.update(id, input);
  }
}
