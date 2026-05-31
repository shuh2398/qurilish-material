import type { IMegaProjectRepository } from '../../domain/repositories/IMegaProjectRepository';
import type { MegaProject, MegaProjectStatus } from '../../domain/entities/MegaProject';

export class ListMegaProjectsUseCase {
  constructor(private readonly repo: IMegaProjectRepository) {}
  execute(filter?: { status?: MegaProjectStatus }): Promise<MegaProject[]> {
    return this.repo.list(filter);
  }
}
