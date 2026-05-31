// Domain entity — frameworksiz, sof TS. Prisma'ga bog'liq emas.
export type MemberType = 'A' | 'B' | 'V' | 'K' | 'O';
export type MemberStatus = 'ACTIVE' | 'PENDING' | 'SUSPENDED' | 'EXPELLED' | 'WITHDRAWN';

export interface Member {
  id: string;
  inn: string;
  companyName: string;
  type: MemberType;
  status: MemberStatus;
  district: string;
  phone: string;
  directorName?: string | null;
  products: string[];
  telegramId?: string | null;
  joinedAt?: Date | null;
}

// A'zo badal to'lashi shartmi (K va O — kuzatuvchi/o'quv, badalsiz)
export function isDuePayingType(type: MemberType): boolean {
  return type === 'A' || type === 'B' || type === 'V';
}
