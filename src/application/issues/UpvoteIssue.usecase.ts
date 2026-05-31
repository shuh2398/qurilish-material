import type { IIssueRepository } from '../../domain/repositories/IIssueRepository';
import { DomainError, NotFoundError } from '../../domain/errors/DomainError';

export class UpvoteIssueUseCase {
  constructor(private readonly issues: IIssueRepository) {}

  async execute(issueId: string, memberId: string): Promise<{ votesCount: number }> {
    const issue = await this.issues.findById(issueId);
    if (!issue) throw new NotFoundError('Muammo topilmadi');
    if (issue.memberId === memberId) {
      throw new DomainError('O\'z muammongizga "men ham" ovozini bera olmaysiz');
    }
    const r = await this.issues.upvote(issueId, memberId);
    if (!r.added) throw new DomainError('Siz bu muammoga allaqachon ovoz bergansiz');
    return { votesCount: r.votesCount };
  }
}
