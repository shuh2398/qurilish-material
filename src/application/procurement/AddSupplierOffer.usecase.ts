import type { IProcurementRepository } from '../../domain/repositories/IProcurementRepository';
import type { SupplierOffer } from '../../domain/entities/Procurement';
import { DomainError, NotFoundError } from '../../domain/errors/DomainError';

export interface AddOfferInput {
  supplierName: string;
  supplierPhone?: string | null;
  pricePerUnit: bigint;
  totalQuantity: number;
  deliveryDays: number;
  notes?: string | null;
}

export class AddSupplierOfferUseCase {
  constructor(private readonly repo: IProcurementRepository) {}

  async execute(requestId: string, input: AddOfferInput): Promise<SupplierOffer> {
    const r = await this.repo.findById(requestId);
    if (!r) throw new NotFoundError("Xarid so'rovi topilmadi");
    if (r.status !== 'COLLECTING' && r.status !== 'TENDERING') {
      throw new DomainError(`So'rov ${r.status} holatida — yangi taklif qabul qilinmaydi`);
    }
    if (!input.supplierName.trim()) throw new DomainError("Yetkazuvchi nomi bo'sh");
    if (input.pricePerUnit <= 0n) throw new DomainError("Narx 0 dan katta bo'lishi kerak");
    if (input.totalQuantity <= 0) throw new DomainError("Hajm 0 dan katta bo'lishi kerak");
    if (input.deliveryDays < 0) throw new DomainError("Yetkazib berish kuni manfiy bo'lmasligi kerak");
    return this.repo.addOffer(requestId, input);
  }
}
