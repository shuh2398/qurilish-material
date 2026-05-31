import type { IMemberRepository } from '../../domain/repositories/IMemberRepository';

export class MemberCountUseCase {
  constructor(private readonly members: IMemberRepository) {}
  execute(): Promise<number> {
    return this.members.count();
  }
}
