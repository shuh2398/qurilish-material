import type { IDueRepository } from '../../domain/repositories/IDueRepository';
import type { IPaymentRepository } from '../../domain/repositories/IPaymentRepository';
import type { IPaymentGateway } from '../ports/IPaymentGateway';
import { DomainError, NotFoundError } from '../../domain/errors/DomainError';

export interface InitiatePaymentInput {
  dueId: string;
  memberId: string;
  returnUrl?: string;
}
export interface InitiatePaymentOutput {
  paymentId: string;
  redirectUrl: string;
  provider: string;
}

// A'zo onlayn to'lovni boshlaydi — shlyuz URL qaytadi
export class InitiatePaymentUseCase {
  constructor(
    private readonly dues: IDueRepository,
    private readonly payments: IPaymentRepository,
    private readonly gateway: IPaymentGateway
  ) {}

  async execute(input: InitiatePaymentInput): Promise<InitiatePaymentOutput> {
    const due = await this.dues.findById(input.dueId);
    if (!due) throw new NotFoundError('Badal topilmadi');
    if (due.memberId !== input.memberId) {
      throw new DomainError('Bu badal sizga tegishli emas');
    }
    if (due.status === 'PAID') throw new DomainError('Bu badal allaqachon to\'langan');

    const payment = await this.payments.create({
      memberId: input.memberId,
      amount: due.amount,
      provider: this.gateway.providerName,
      description: `${due.year} yil a'zolik badali`,
    });

    const out = await this.gateway.initiate({
      amount: due.amount,
      description: `QQMIQ — ${due.year} yil a'zolik badali`,
      internalPaymentId: payment.id,
      returnUrl: input.returnUrl,
    });

    return { paymentId: payment.id, redirectUrl: out.redirectUrl, provider: this.gateway.providerName };
  }
}
