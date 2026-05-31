import type { IMemberRepository } from '../../domain/repositories/IMemberRepository';
import type { Member } from '../../domain/entities/Member';

export class GetMemberByTelegramIdUseCase {
  constructor(private readonly members: IMemberRepository) {}

  execute(telegramId: string): Promise<Member | null> {
    if (!telegramId) return Promise.resolve(null);
    return this.members.findByTelegramId(telegramId);
  }
}
