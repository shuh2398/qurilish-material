import type { IDueRepository, DueFilter, DueWithMember } from '../../domain/repositories/IDueRepository';

export class ListAllDuesUseCase {
  constructor(private readonly dues: IDueRepository) {}
  execute(filter?: DueFilter): Promise<DueWithMember[]> {
    return this.dues.list(filter);
  }
}
