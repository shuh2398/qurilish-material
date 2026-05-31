import type {
  PrismaClient,
  Service as PrismaService,
  ServiceRequest as PrismaSR,
  ServiceCategory as PrismaServiceCategory,
  BillingType as PrismaBillingType,
  ServiceRequestStatus as PrismaSRStatus,
} from '@prisma/client';
import type {
  IServiceRepository,
  IServiceRequestRepository,
  CreateServiceInput,
  UpdateServiceInput,
} from '../../domain/repositories/IServiceRepository';
import type { Service, ServiceRequest, ServiceCategory, BillingType, ServiceRequestStatus } from '../../domain/entities/Service';

function toService(s: PrismaService): Service {
  return {
    id: s.id,
    name: s.name,
    category: s.category as ServiceCategory,
    description: s.description,
    billingType: s.billingType as BillingType,
    priceFrom: s.priceFrom,
    provider: s.provider,
    isActive: s.isActive,
    createdAt: s.createdAt,
  };
}

type SRRow = PrismaSR & {
  service?: { name: string; category: PrismaServiceCategory };
  member?: { companyName: string };
};

function toRequest(r: SRRow): ServiceRequest {
  return {
    id: r.id,
    serviceId: r.serviceId,
    memberId: r.memberId,
    status: r.status as ServiceRequestStatus,
    notes: r.notes,
    reply: r.reply,
    assignedTo: r.assignedTo,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
    serviceName: r.service?.name,
    serviceCategory: r.service?.category as ServiceCategory | undefined,
    memberName: r.member?.companyName,
  };
}

export class PrismaServiceRepository implements IServiceRepository {
  constructor(private readonly db: PrismaClient) {}

  async findById(id: string): Promise<Service | null> {
    const s = await this.db.service.findUnique({ where: { id } });
    return s ? toService(s) : null;
  }

  async list(filter: { activeOnly?: boolean; category?: ServiceCategory } = {}): Promise<Service[]> {
    const rows = await this.db.service.findMany({
      where: {
        isActive: filter.activeOnly ? true : undefined,
        category: filter.category as PrismaServiceCategory | undefined,
      },
      orderBy: [{ isActive: 'desc' }, { category: 'asc' }, { name: 'asc' }],
      take: 200,
    });
    return rows.map(toService);
  }

  async create(input: CreateServiceInput): Promise<Service> {
    const s = await this.db.service.create({
      data: {
        name: input.name,
        category: input.category as PrismaServiceCategory,
        description: input.description,
        billingType: input.billingType as PrismaBillingType,
        priceFrom: input.priceFrom,
        provider: input.provider,
      },
    });
    return toService(s);
  }

  async update(id: string, input: UpdateServiceInput): Promise<Service> {
    const s = await this.db.service.update({
      where: { id },
      data: {
        name: input.name,
        category: input.category as PrismaServiceCategory | undefined,
        description: input.description,
        billingType: input.billingType as PrismaBillingType | undefined,
        priceFrom: input.priceFrom,
        provider: input.provider,
        isActive: input.isActive,
      },
    });
    return toService(s);
  }
}

export class PrismaServiceRequestRepository implements IServiceRequestRepository {
  constructor(private readonly db: PrismaClient) {}

  async findById(id: string): Promise<ServiceRequest | null> {
    const r = await this.db.serviceRequest.findUnique({
      where: { id },
      include: {
        service: { select: { name: true, category: true } },
        member: { select: { companyName: true } },
      },
    });
    return r ? toRequest(r) : null;
  }

  async list(filter: { memberId?: string; status?: ServiceRequestStatus; serviceId?: string } = {}): Promise<ServiceRequest[]> {
    const rows = await this.db.serviceRequest.findMany({
      where: {
        memberId: filter.memberId,
        status: filter.status as PrismaSRStatus | undefined,
        serviceId: filter.serviceId,
      },
      include: {
        service: { select: { name: true, category: true } },
        member: { select: { companyName: true } },
      },
      orderBy: [{ status: 'asc' }, { createdAt: 'desc' }],
      take: 500,
    });
    return rows.map(toRequest);
  }

  async create(memberId: string, serviceId: string, notes?: string | null): Promise<ServiceRequest> {
    const r = await this.db.serviceRequest.create({
      data: { memberId, serviceId, notes },
      include: {
        service: { select: { name: true, category: true } },
        member: { select: { companyName: true } },
      },
    });
    return toRequest(r);
  }

  async updateStatus(id: string, status: ServiceRequestStatus, reply?: string | null, assignedTo?: string | null): Promise<ServiceRequest> {
    const r = await this.db.serviceRequest.update({
      where: { id },
      data: { status: status as PrismaSRStatus, reply, assignedTo },
      include: {
        service: { select: { name: true, category: true } },
        member: { select: { companyName: true } },
      },
    });
    return toRequest(r);
  }
}
