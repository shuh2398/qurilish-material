import type { IProcurementRepository } from '../../domain/repositories/IProcurementRepository';
import type { ProcurementRequest, ProcurementStatus } from '../../domain/entities/Procurement';
import { canTransitionProcurement } from '../../domain/entities/Procurement';
import { DomainError, NotFoundError } from '../../domain/errors/DomainError';

export class UpdateProcurementStatusUseCase {
  constructor(private readonly repo: IProcurementRepository) {}

  async execute(id: string, status: ProcurementStatus): Promise<ProcurementRequest> {
    const r = await this.repo.findById(id);
    if (!r) throw new NotFoundError("Xarid so'rovi topilmadi");
    if (!canTransitionProcurement(r.status, status)) {
      throw new DomainError(`${r.status} → ${status} o'tishi mumkin emas`);
    }
    return this.repo.updateStatus(id, status);
  }
}
