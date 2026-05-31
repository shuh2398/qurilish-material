import type { IIssueRepository, UpdateIssueInput } from '../../domain/repositories/IIssueRepository';
import type { Issue } from '../../domain/entities/Issue';
import { DomainError, NotFoundError } from '../../domain/errors/DomainError';
import { canTransition } from '../../domain/entities/Issue';

// Admin tomonidan muammoni boshqarish (status/eskalatsiya/yechim/mas'ul)
export class UpdateIssueUseCase {
  constructor(private readonly issues: IIssueRepository) {}

  async execute(id: string, input: UpdateIssueInput): Promise<Issue> {
    const existing = await this.issues.findById(id);
    if (!existing) throw new NotFoundError('Muammo topilmadi');

    if (input.status && input.status !== existing.status) {
      if (!canTransition(existing.status, input.status)) {
        throw new DomainError(
          `${existing.status} → ${input.status} o'tishi mumkin emas`
        );
      }
    }
    return this.issues.update(id, input);
  }
}
