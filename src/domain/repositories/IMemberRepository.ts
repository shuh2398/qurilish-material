import type { Member } from '../entities/Member';

export interface MemberFilter {
  district?: string;
  product?: string;
  q?: string; // nom yoki INN bo'yicha qidiruv
}

// Repository INTERFEYSI — implementatsiya infrastructure qatlamida (Prisma)
import type { MemberType, MemberStatus } from '../entities/Member';

export interface CreateMemberInput {
  inn: string;
  companyName: string;
  type: MemberType;
  district: string;
  phone: string;
  directorName?: string | null;
  products: string[];
}

export interface UpdateMemberProfileInput {
  phone?: string;
  directorName?: string | null;
  products?: string[];
  companyName?: string;
}

export interface IMemberRepository {
  findById(id: string): Promise<Member | null>;
  findByInn(inn: string): Promise<Member | null>;
  findByTelegramId(telegramId: string): Promise<Member | null>;
  findByPhone(phone: string): Promise<Member | null>;
  list(filter?: MemberFilter): Promise<Member[]>;
  linkTelegram(memberId: string, telegramId: string): Promise<void>;
  create(input: CreateMemberInput): Promise<Member>;
  updateProfile(memberId: string, input: UpdateMemberProfileInput): Promise<Member>;
  updateStatus(memberId: string, status: MemberStatus): Promise<Member>;
  count(): Promise<number>;
}
