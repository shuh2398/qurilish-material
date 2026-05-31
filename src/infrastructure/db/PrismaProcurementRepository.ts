import type {
  PrismaClient,
  ProcurementRequest as PrismaReq,
  ProcurementOrder as PrismaOrder,
  SupplierOffer as PrismaOffer,
  ProcurementStatus as PrismaProcStatus,
} from '@prisma/client';
import type {
  IProcurementRepository,
  ProcurementDetail,
  CreateProcurementInput,
} from '../../domain/repositories/IProcurementRepository';
import type { ProcurementRequest, ProcurementOrder, SupplierOffer, ProcurementStatus } from '../../domain/entities/Procurement';

function toReq(r: PrismaReq): ProcurementRequest {
  return {
    id: r.id,
    title: r.title,
    material: r.material,
    unit: r.unit,
    minQuantity: Number(r.minQuantity),
    deadline: r.deadline,
    status: r.status as ProcurementStatus,
    createdById: r.createdById,
    notes: r.notes,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
  };
}
type OrderWithMember = PrismaOrder & { member?: { companyName: string } };
function toOrder(o: OrderWithMember): ProcurementOrder {
  return {
    id: o.id,
    requestId: o.requestId,
    memberId: o.memberId,
    quantity: Number(o.quantity),
    confirmedAt: o.confirmedAt,
    memberName: o.member?.companyName,
  };
}
function toOffer(o: PrismaOffer): SupplierOffer {
  return {
    id: o.id,
    requestId: o.requestId,
    supplierName: o.supplierName,
    supplierPhone: o.supplierPhone,
    pricePerUnit: o.pricePerUnit,
    totalQuantity: Number(o.totalQuantity),
    deliveryDays: o.deliveryDays,
    notes: o.notes,
    isSelected: o.isSelected,
    createdAt: o.createdAt,
  };
}

export class PrismaProcurementRepository implements IProcurementRepository {
  constructor(private readonly db: PrismaClient) {}

  async findById(id: string): Promise<ProcurementRequest | null> {
    const r = await this.db.procurementRequest.findUnique({ where: { id } });
    return r ? toReq(r) : null;
  }

  async listActive(): Promise<ProcurementRequest[]> {
    const rows = await this.db.procurementRequest.findMany({
      where: { status: { in: ['COLLECTING', 'TENDERING', 'AWARDED'] } },
      orderBy: { createdAt: 'desc' },
    });
    return rows.map(toReq);
  }

  async list(filter: { status?: ProcurementStatus } = {}): Promise<ProcurementRequest[]> {
    const rows = await this.db.procurementRequest.findMany({
      where: { status: filter.status as PrismaProcStatus | undefined },
      orderBy: { createdAt: 'desc' },
      take: 200,
    });
    return rows.map(toReq);
  }

  async detail(id: string): Promise<ProcurementDetail | null> {
    const r = await this.db.procurementRequest.findUnique({
      where: { id },
      include: {
        orders: { include: { member: { select: { companyName: true } } } },
        offers: true,
      },
    });
    if (!r) return null;
    const orders = r.orders.map(toOrder);
    const totalRequested = orders.reduce((s, o) => s + o.quantity, 0);
    return {
      request: toReq(r),
      orders,
      offers: r.offers.map(toOffer),
      totalRequested,
    };
  }

  async create(input: CreateProcurementInput): Promise<ProcurementRequest> {
    const r = await this.db.procurementRequest.create({
      data: {
        title: input.title,
        material: input.material,
        unit: input.unit,
        minQuantity: input.minQuantity,
        deadline: input.deadline,
        createdById: input.createdById,
        notes: input.notes,
      },
    });
    return toReq(r);
  }

  async updateStatus(id: string, status: ProcurementStatus): Promise<ProcurementRequest> {
    const r = await this.db.procurementRequest.update({
      where: { id },
      data: { status: status as PrismaProcStatus },
    });
    return toReq(r);
  }

  async upsertOrder(requestId: string, memberId: string, quantity: number): Promise<ProcurementOrder> {
    const o = await this.db.procurementOrder.upsert({
      where: { requestId_memberId: { requestId, memberId } },
      update: { quantity, confirmedAt: null },
      create: { requestId, memberId, quantity },
      include: { member: { select: { companyName: true } } },
    });
    return toOrder(o);
  }

  async confirmOrder(orderId: string): Promise<ProcurementOrder> {
    const o = await this.db.procurementOrder.update({
      where: { id: orderId },
      data: { confirmedAt: new Date() },
      include: { member: { select: { companyName: true } } },
    });
    return toOrder(o);
  }

  async addOffer(
    requestId: string,
    input: { supplierName: string; supplierPhone?: string | null; pricePerUnit: bigint; totalQuantity: number; deliveryDays: number; notes?: string | null }
  ): Promise<SupplierOffer> {
    const o = await this.db.supplierOffer.create({
      data: {
        requestId,
        supplierName: input.supplierName,
        supplierPhone: input.supplierPhone,
        pricePerUnit: input.pricePerUnit,
        totalQuantity: input.totalQuantity,
        deliveryDays: input.deliveryDays,
        notes: input.notes,
      },
    });
    return toOffer(o);
  }

  async selectOffer(offerId: string): Promise<SupplierOffer> {
    // Tranzaksiyada: shu request'ning boshqa offer'larini noselect, tanlanganni select
    const offer = await this.db.supplierOffer.findUnique({ where: { id: offerId } });
    if (!offer) throw new Error('Offer topilmadi');
    await this.db.$transaction([
      this.db.supplierOffer.updateMany({
        where: { requestId: offer.requestId },
        data: { isSelected: false },
      }),
      this.db.supplierOffer.update({ where: { id: offerId }, data: { isSelected: true } }),
      this.db.procurementRequest.update({
        where: { id: offer.requestId },
        data: { status: 'AWARDED' },
      }),
    ]);
    const updated = await this.db.supplierOffer.findUnique({ where: { id: offerId } });
    return toOffer(updated!);
  }
}
