import type { MegaProject, ProjectParticipant, MegaProjectStatus } from '../entities/MegaProject';

export interface ProjectDetail {
  project: MegaProject;
  participants: ProjectParticipant[];
}

export interface CreateProjectInput {
  title: string;
  customer?: string | null;
  totalValue?: bigint | null;
  deadline?: Date | null;
  description?: string | null;
}

export interface IMegaProjectRepository {
  findById(id: string): Promise<MegaProject | null>;
  list(filter?: { status?: MegaProjectStatus }): Promise<MegaProject[]>;
  detail(id: string): Promise<ProjectDetail | null>;
  create(input: CreateProjectInput): Promise<MegaProject>;
  updateStatus(id: string, status: MegaProjectStatus): Promise<MegaProject>;
  // Ishtirokchi qo'shish (idempotent: bir memberni bir loyihaga bir marta)
  addParticipant(projectId: string, memberId: string, role: string, sharePct?: number | null, amount?: bigint | null): Promise<ProjectParticipant>;
}
