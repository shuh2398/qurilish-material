// Ulgurji xarid — domain entities
export type ProcurementStatus = 'COLLECTING' | 'TENDERING' | 'AWARDED' | 'COMPLETED' | 'CANCELLED';

export interface ProcurementRequest {
  id: string;
  title: string;
  material: string;
  unit: string;
  minQuantity: number; // Prisma'da Decimal — domain'da number (kg/t/m3)
  deadline: Date;
  status: ProcurementStatus;
  createdById: string;
  notes?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProcurementOrder {
  id: string;
  requestId: string;
  memberId: string;
  quantity: number;
  confirmedAt?: Date | null;
  // ko'rish uchun
  memberName?: string;
}

export interface SupplierOffer {
  id: string;
  requestId: string;
  supplierName: string;
  supplierPhone?: string | null;
  pricePerUnit: bigint; // so'm
  totalQuantity: number;
  deliveryDays: number;
  notes?: string | null;
  isSelected: boolean;
  createdAt: Date;
}

// Status oqimi
const ALLOWED_NEXT: Record<ProcurementStatus, ProcurementStatus[]> = {
  COLLECTING: ['TENDERING', 'CANCELLED'],
  TENDERING: ['AWARDED', 'CANCELLED'],
  AWARDED: ['COMPLETED', 'CANCELLED'],
  COMPLETED: [],
  CANCELLED: [],
};

export function canTransitionProcurement(from: ProcurementStatus, to: ProcurementStatus): boolean {
  return ALLOWED_NEXT[from].includes(to);
}
