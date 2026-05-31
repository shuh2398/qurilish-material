import type { IDueRepository } from '../../domain/repositories/IDueRepository';
import type { IPaymentRepository } from '../../domain/repositories/IPaymentRepository';
import type { Payment } from '../../domain/entities/Due';
import { DomainError, NotFoundError } from '../../domain/errors/DomainError';

// Shlyuz webhook'i (yoki dev confirm) chaqirsa — to'lovni yakunlaydi va badalni PAID qiladi.
// Idempotent: takror chaqirish xato bermaydi.
export class CompletePaymentUseCase {
  constructor(
    private readonly payments: IPaymentRepository,
    private readonly dues: IDueRepository
  ) {}

  async execute(paymentId: string): Promise<Payment> {
    const payment = await this.payments.findById(paymentId);
    if (!payment) throw new NotFoundError('To\'lov topilmadi');
    if (payment.status === 'COMPLETED') return payment;
    if (payment.status === 'CANCELLED' || payment.status === 'REFUNDED') {
      throw new DomainError(`To'lov ${payment.status} holatida — yakunlab bo'lmaydi`);
    }

    const completed = await this.payments.markCompleted(paymentId);

    // Shu to'lovga mos PENDING badalni topib PAID qilamiz
    // (oddiy strategiya: shu a'zoning eng eski PENDING badali summasi mos kelsa)
    const memberDues = await this.dues.list({ memberId: payment.memberId, status: 'PENDING' });
    const match = memberDues.find((d) => d.amount === completed.amount);
    if (match) {
      await this.dues.markPaid(match.id, paymentId, new Date());
    }
    return completed;
  }
}
