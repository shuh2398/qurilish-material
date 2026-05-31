import type { IMegaProjectRepository, CreateProjectInput } from '../../domain/repositories/IMegaProjectRepository';
import type { MegaProject } from '../../domain/entities/MegaProject';
import { DomainError } from '../../domain/errors/DomainError';

export class CreateMegaProjectUseCase {
  constructor(private readonly repo: IMegaProjectRepository) {}
  async execute(input: CreateProjectInput): Promise<MegaProject> {
    if (!input.title.trim()) throw new DomainError("Sarlavha bo'sh bo'lmasligi kerak");
    if (input.totalValue !== null && input.totalValue !== undefined && input.totalValue < 0n) {
      throw new DomainError("Qiymat manfiy bo'lmasligi kerak");
    }
    return this.repo.create(input);
  }
}
