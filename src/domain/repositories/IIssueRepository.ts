import type { Issue, IssueCategory, IssueStatus, IssuePriority } from '../entities/Issue';

export interface IssueFilter {
  category?: IssueCategory;
  status?: IssueStatus;
  memberId?: string;
}

export interface CreateIssueInput {
  memberId: string;
  category: IssueCategory;
  title: string;
  description: string;
  priority?: IssuePriority;
}

export interface UpdateIssueInput {
  status?: IssueStatus;
  priority?: IssuePriority;
  assignedTo?: string | null;
  resolution?: string | null;
}

export interface IIssueRepository {
  findById(id: string, viewerMemberId?: string): Promise<Issue | null>;
  list(filter?: IssueFilter, viewerMemberId?: string): Promise<Issue[]>;
  create(input: CreateIssueInput): Promise<Issue>;
  update(id: string, input: UpdateIssueInput): Promise<Issue>;
  // upvote: false qaytsa allaqachon ovoz bergan
  upvote(issueId: string, memberId: string): Promise<{ added: boolean; votesCount: number }>;
}
