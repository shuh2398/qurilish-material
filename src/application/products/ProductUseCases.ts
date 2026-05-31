import type { IProductRepository, CreateProductInput, UpdateProductInput, ProductFilter } from '../../domain/repositories/IProductRepository';
import type { Product } from '../../domain/entities/Product';
import { DomainError, NotFoundError } from '../../domain/errors/DomainError';

export class CreateProductUseCase {
  constructor(private readonly repo: IProductRepository) {}
  async execute(input: CreateProductInput): Promise<Product> {
    if (!input.name.trim()) throw new DomainError("Nom bo'sh bo'lmasligi kerak");
    if (!input.category.trim()) throw new DomainError("Kategoriya bo'sh bo'lmasligi kerak");
    if (!input.unit.trim()) throw new DomainError("O'lchov birligi bo'sh bo'lmasligi kerak");
    return this.repo.create(input);
  }
}

export class ListProductsUseCase {
  constructor(private readonly repo: IProductRepository) {}
  execute(filter?: ProductFilter): Promise<Product[]> {
    return this.repo.list(filter);
  }
}

export class UpdateProductUseCase {
  constructor(private readonly repo: IProductRepository) {}
  async execute(id: string, memberId: string | null, isAdmin: boolean, input: UpdateProductInput): Promise<Product> {
    const existing = await this.repo.findById(id);
    if (!existing) throw new NotFoundError('Mahsulot topilmadi');
    if (!isAdmin && existing.memberId !== memberId) {
      throw new DomainError('Bu mahsulot sizga tegishli emas');
    }
    return this.repo.update(id, input);
  }
}

export class DeleteProductUseCase {
  constructor(private readonly repo: IProductRepository) {}
  async execute(id: string, memberId: string | null, isAdmin: boolean): Promise<void> {
    const existing = await this.repo.findById(id);
    if (!existing) throw new NotFoundError('Mahsulot topilmadi');
    if (!isAdmin && existing.memberId !== memberId) {
      throw new DomainError('Bu mahsulot sizga tegishli emas');
    }
    await this.repo.delete(id);
  }
}
