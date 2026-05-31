import type {
  PrismaClient,
  Training as PrismaTraining,
  TrainingEnrollment as PrismaEnrollment,
  TrainingType as PrismaTrainingType,
} from '@prisma/client';
import type { ITrainingRepository, CreateTrainingInput } from '../../domain/repositories/ITrainingRepository';
import type { Training, TrainingEnrollment, TrainingType } from '../../domain/entities/Training';

type TrainingRow = PrismaTraining & { _count?: { enrollments: number } };
function toTraining(t: TrainingRow): Training {
  return {
    id: t.id,
    title: t.title,
    type: t.type as TrainingType,
    partnerOrg: t.partnerOrg,
    startDate: t.startDate,
    durationDays: t.durationDays,
    capacity: t.capacity,
    materialsUrl: t.materialsUrl,
    createdAt: t.createdAt,
    enrolledCount: t._count?.enrollments,
  };
}

type EnrollRow = PrismaEnrollment & {
  member?: { companyName: string };
  training?: { title: string };
};
function toEnrollment(e: EnrollRow): TrainingEnrollment {
  return {
    id: e.id,
    trainingId: e.trainingId,
    memberId: e.memberId,
    attendeeName: e.attendeeName,
    completed: e.completed,
    certIssued: e.certIssued,
    createdAt: e.createdAt,
    memberName: e.member?.companyName,
    trainingTitle: e.training?.title,
  };
}

export class PrismaTrainingRepository implements ITrainingRepository {
  constructor(private readonly db: PrismaClient) {}

  async findById(id: string): Promise<Training | null> {
    const t = await this.db.training.findUnique({
      where: { id },
      include: { _count: { select: { enrollments: true } } },
    });
    return t ? toTraining(t) : null;
  }

  async list(): Promise<Training[]> {
    const rows = await this.db.training.findMany({
      include: { _count: { select: { enrollments: true } } },
      orderBy: { startDate: 'desc' },
      take: 200,
    });
    return rows.map(toTraining);
  }

  async create(input: CreateTrainingInput): Promise<Training> {
    const t = await this.db.training.create({
      data: {
        title: input.title,
        type: input.type as PrismaTrainingType,
        partnerOrg: input.partnerOrg,
        startDate: input.startDate,
        durationDays: input.durationDays,
        capacity: input.capacity,
        materialsUrl: input.materialsUrl,
      },
      include: { _count: { select: { enrollments: true } } },
    });
    return toTraining(t);
  }

  async enroll(trainingId: string, memberId: string, attendeeName: string): Promise<TrainingEnrollment> {
    const e = await this.db.trainingEnrollment.upsert({
      where: { trainingId_memberId_attendeeName: { trainingId, memberId, attendeeName } },
      update: {},
      create: { trainingId, memberId, attendeeName },
      include: { member: { select: { companyName: true } }, training: { select: { title: true } } },
    });
    return toEnrollment(e);
  }

  async enrollmentCount(trainingId: string): Promise<number> {
    return this.db.trainingEnrollment.count({ where: { trainingId } });
  }

  async listEnrollments(filter: { trainingId?: string; memberId?: string }): Promise<TrainingEnrollment[]> {
    const rows = await this.db.trainingEnrollment.findMany({
      where: { trainingId: filter.trainingId, memberId: filter.memberId },
      include: { member: { select: { companyName: true } }, training: { select: { title: true } } },
      orderBy: { createdAt: 'desc' },
      take: 500,
    });
    return rows.map(toEnrollment);
  }

  async markCompleted(enrollmentId: string, certIssued: boolean): Promise<TrainingEnrollment> {
    const e = await this.db.trainingEnrollment.update({
      where: { id: enrollmentId },
      data: { completed: true, certIssued },
      include: { member: { select: { companyName: true } }, training: { select: { title: true } } },
    });
    return toEnrollment(e);
  }
}
