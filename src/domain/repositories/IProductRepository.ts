import type { Product } from '../entities/Product';

export interface ProductFilter {
  memberId?: string;
  category?: string;
  q?: string;
  inStockOnly?: boolean;
}

export interface CreateProductInput {
  memberId: string;
  name: string;
  category: string;
  skuCode?: string | null;
  unit: string;
  capacity?: number | null;
  priceFrom?: bigint | null;
  certified?: boolean;
  photoUrl?: string | null;
}

export interface UpdateProductInput {
  name?: string;
  category?: string;
  skuCode?: string | null;
  unit?: string;
  capacity?: number | null;
  priceFrom?: bigint | null;
  certified?: boolean;
  photoUrl?: string | null;
  inStock?: boolean;
}

export interface IProductRepository {
  findById(id: string): Promise<Product | null>;
  list(filter?: ProductFilter): Promise<Product[]>;
  create(input: CreateProductInput): Promise<Product>;
  update(id: string, input: UpdateProductInput): Promise<Product>;
  delete(id: string): Promise<void>;
}
