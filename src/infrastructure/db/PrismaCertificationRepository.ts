import type {
  PrismaClient,
  Certification as PrismaCert,
  CertType as PrismaCertType,
  CertStatus as PrismaCertStatus,
} from '@prisma/client';
import type {
  ICertificationRepository,
  CertFilter,
  CreateCertInput,
  UpdateCertInput,
} from '../../domain/repositories/ICertificationRepository';
import type { Certification } from '../../domain/entities/Certification';

type RowWithMember = PrismaCert & { member?: { companyName: string } };

function toDomain(m: RowWithMember): Certification {
  return {
    id: m.id,
    memberId: m.memberId,
    type: m.type as Certification['type'],
    number: m.number,
    issuedBy: m.issuedBy,
    issuedAt: m.issuedAt,
    expiresAt: m.expiresAt,
    product: m.product,
    documentUrl: m.documentUrl,
    status: m.status as Certification['status'],
    alertSent: m.alertSent,
    memberName: m.member?.companyName,
  };
}

export class PrismaCertificationRepository implements ICertificationRepository {
  constructor(private readonly db: PrismaClient) {}

  async findById(id: string): Promise<Certification | null> {
    const m = await this.db.certification.findUnique({
      where: { id },
      include: { member: { select: { companyName: true } } },
    });
    return m ? toDomain(m) : null;
  }

  async list(filter: CertFilter = {}): Promise<Certification[]> {
    const rows = await this.db.certification.findMany({
      where: {
        memberId: filter.memberId,
        status: filter.status as PrismaCertStatus | undefined,
      },
      include: { member: { select: { companyName: true } } },
      orderBy: [{ expiresAt: 'asc' }],
      take: 500,
    });
    return rows.map(toDomain);
  }

  async create(input: CreateCertInput): Promise<Certification> {
    const m = await this.db.certification.create({
      data: {
        memberId: input.memberId,
        type: input.type as PrismaCertType,
        number: input.number,
        issuedBy: input.issuedBy,
        issuedAt: input.issuedAt,
        expiresAt: input.expiresAt,
        product: input.product,
        documentUrl: input.documentUrl,
        status: 'ACTIVE',
      },
      include: { member: { select: { companyName: true } } },
    });
    return toDomain(m);
  }

  async update(id: string, input: UpdateCertInput): Promise<Certification> {
    const m = await this.db.certification.update({
      where: { id },
      data: {
        status: input.status as PrismaCertStatus | undefined,
        documentUrl: input.documentUrl,
        alertSent: input.alertSent,
      },
      include: { member: { select: { companyName: true } } },
    });
    return toDomain(m);
  }

  async findExpiringSoon(daysAhead: number): Promise<Certification[]> {
    const cutoff = new Date(Date.now() + daysAhead * 24 * 60 * 60 * 1000);
    const rows = await this.db.certification.findMany({
      where: {
        status: 'ACTIVE',
        alertSent: false,
        expiresAt: { lte: cutoff, gte: new Date() },
      },
      include: { member: { select: { companyName: true } } },
    });
    return rows.map(toDomain);
  }
}
