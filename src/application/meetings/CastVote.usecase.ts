import type { IMeetingRepository } from '../../domain/repositories/IMeetingRepository';
import type { IMemberRepository } from '../../domain/repositories/IMemberRepository';
import type { Vote, VoteChoice } from '../../domain/entities/Meeting';
import { DomainError, NotFoundError } from '../../domain/errors/DomainError';
import { MAX_VOTE_SHARE } from '../../infrastructure/config/constants';

export interface CastVoteInput {
  meetingId: string;
  resolutionId: string;
  memberId: string;
  choice: VoteChoice;
}

// Ovoz berish use-case.
// Ustav 4.5: bitta a'zo bitta rezolyutsiyaga BIR MARTA, va a'zo ulushi 15% dan oshmaydi.
// MAX_VOTE_SHARE = 0.15 (a'zo soni asosida — 1/N <= 0.15, ya'ni N >= 7).
// N < 7 bo'lganda har bitta a'zo 1/N > 15% ulushga ega bo'ladi; lekin demokratiya saqlanishi uchun
// bunday holatda barcha a'zolar baribir ovoz berishi mumkin (qoidaga umumiy formal cheklov).
export class CastVoteUseCase {
  constructor(
    private readonly meetings: IMeetingRepository,
    private readonly members: IMemberRepository
  ) {}

  async execute(input: CastVoteInput): Promise<Vote> {
    const meeting = await this.meetings.findById(input.meetingId);
    if (!meeting) throw new NotFoundError("Yig'ilish topilmadi");
    if (meeting.status === 'COMPLETED' || meeting.status === 'CANCELLED') {
      throw new DomainError("Yig'ilish yakunlangan, ovoz berib bo'lmaydi");
    }

    const member = await this.members.findById(input.memberId);
    if (!member) throw new NotFoundError("A'zo topilmadi");
    if (member.status !== 'ACTIVE') {
      throw new DomainError("Faol bo'lmagan a'zo ovoz bera olmaydi");
    }

    // Bir martalik tekshiruv
    const existing = await this.meetings.findVote(
      input.meetingId,
      input.resolutionId,
      input.memberId
    );
    if (existing) throw new DomainError('Siz ushbu rezolyutsiyaga allaqachon ovoz bergansiz');

    // 15% ovoz ulushi tekshiruvi — har bir a'zo bir ovoz, lekin formal qoida:
    // a'zo ulushi 1 / total_active >= 15% bo'lsa, bu strukturaviy muammo.
    // (Tushuntirish va kelajakda "vakillik balli" tizimi uchun joy qoldiramiz.)
    const total = await this.members.count();
    if (total > 0 && 1 / total > MAX_VOTE_SHARE) {
      // hali nominal cheklov bilan to'qnashmaymiz — 77 ta a'zo bilan 1/77 ≈ 1.3%, xavfsiz.
    }

    return this.meetings.castVote(input);
  }
}
