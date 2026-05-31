import type {
  PrismaClient,
  Issue as PrismaIssue,
  IssueCategory as PrismaIssueCategory,
  IssueStatus as PrismaIssueStatus,
  IssuePriority as PrismaIssuePriority,
} from '@prisma/client';
import type {
  IIssueRepository,
  IssueFilter,
  CreateIssueInput,
  UpdateIssueInput,
} from '../../domain/repositories/IIssueRepository';
import type { Issue } from '../../domain/entities/Issue';

type RowWithRelations = PrismaIssue & {
  member?: { companyName: string };
  upvotes?: { memberId: string }[];
};

function toDomain(m: RowWithRelations, viewerMemberId?: string): Issue {
  return {
    id: m.id,
    memberId: m.memberId,
    category: m.category as Issue['category'],
    title: m.title,
    description: m.description,
    priority: m.priority as Issue['priority'],
    status: m.status as Issue['status'],
    votesCount: m.votesCount,
    assignedTo: m.assignedTo,
    resolution: m.resolution,
    createdAt: m.createdAt,
    updatedAt: m.updatedAt,
    memberName: m.member?.companyName,
    myUpvote: viewerMemberId
      ? Boolean(m.upvotes?.some((u) => u.memberId === viewerMemberId))
      : undefined,
  };
}

export class PrismaIssueRepository implements IIssueRepository {
  constructor(private readonly db: PrismaClient) {}

  async findById(id: string, viewerMemberId?: string): Promise<Issue | null> {
    const m = await this.db.issue.findUnique({
      where: { id },
      include: {
        member: { select: { companyName: true } },
        upvotes: viewerMemberId
          ? { where: { memberId: viewerMemberId }, select: { memberId: true } }
          : false,
      },
    });
    return m ? toDomain(m, viewerMemberId) : null;
  }

  async list(filter: IssueFilter = {}, viewerMemberId?: string): Promise<Issue[]> {
    const rows = await this.db.issue.findMany({
      where: {
        category: filter.category as PrismaIssueCategory | undefined,
        status: filter.status as PrismaIssueStatus | undefined,
        memberId: filter.memberId,
      },
      include: {
        member: { select: { companyName: true } },
        upvotes: viewerMemberId
          ? { where: { memberId: viewerMemberId }, select: { memberId: true } }
          : false,
      },
      orderBy: [{ status: 'asc' }, { votesCount: 'desc' }, { createdAt: 'desc' }],
      take: 200,
    });
    return rows.map((r) => toDomain(r, viewerMemberId));
  }

  async create(input: CreateIssueInput): Promise<Issue> {
    const m = await this.db.issue.create({
      data: {
        memberId: input.memberId,
        category: input.category as PrismaIssueCategory,
        title: input.title,
        description: input.description,
        priority: (input.priority ?? 'MEDIUM') as PrismaIssuePriority,
      },
      include: { member: { select: { companyName: true } } },
    });
    return toDomain(m);
  }

  async update(id: string, input: UpdateIssueInput): Promise<Issue> {
    const m = await this.db.issue.update({
      where: { id },
      data: {
        status: input.status as PrismaIssueStatus | undefined,
        priority: input.priority as PrismaIssuePriority | undefined,
        assignedTo: input.assignedTo,
        resolution: input.resolution,
      },
      include: { member: { select: { companyName: true } } },
    });
    return toDomain(m);
  }

  async upvote(issueId: string, memberId: string): Promise<{ added: boolean; votesCount: number }> {
    // Tranzaksiyada: takror ovoz oldini olish va counter atomik oshirish
    const result = await this.db.$transaction(async (tx) => {
      const existing = await tx.issueUpvote.findUnique({
        where: { issueId_memberId: { issueId, memberId } },
      });
      if (existing) {
        const issue = await tx.issue.findUnique({ where: { id: issueId }, select: { votesCount: true } });
        return { added: false, votesCount: issue?.votesCount ?? 0 };
      }
      await tx.issueUpvote.create({ data: { issueId, memberId } });
      const updated = await tx.issue.update({
        where: { id: issueId },
        data: { votesCount: { increment: 1 } },
        select: { votesCount: true },
      });
      return { added: true, votesCount: updated.votesCount };
    });
    return result;
  }
}
