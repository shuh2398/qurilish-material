export type ExportStatus = 'COLLECTING' | 'CONFIRMED' | 'CUSTOMS' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';

export interface ExportOrder {
  id: string;
  destination: string;
  product: string;
  totalVolume: number;
  unit: string;
  departureDate?: Date | null;
  status: ExportStatus;
  notes?: string | null;
  createdAt: Date;
}

export interface ExportOrderItem {
  id: string;
  orderId: string;
  memberId: string;
  quantity: number;
  pricePerUnit?: bigint | null;
  memberName?: string;
}

export interface ExportDetail {
  order: ExportOrder;
  items: ExportOrderItem[];
  totalCollected: number;
}
