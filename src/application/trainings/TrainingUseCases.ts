import type { ITrainingRepository, CreateTrainingInput } from '../../domain/repositories/ITrainingRepository';
import type { Training, TrainingEnrollment } from '../../domain/entities/Training';
import { DomainError, NotFoundError } from '../../domain/errors/DomainError';

export class CreateTrainingUseCase {
  constructor(private readonly repo: ITrainingRepository) {}
  async execute(input: CreateTrainingInput): Promise<Training> {
    if (!input.title.trim()) throw new DomainError("Sarlavha bo'sh bo'lmasligi kerak");
    if (input.capacity !== null && input.capacity !== undefined && input.capacity < 1) {
      throw new DomainError("Sig'im 1 dan kam bo'lmasligi kerak");
    }
    return this.repo.create(input);
  }
}

export class ListTrainingsUseCase {
  constructor(private readonly repo: ITrainingRepository) {}
  execute(): Promise<Training[]> {
    return this.repo.list();
  }
}

export class EnrollTrainingUseCase {
  constructor(private readonly repo: ITrainingRepository) {}
  async execute(trainingId: string, memberId: string, attendeeName: string): Promise<TrainingEnrollment> {
    const t = await this.repo.findById(trainingId);
    if (!t) throw new NotFoundError("Kurs topilmadi");
    if (!attendeeName.trim()) throw new DomainError("Tinglovchi F.I.SH bo'sh bo'lmasligi kerak");
    if (t.capacity) {
      const count = await this.repo.enrollmentCount(trainingId);
      if (count >= t.capacity) throw new DomainError(`Kurs to'lgan (sig'im: ${t.capacity})`);
    }
    return this.repo.enroll(trainingId, memberId, attendeeName.trim());
  }
}

export class ListEnrollmentsUseCase {
  constructor(private readonly repo: ITrainingRepository) {}
  execute(filter: { trainingId?: string; memberId?: string }): Promise<TrainingEnrollment[]> {
    return this.repo.listEnrollments(filter);
  }
}

export class MarkTrainingCompletedUseCase {
  constructor(private readonly repo: ITrainingRepository) {}
  execute(enrollmentId: string, certIssued: boolean): Promise<TrainingEnrollment> {
    return this.repo.markCompleted(enrollmentId, certIssued);
  }
}
