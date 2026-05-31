import type { ICertificationRepository, CertFilter } from '../../domain/repositories/ICertificationRepository';
import type { Certification } from '../../domain/entities/Certification';

export class ListCertificationsUseCase {
  constructor(private readonly certs: ICertificationRepository) {}
  execute(filter?: CertFilter): Promise<Certification[]> {
    return this.certs.list(filter);
  }
}
