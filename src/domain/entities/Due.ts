// A'zolik badali — domain entity
export type DueStatus = 'PENDING' | 'PAID' | 'OVERDUE' | 'WAIVED';

export interface Due {
  id: string;
  memberId: string;
  year: number;
  amount: bigint; // so'm
  status: DueStatus;
  dueDate: Date;
  paidAt?: Date | null;
  paymentId?: string | null;
}

export type PaymentProvider = 'PAYME' | 'CLICK' | 'CASH' | 'TRANSFER';
export type PaymentStatus = 'PENDING' | 'COMPLETED' | 'FAILED' | 'CANCELLED' | 'REFUNDED';

export interface Payment {
  id: string;
  memberId: string;
  amount: bigint;
  provider: PaymentProvider;
  externalId?: string | null;
  status: PaymentStatus;
  description?: string | null;
  createdAt: Date;
  completedAt?: Date | null;
}
