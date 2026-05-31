import type { PrismaClient, Product as PrismaProduct } from '@prisma/client';
import type {
  IProductRepository,
  ProductFilter,
  CreateProductInput,
  UpdateProductInput,
} from '../../domain/repositories/IProductRepository';
import type { Product } from '../../domain/entities/Product';

type Row = PrismaProduct & { member?: { companyName: string; district: string } };

function toDomain(p: Row): Product {
  return {
    id: p.id,
    memberId: p.memberId,
    name: p.name,
    category: p.category,
    skuCode: p.skuCode,
    unit: p.unit,
    capacity: p.capacity ? Number(p.capacity) : null,
    priceFrom: p.priceFrom,
    certified: p.certified,
    photoUrl: p.photoUrl,
    inStock: p.inStock,
    createdAt: p.createdAt,
    memberName: p.member?.companyName,
    memberDistrict: p.member?.district,
  };
}

export class PrismaProductRepository implements IProductRepository {
  constructor(private readonly db: PrismaClient) {}

  async findById(id: string): Promise<Product | null> {
    const p = await this.db.product.findUnique({
      where: { id },
      include: { member: { select: { companyName: true, district: true } } },
    });
    return p ? toDomain(p) : null;
  }

  async list(filter: ProductFilter = {}): Promise<Product[]> {
    const rows = await this.db.product.findMany({
      where: {
        memberId: filter.memberId,
        category: filter.category,
        inStock: filter.inStockOnly ? true : undefined,
        OR: filter.q
          ? [
              { name: { contains: filter.q, mode: 'insensitive' } },
              { category: { contains: filter.q, mode: 'insensitive' } },
            ]
          : undefined,
      },
      include: { member: { select: { companyName: true, district: true } } },
      orderBy: { createdAt: 'desc' },
      take: 500,
    });
    return rows.map(toDomain);
  }

  async create(input: CreateProductInput): Promise<Product> {
    const p = await this.db.product.create({
      data: {
        memberId: input.memberId,
        name: input.name,
        category: input.category,
        skuCode: input.skuCode,
        unit: input.unit,
        capacity: input.capacity ?? undefined,
        priceFrom: input.priceFrom,
        certified: input.certified ?? false,
        photoUrl: input.photoUrl,
      },
      include: { member: { select: { companyName: true, district: true } } },
    });
    return toDomain(p);
  }

  async update(id: string, input: UpdateProductInput): Promise<Product> {
    const p = await this.db.product.update({
      where: { id },
      data: {
        name: input.name,
        category: input.category,
        skuCode: input.skuCode,
        unit: input.unit,
        capacity: input.capacity ?? undefined,
        priceFrom: input.priceFrom,
        certified: input.certified,
        photoUrl: input.photoUrl,
        inStock: input.inStock,
      },
      include: { member: { select: { companyName: true, district: true } } },
    });
    return toDomain(p);
  }

  async delete(id: string): Promise<void> {
    await this.db.product.delete({ where: { id } });
  }
}
