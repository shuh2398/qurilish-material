import type { IProcurementRepository } from '../../domain/repositories/IProcurementRepository';
import type { SupplierOffer } from '../../domain/entities/Procurement';

// Admin yetkazuvchini tanlaydi — request status AWARDED bo'ladi
export class SelectSupplierOfferUseCase {
  constructor(private readonly repo: IProcurementRepository) {}
  execute(offerId: string): Promise<SupplierOffer> {
    return this.repo.selectOffer(offerId);
  }
}
