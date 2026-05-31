import type { IMemberRepository } from '../../domain/repositories/IMemberRepository';
import type { Member, MemberStatus } from '../../domain/entities/Member';
import { NotFoundError } from '../../domain/errors/DomainError';

// Admin a'zo statusini o'zgartiradi (tasdiqlash, to'xtatish, chiqarish)
export class UpdateMemberStatusUseCase {
  constructor(private readonly members: IMemberRepository) {}

  async execute(memberId: string, status: MemberStatus): Promise<Member> {
    const m = await this.members.findById(memberId);
    if (!m) throw new NotFoundError("A'zo topilmadi");
    return this.members.updateStatus(memberId, status);
  }
}
