import type { IDueRepository } from '../../domain/repositories/IDueRepository';
import type { Due } from '../../domain/entities/Due';

export class ListMyDuesUseCase {
  constructor(private readonly dues: IDueRepository) {}
  async execute(memberId: string): Promise<Due[]> {
    const list = await this.dues.list({ memberId });
    return list;
  }
}
