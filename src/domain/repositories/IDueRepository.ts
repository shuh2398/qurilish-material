import type { Due, DueStatus } from '../entities/Due';

export interface DueWithMember extends Due {
  memberName?: string;
  memberInn?: string;
  memberDistrict?: string;
}

export interface DueFilter {
  memberId?: string;
  year?: number;
  status?: DueStatus;
}

export interface IDueRepository {
  findById(id: string): Promise<Due | null>;
  findByMemberAndYear(memberId: string, year: number): Promise<Due | null>;
  list(filter?: DueFilter): Promise<DueWithMember[]>;
  // Mavjud bo'lmasa yaratadi (idempotent)
  upsert(memberId: string, year: number, amount: bigint, dueDate: Date): Promise<Due>;
  // status va paymentId ni yangilash
  markPaid(id: string, paymentId: string, paidAt: Date): Promise<Due>;
  updateStatus(id: string, status: DueStatus): Promise<Due>;
}
