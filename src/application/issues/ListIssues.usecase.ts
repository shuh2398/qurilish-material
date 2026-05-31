import type { IIssueRepository, IssueFilter } from '../../domain/repositories/IIssueRepository';
import type { Issue } from '../../domain/entities/Issue';

export class ListIssuesUseCase {
  constructor(private readonly issues: IIssueRepository) {}
  execute(filter?: IssueFilter, viewerMemberId?: string): Promise<Issue[]> {
    return this.issues.list(filter, viewerMemberId);
  }
}
