import type { PrismaClient, Payment as PrismaPayment, PaymentProvider as PrismaPaymentProvider, PaymentStatus as PrismaPaymentStatus } from '@prisma/client';
import type { IPaymentRepository, CreatePaymentInput } from '../../domain/repositories/IPaymentRepository';
import type { Payment, PaymentProvider, PaymentStatus } from '../../domain/entities/Due';

function toDomain(m: PrismaPayment): Payment {
  return {
    id: m.id,
    memberId: m.memberId,
    amount: m.amount,
    provider: m.provider as PaymentProvider,
    externalId: m.externalId,
    status: m.status as PaymentStatus,
    description: m.description,
    createdAt: m.createdAt,
    completedAt: m.completedAt,
  };
}

export class PrismaPaymentRepository implements IPaymentRepository {
  constructor(private readonly db: PrismaClient) {}

  async findById(id: string): Promise<Payment | null> {
    const m = await this.db.payment.findUnique({ where: { id } });
    return m ? toDomain(m) : null;
  }

  async create(input: CreatePaymentInput): Promise<Payment> {
    const m = await this.db.payment.create({
      data: {
        memberId: input.memberId,
        amount: input.amount,
        provider: input.provider as PrismaPaymentProvider,
        externalId: input.externalId,
        description: input.description,
        status: 'PENDING',
      },
    });
    return toDomain(m);
  }

  async markCompleted(id: string): Promise<Payment> {
    const m = await this.db.payment.update({
      where: { id },
      data: { status: 'COMPLETED', completedAt: new Date() },
    });
    return toDomain(m);
  }

  async updateStatus(id: string, status: PaymentStatus): Promise<Payment> {
    const m = await this.db.payment.update({
      where: { id },
      data: { status: status as PrismaPaymentStatus },
    });
    return toDomain(m);
  }

  async listByMember(memberId: string): Promise<Payment[]> {
    const rows = await this.db.payment.findMany({
      where: { memberId },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
    return rows.map(toDomain);
  }
}
