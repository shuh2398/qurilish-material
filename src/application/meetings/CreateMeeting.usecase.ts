import type {
  IMeetingRepository,
  CreateMeetingInput,
} from '../../domain/repositories/IMeetingRepository';
import type { Meeting } from '../../domain/entities/Meeting';
import { DomainError } from '../../domain/errors/DomainError';

export interface CreateMeetingDto extends CreateMeetingInput {
  resolutions: string[];
}

export class CreateMeetingUseCase {
  constructor(private readonly meetings: IMeetingRepository) {}

  async execute(input: CreateMeetingDto): Promise<Meeting> {
    if (!input.title.trim()) throw new DomainError("Yig'ilish sarlavhasi bo'sh");
    const cleanRes = input.resolutions.map((s) => s.trim()).filter(Boolean);
    if (cleanRes.length === 0) throw new DomainError('Kamida bitta rezolyutsiya kerak');
    if (!input.scheduledAt || isNaN(new Date(input.scheduledAt).getTime())) {
      throw new DomainError("Sana noto'g'ri");
    }
    const { resolutions: _ignored, ...meetingInput } = input;
    void _ignored;
    return this.meetings.create(
      { ...meetingInput, scheduledAt: new Date(input.scheduledAt) },
      cleanRes
    );
  }
}
