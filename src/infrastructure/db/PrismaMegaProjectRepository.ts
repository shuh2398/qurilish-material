import type {
  PrismaClient,
  MegaProject as PrismaProject,
  ProjectParticipant as PrismaPart,
  ProjectStatus as PrismaProjStatus,
} from '@prisma/client';
import type { IMegaProjectRepository, ProjectDetail, CreateProjectInput } from '../../domain/repositories/IMegaProjectRepository';
import type { MegaProject, ProjectParticipant, MegaProjectStatus } from '../../domain/entities/MegaProject';

function toProject(p: PrismaProject): MegaProject {
  return {
    id: p.id,
    title: p.title,
    customer: p.customer,
    totalValue: p.totalValue,
    deadline: p.deadline,
    status: p.status as MegaProjectStatus,
    description: p.description,
    createdAt: p.createdAt,
  };
}
type PartWithMember = PrismaPart & { member?: { companyName: string } };
function toPart(p: PartWithMember): ProjectParticipant {
  return {
    id: p.id,
    projectId: p.projectId,
    memberId: p.memberId,
    role: p.role,
    sharePct: p.sharePct ? Number(p.sharePct) : null,
    amount: p.amount,
    memberName: p.member?.companyName,
  };
}

export class PrismaMegaProjectRepository implements IMegaProjectRepository {
  constructor(private readonly db: PrismaClient) {}

  async findById(id: string): Promise<MegaProject | null> {
    const p = await this.db.megaProject.findUnique({ where: { id } });
    return p ? toProject(p) : null;
  }

  async list(filter: { status?: MegaProjectStatus } = {}): Promise<MegaProject[]> {
    const rows = await this.db.megaProject.findMany({
      where: { status: filter.status as PrismaProjStatus | undefined },
      orderBy: { createdAt: 'desc' },
      take: 200,
    });
    return rows.map(toProject);
  }

  async detail(id: string): Promise<ProjectDetail | null> {
    const p = await this.db.megaProject.findUnique({
      where: { id },
      include: { participants: { include: { member: { select: { companyName: true } } } } },
    });
    if (!p) return null;
    return { project: toProject(p), participants: p.participants.map(toPart) };
  }

  async create(input: CreateProjectInput): Promise<MegaProject> {
    const p = await this.db.megaProject.create({
      data: {
        title: input.title,
        customer: input.customer,
        totalValue: input.totalValue,
        deadline: input.deadline,
        description: input.description,
      },
    });
    return toProject(p);
  }

  async updateStatus(id: string, status: MegaProjectStatus): Promise<MegaProject> {
    const p = await this.db.megaProject.update({
      where: { id },
      data: { status: status as PrismaProjStatus },
    });
    return toProject(p);
  }

  async addParticipant(
    projectId: string,
    memberId: string,
    role: string,
    sharePct?: number | null,
    amount?: bigint | null
  ): Promise<ProjectParticipant> {
    const p = await this.db.projectParticipant.upsert({
      where: { projectId_memberId: { projectId, memberId } },
      update: { role, sharePct, amount },
      create: { projectId, memberId, role, sharePct, amount },
      include: { member: { select: { companyName: true } } },
    });
    return toPart(p);
  }
}
