import type { IProcurementRepository, CreateProcurementInput } from '../../domain/repositories/IProcurementRepository';
import type { ProcurementRequest } from '../../domain/entities/Procurement';
import { DomainError } from '../../domain/errors/DomainError';

export class CreateProcurementUseCase {
  constructor(private readonly repo: IProcurementRepository) {}

  async execute(input: CreateProcurementInput): Promise<ProcurementRequest> {
    if (!input.title.trim() || !input.material.trim() || !input.unit.trim()) {
      throw new DomainError("Sarlavha, material va o'lchov bo'sh bo'lmasligi kerak");
    }
    if (input.minQuantity <= 0) throw new DomainError("Minimal miqdor 0 dan katta bo'lishi kerak");
    if (input.deadline.getTime() < Date.now()) {
      throw new DomainError("Muddat o'tib ketgan bo'lmasligi kerak");
    }
    return this.repo.create(input);
  }
}
