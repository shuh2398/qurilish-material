import type { IProcurementRepository } from '../../domain/repositories/IProcurementRepository';
import type { ProcurementRequest, ProcurementStatus } from '../../domain/entities/Procurement';

export class ListProcurementsUseCase {
  constructor(private readonly repo: IProcurementRepository) {}
  execute(filter?: { status?: ProcurementStatus; activeOnly?: boolean }): Promise<ProcurementRequest[]> {
    if (filter?.activeOnly) return this.repo.listActive();
    return this.repo.list(filter);
  }
}
