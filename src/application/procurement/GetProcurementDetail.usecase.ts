import type { IProcurementRepository, ProcurementDetail } from '../../domain/repositories/IProcurementRepository';
import { NotFoundError } from '../../domain/errors/DomainError';

export class GetProcurementDetailUseCase {
  constructor(private readonly repo: IProcurementRepository) {}
  async execute(id: string): Promise<ProcurementDetail> {
    const d = await this.repo.detail(id);
    if (!d) throw new NotFoundError("Xarid so'rovi topilmadi");
    return d;
  }
}
