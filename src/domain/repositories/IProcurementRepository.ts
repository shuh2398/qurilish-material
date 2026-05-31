import type { ProcurementRequest, ProcurementOrder, SupplierOffer, ProcurementStatus } from '../entities/Procurement';

export interface ProcurementDetail {
  request: ProcurementRequest;
  orders: ProcurementOrder[];
  offers: SupplierOffer[];
  totalRequested: number;
}

export interface CreateProcurementInput {
  title: string;
  material: string;
  unit: string;
  minQuantity: number;
  deadline: Date;
  createdById: string;
  notes?: string | null;
}

export interface IProcurementRepository {
  findById(id: string): Promise<ProcurementRequest | null>;
  listActive(): Promise<ProcurementRequest[]>;
  list(filter?: { status?: ProcurementStatus }): Promise<ProcurementRequest[]>;
  detail(id: string): Promise<ProcurementDetail | null>;
  create(input: CreateProcurementInput): Promise<ProcurementRequest>;
  updateStatus(id: string, status: ProcurementStatus): Promise<ProcurementRequest>;

  // Member buyurtmasini qo'shish/yangilash (idempotent: shu member uchun bitta)
  upsertOrder(requestId: string, memberId: string, quantity: number): Promise<ProcurementOrder>;
  // Member buyurtmasini tasdiqlash
  confirmOrder(orderId: string): Promise<ProcurementOrder>;

  // Yetkazuvchi taklifi
  addOffer(requestId: string, input: {
    supplierName: string;
    supplierPhone?: string | null;
    pricePerUnit: bigint;
    totalQuantity: number;
    deliveryDays: number;
    notes?: string | null;
  }): Promise<SupplierOffer>;
  selectOffer(offerId: string): Promise<SupplierOffer>;
}
