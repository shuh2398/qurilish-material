import type { IMemberRepository, MemberFilter } from '../../domain/repositories/IMemberRepository';
import type { Member } from '../../domain/entities/Member';

export class ListMembersUseCase {
  constructor(private readonly members: IMemberRepository) {}

  execute(filter?: MemberFilter): Promise<Member[]> {
    return this.members.list(filter);
  }
}
