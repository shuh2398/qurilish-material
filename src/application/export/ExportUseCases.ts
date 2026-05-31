import type { IExportRepository, CreateExportInput } from '../../domain/repositories/IExportRepository';
import type { ExportOrder, ExportDetail, ExportStatus } from '../../domain/entities/Export';
import { DomainError, NotFoundError } from '../../domain/errors/DomainError';

export class CreateExportOrderUseCase {
  constructor(private readonly repo: IExportRepository) {}
  async execute(input: CreateExportInput): Promise<ExportOrder> {
    if (!input.destination.trim()) throw new DomainError("Yo'nalish bo'sh bo'lmasligi kerak");
    if (!input.product.trim()) throw new DomainError("Mahsulot bo'sh bo'lmasligi kerak");
    if (input.totalVolume <= 0) throw new DomainError("Umumiy hajm 0 dan katta bo'lishi kerak");
    return this.repo.create(input);
  }
}

export class ListExportOrdersUseCase {
  constructor(private readonly repo: IExportRepository) {}
  execute(filter?: { status?: ExportStatus }): Promise<ExportOrder[]> {
    return this.repo.list(filter);
  }
}

export class GetExportDetailUseCase {
  constructor(private readonly repo: IExportRepository) {}
  async execute(id: string): Promise<ExportDetail> {
    const d = await this.repo.detail(id);
    if (!d) throw new NotFoundError('Eksport buyurtma topilmadi');
    return d;
  }
}

export class JoinExportOrderUseCase {
  constructor(private readonly repo: IExportRepository) {}
  async execute(orderId: string, memberId: string, quantity: number, pricePerUnit?: bigint | null): Promise<void> {
    const order = await this.repo.findById(orderId);
    if (!order) throw new NotFoundError('Eksport buyurtma topilmadi');
    if (order.status !== 'COLLECTING') {
      throw new DomainError(`Buyurtma ${order.status} holatida — qo'shilish yopilgan`);
    }
    if (quantity <= 0) throw new DomainError("Miqdor 0 dan katta bo'lishi kerak");
    await this.repo.upsertItem(orderId, memberId, quantity, pricePerUnit);
  }
}

export class UpdateExportStatusUseCase {
  constructor(private readonly repo: IExportRepository) {}
  execute(id: string, status: ExportStatus): Promise<ExportOrder> {
    return this.repo.updateStatus(id, status);
  }
}
