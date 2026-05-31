import type {
  PrismaClient,
  ExportOrder as PrismaOrder,
  ExportOrderItem as PrismaItem,
  ExportStatus as PrismaExportStatus,
} from '@prisma/client';
import type { IExportRepository, CreateExportInput } from '../../domain/repositories/IExportRepository';
import type { ExportOrder, ExportDetail, ExportStatus, ExportOrderItem } from '../../domain/entities/Export';

function toOrder(o: PrismaOrder): ExportOrder {
  return {
    id: o.id,
    destination: o.destination,
    product: o.product,
    totalVolume: Number(o.totalVolume),
    unit: o.unit,
    departureDate: o.departureDate,
    status: o.status as ExportStatus,
    notes: o.notes,
    createdAt: o.createdAt,
  };
}
type ItemWithMember = PrismaItem & { member?: { companyName: string } };
function toItem(i: ItemWithMember): ExportOrderItem {
  return {
    id: i.id,
    orderId: i.orderId,
    memberId: i.memberId,
    quantity: Number(i.quantity),
    pricePerUnit: i.pricePerUnit,
    memberName: i.member?.companyName,
  };
}

export class PrismaExportRepository implements IExportRepository {
  constructor(private readonly db: PrismaClient) {}

  async findById(id: string): Promise<ExportOrder | null> {
    const o = await this.db.exportOrder.findUnique({ where: { id } });
    return o ? toOrder(o) : null;
  }

  async list(filter: { status?: ExportStatus } = {}): Promise<ExportOrder[]> {
    const rows = await this.db.exportOrder.findMany({
      where: { status: filter.status as PrismaExportStatus | undefined },
      orderBy: { createdAt: 'desc' },
      take: 200,
    });
    return rows.map(toOrder);
  }

  async detail(id: string): Promise<ExportDetail | null> {
    const o = await this.db.exportOrder.findUnique({
      where: { id },
      include: { items: { include: { member: { select: { companyName: true } } } } },
    });
    if (!o) return null;
    const items = o.items.map(toItem);
    return {
      order: toOrder(o),
      items,
      totalCollected: items.reduce((s, i) => s + i.quantity, 0),
    };
  }

  async create(input: CreateExportInput): Promise<ExportOrder> {
    const o = await this.db.exportOrder.create({
      data: {
        destination: input.destination,
        product: input.product,
        totalVolume: input.totalVolume,
        unit: input.unit,
        departureDate: input.departureDate,
        notes: input.notes,
      },
    });
    return toOrder(o);
  }

  async updateStatus(id: string, status: ExportStatus): Promise<ExportOrder> {
    const o = await this.db.exportOrder.update({
      where: { id },
      data: { status: status as PrismaExportStatus },
    });
    return toOrder(o);
  }

  async upsertItem(orderId: string, memberId: string, quantity: number, pricePerUnit?: bigint | null): Promise<void> {
    await this.db.exportOrderItem.upsert({
      where: { orderId_memberId: { orderId, memberId } },
      update: { quantity, pricePerUnit },
      create: { orderId, memberId, quantity, pricePerUnit },
    });
  }
}
