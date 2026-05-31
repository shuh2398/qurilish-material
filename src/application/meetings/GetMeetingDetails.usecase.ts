import type { IMeetingRepository } from '../../domain/repositories/IMeetingRepository';
import type {
  Meeting,
  Resolution,
  ResolutionTally,
  Vote,
} from '../../domain/entities/Meeting';
import { NotFoundError } from '../../domain/errors/DomainError';

export interface MeetingDetails {
  meeting: Meeting;
  resolutions: Array<Resolution & { tally: ResolutionTally; myVote?: Vote }>;
}

export class GetMeetingDetailsUseCase {
  constructor(private readonly meetings: IMeetingRepository) {}

  async execute(meetingId: string, currentMemberId?: string): Promise<MeetingDetails> {
    const meeting = await this.meetings.findById(meetingId);
    if (!meeting) throw new NotFoundError("Yig'ilish topilmadi");

    const resolutions = await this.meetings.listResolutions(meetingId);
    const enriched = await Promise.all(
      resolutions.map(async (r) => {
        const votes = await this.meetings.listVotes(meetingId, r.id);
        const tally = tallyOf(r, votes);
        let myVote: Vote | undefined;
        if (currentMemberId) {
          const v = await this.meetings.findVote(meetingId, r.id, currentMemberId);
          if (v) myVote = v;
        }
        return { ...r, tally, myVote };
      })
    );

    return { meeting, resolutions: enriched };
  }
}

function tallyOf(r: Resolution, votes: Vote[]): ResolutionTally {
  const forC = votes.filter((v) => v.choice === 'FOR').length;
  const against = votes.filter((v) => v.choice === 'AGAINST').length;
  const abstain = votes.filter((v) => v.choice === 'ABSTAIN').length;
  return {
    resolutionId: r.id,
    text: r.text,
    for: forC,
    against,
    abstain,
    total: forC + against + abstain,
    passed: forC > against,
  };
}
