import type { IMegaProjectRepository, ProjectDetail } from '../../domain/repositories/IMegaProjectRepository';
import { NotFoundError } from '../../domain/errors/DomainError';

export class GetMegaProjectDetailUseCase {
  constructor(private readonly repo: IMegaProjectRepository) {}
  async execute(id: string): Promise<ProjectDetail> {
    const d = await this.repo.detail(id);
    if (!d) throw new NotFoundError('Loyiha topilmadi');
    return d;
  }
}
