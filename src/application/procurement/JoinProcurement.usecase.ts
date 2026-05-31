import type { IProcurementRepository } from '../../domain/repositories/IProcurementRepository';
import type { ProcurementOrder } from '../../domain/entities/Procurement';
import { DomainError, NotFoundError } from '../../domain/errors/DomainError';

// A'zo o'z miqdorini xaridga qo'shadi (idempotent — qayta yuborsa miqdor yangilanadi)
export class JoinProcurementUseCase {
  constructor(private readonly repo: IProcurementRepository) {}

  async execute(requestId: string, memberId: string, quantity: number): Promise<ProcurementOrder> {
    const r = await this.repo.findById(requestId);
    if (!r) throw new NotFoundError("Xarid so'rovi topilmadi");
    if (r.status !== 'COLLECTING') {
      throw new DomainError(`So'rov ${r.status} holatida — yangi qo'shilish yopilgan`);
    }
    if (quantity <= 0) throw new DomainError("Miqdor 0 dan katta bo'lishi kerak");
    return this.repo.upsertOrder(requestId, memberId, quantity);
  }
}
