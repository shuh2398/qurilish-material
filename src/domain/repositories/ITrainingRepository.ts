import type { Training, TrainingEnrollment, TrainingType } from '../entities/Training';

export interface CreateTrainingInput {
  title: string;
  type: TrainingType;
  partnerOrg?: string | null;
  startDate: Date;
  durationDays?: number | null;
  capacity?: number | null;
  materialsUrl?: string | null;
}

export interface ITrainingRepository {
  findById(id: string): Promise<Training | null>;
  list(): Promise<Training[]>;
  create(input: CreateTrainingInput): Promise<Training>;
  enroll(trainingId: string, memberId: string, attendeeName: string): Promise<TrainingEnrollment>;
  enrollmentCount(trainingId: string): Promise<number>;
  listEnrollments(filter: { trainingId?: string; memberId?: string }): Promise<TrainingEnrollment[]>;
  markCompleted(enrollmentId: string, certIssued: boolean): Promise<TrainingEnrollment>;
}
