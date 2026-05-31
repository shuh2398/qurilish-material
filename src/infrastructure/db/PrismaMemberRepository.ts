import type { PrismaClient, Member as PrismaMember, MemberType as PrismaMemberType, MemberStatus as PrismaMemberStatus } from '@prisma/client';
import type {
  IMemberRepository,
  MemberFilter,
  CreateMemberInput,
  UpdateMemberProfileInput,
} from '../../domain/repositories/IMemberRepository';
import type { Member, MemberStatus } from '../../domain/entities/Member';

// Prisma yozuvini domain Member'ga moslash
function toDomain(m: PrismaMember): Member {
  return {
    id: m.id,
    inn: m.inn,
    companyName: m.companyName,
    type: m.type as Member['type'],
    status: m.status as Member['status'],
    district: m.district,
    phone: m.phone,
    directorName: m.directorName,
    products: m.products,
    telegramId: m.telegramId,
    joinedAt: m.joinedAt,
  };
}

export class PrismaMemberRepository implements IMemberRepository {
  constructor(private readonly db: PrismaClient) {}

  async findById(id: string): Promise<Member | null> {
    const m = await this.db.member.findUnique({ where: { id } });
    return m ? toDomain(m) : null;
  }

  async findByInn(inn: string): Promise<Member | null> {
    const m = await this.db.member.findUnique({ where: { inn } });
    return m ? toDomain(m) : null;
  }

  async findByTelegramId(telegramId: string): Promise<Member | null> {
    const m = await this.db.member.findUnique({ where: { telegramId } });
    return m ? toDomain(m) : null;
  }

  async findByPhone(phone: string): Promise<Member | null> {
    const m = await this.db.member.findFirst({ where: { phone } });
    return m ? toDomain(m) : null;
  }

  async list(filter: MemberFilter = {}): Promise<Member[]> {
    const rows = await this.db.member.findMany({
      where: {
        district: filter.district,
        products: filter.product ? { has: filter.product } : undefined,
        OR: filter.q
          ? [
              { companyName: { contains: filter.q, mode: 'insensitive' } },
              { inn: { contains: filter.q } },
            ]
          : undefined,
      },
      orderBy: { companyName: 'asc' },
      take: 500,
    });
    return rows.map(toDomain);
  }

  async linkTelegram(memberId: string, telegramId: string): Promise<void> {
    await this.db.member.update({ where: { id: memberId }, data: { telegramId } });
  }

  async create(input: CreateMemberInput): Promise<Member> {
    const m = await this.db.member.create({
      data: {
        inn: input.inn,
        companyName: input.companyName,
        type: input.type as PrismaMemberType,
        district: input.district,
        phone: input.phone,
        directorName: input.directorName ?? null,
        products: input.products,
        status: 'ACTIVE',
        joinedAt: new Date(),
      },
    });
    return toDomain(m);
  }

  async updateProfile(memberId: string, input: UpdateMemberProfileInput): Promise<Member> {
    const m = await this.db.member.update({
      where: { id: memberId },
      data: {
        phone: input.phone,
        directorName: input.directorName,
        products: input.products,
        companyName: input.companyName,
      },
    });
    return toDomain(m);
  }

  async updateStatus(memberId: string, status: MemberStatus): Promise<Member> {
    const m = await this.db.member.update({
      where: { id: memberId },
      data: { status: status as PrismaMemberStatus },
    });
    return toDomain(m);
  }

  async count(): Promise<number> {
    return this.db.member.count();
  }
}
