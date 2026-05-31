import type { ExportOrder, ExportDetail, ExportStatus } from '../entities/Export';

export interface CreateExportInput {
  destination: string;
  product: string;
  totalVolume: number;
  unit: string;
  departureDate?: Date | null;
  notes?: string | null;
}

export interface IExportRepository {
  findById(id: string): Promise<ExportOrder | null>;
  list(filter?: { status?: ExportStatus }): Promise<ExportOrder[]>;
  detail(id: string): Promise<ExportDetail | null>;
  create(input: CreateExportInput): Promise<ExportOrder>;
  updateStatus(id: string, status: ExportStatus): Promise<ExportOrder>;
  // A'zo qo'shilishi (idempotent: bir order, bir member — bir yozuv)
  upsertItem(orderId: string, memberId: string, quantity: number, pricePerUnit?: bigint | null): Promise<void>;
}
