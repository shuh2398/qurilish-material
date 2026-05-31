import type { IMeetingRepository } from '../../domain/repositories/IMeetingRepository';
import type { Meeting } from '../../domain/entities/Meeting';

export class ListMeetingsUseCase {
  constructor(private readonly meetings: IMeetingRepository) {}
  execute(activeOnly = false): Promise<Meeting[]> {
    return activeOnly ? this.meetings.listActive() : this.meetings.list();
  }
}
