// Mahsulot katalogi
export interface Product {
  id: string;
  memberId: string;
  name: string;
  category: string;
  skuCode?: string | null;
  unit: string;
  capacity?: number | null;
  priceFrom?: bigint | null;
  certified: boolean;
  photoUrl?: string | null;
  inStock: boolean;
  createdAt: Date;
  // ko'rish uchun
  memberName?: string;
  memberDistrict?: string;
}
