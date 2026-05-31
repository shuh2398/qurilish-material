import type { IDueRepository } from '../../domain/repositories/IDueRepository';
import type { IPaymentRepository } from '../../domain/repositories/IPaymentRepository';
import type { Due } from '../../domain/entities/Due';
import { DomainError, NotFoundError } from '../../domain/errors/DomainError';

// Admin qo'lda PAID belgilaydi (naqd / bank o'tkazmasi qabul qilingan)
export class MarkDuePaidUseCase {
  constructor(
    private readonly dues: IDueRepository,
    private readonly payments: IPaymentRepository
  ) {}

  async execute(dueId: string, note?: string): Promise<Due> {
    const due = await this.dues.findById(dueId);
    if (!due) throw new NotFoundError('Badal topilmadi');
    if (due.status === 'PAID') throw new DomainError('Bu badal allaqachon to\'langan');

    // Naqd to'lov yozuvi
    const payment = await this.payments.create({
      memberId: due.memberId,
      amount: due.amount,
      provider: 'CASH',
      description: note ?? `Naqd to'lov — ${due.year} yil badali (admin)`,
    });
    await this.payments.markCompleted(payment.id);
    return this.dues.markPaid(due.id, payment.id, new Date());
  }
}
