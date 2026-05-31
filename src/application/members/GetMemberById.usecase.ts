import type { IMemberRepository } from '../../domain/repositories/IMemberRepository';
import type { Member } from '../../domain/entities/Member';

export class GetMemberByIdUseCase {
  constructor(private readonly members: IMemberRepository) {}

  execute(id: string): Promise<Member | null> {
    return this.members.findById(id);
  }
}
