import type { Payment, PaymentProvider, PaymentStatus } from '../entities/Due';

export interface CreatePaymentInput {
  memberId: string;
  amount: bigint;
  provider: PaymentProvider;
  externalId?: string;
  description?: string;
}

export interface IPaymentRepository {
  findById(id: string): Promise<Payment | null>;
  create(input: CreatePaymentInput): Promise<Payment>;
  markCompleted(id: string): Promise<Payment>;
  updateStatus(id: string, status: PaymentStatus): Promise<Payment>;
  listByMember(memberId: string): Promise<Payment[]>;
}
