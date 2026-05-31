import type { PrismaClient, MemberDue as PrismaDue, DueStatus as PrismaDueStatus } from '@prisma/client';
import type { IDueRepository, DueFilter, DueWithMember } from '../../domain/repositories/IDueRepository';
import type { Due, DueStatus } from '../../domain/entities/Due';

type RowWithMember = PrismaDue & {
  member?: { companyName: string; inn: string; district: string };
};

function toDomain(m: PrismaDue): Due {
  return {
    id: m.id,
    memberId: m.memberId,
    year: m.year,
    amount: m.amount,
    status: m.status as DueStatus,
    dueDate: m.dueDate,
    paidAt: m.paidAt,
    paymentId: m.paymentId,
  };
}

function toDomainWithMember(m: RowWithMember): DueWithMember {
  return {
    ...toDomain(m),
    memberName: m.member?.companyName,
    memberInn: m.member?.inn,
    memberDistrict: m.member?.district,
  };
}

export class PrismaDueRepository implements IDueRepository {
  constructor(private readonly db: PrismaClient) {}

  async findById(id: string): Promise<Due | null> {
    const m = await this.db.memberDue.findUnique({ where: { id } });
    return m ? toDomain(m) : null;
  }

  async findByMemberAndYear(memberId: string, year: number): Promise<Due | null> {
    const m = await this.db.memberDue.findUnique({ where: { memberId_year: { memberId, year } } });
    return m ? toDomain(m) : null;
  }

  async list(filter: DueFilter = {}): Promise<DueWithMember[]> {
    const rows = await this.db.memberDue.findMany({
      where: {
        memberId: filter.memberId,
        year: filter.year,
        status: filter.status as PrismaDueStatus | undefined,
      },
      include: { member: { select: { companyName: true, inn: true, district: true } } },
      orderBy: [{ year: 'desc' }, { status: 'asc' }],
      take: 500,
    });
    return rows.map(toDomainWithMember);
  }

  async upsert(memberId: string, year: number, amount: bigint, dueDate: Date): Promise<Due> {
    const m = await this.db.memberDue.upsert({
      where: { memberId_year: { memberId, year } },
      update: {}, // mavjud bo'lsa tegmaymiz
      create: { memberId, year, amount, dueDate, status: 'PENDING' },
    });
    return toDomain(m);
  }

  async markPaid(id: string, paymentId: string, paidAt: Date): Promise<Due> {
    const m = await this.db.memberDue.update({
      where: { id },
      data: { status: 'PAID', paymentId, paidAt },
    });
    return toDomain(m);
  }

  async updateStatus(id: string, status: DueStatus): Promise<Due> {
    const m = await this.db.memberDue.update({
      where: { id },
      data: { status: status as PrismaDueStatus },
    });
    return toDomain(m);
  }
}
