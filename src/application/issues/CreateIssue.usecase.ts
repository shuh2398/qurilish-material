import type { IIssueRepository, CreateIssueInput } from '../../domain/repositories/IIssueRepository';
import type { Issue } from '../../domain/entities/Issue';
import { DomainError } from '../../domain/errors/DomainError';

export class CreateIssueUseCase {
  constructor(private readonly issues: IIssueRepository) {}

  async execute(input: CreateIssueInput): Promise<Issue> {
    const title = input.title.trim();
    const desc = input.description.trim();
    if (title.length < 5) throw new DomainError('Sarlavha kamida 5 belgi bo\'lishi kerak');
    if (desc.length < 10) throw new DomainError('Tavsif kamida 10 belgi bo\'lishi kerak');
    return this.issues.create({ ...input, title, description: desc });
  }
}
