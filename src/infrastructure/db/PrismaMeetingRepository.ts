import type {
  PrismaClient,
  Meeting as PrismaMeeting,
  Resolution as PrismaResolution,
  Vote as PrismaVote,
  MeetingType as PrismaMeetingType,
  MeetingStatus as PrismaMeetingStatus,
  VoteChoice as PrismaVoteChoice,
} from '@prisma/client';
import type {
  IMeetingRepository,
  CreateMeetingInput,
} from '../../domain/repositories/IMeetingRepository';
import type {
  Meeting,
  MeetingStatus,
  Resolution,
  Vote,
  VoteChoice,
} from '../../domain/entities/Meeting';

function toMeeting(m: PrismaMeeting): Meeting {
  return {
    id: m.id,
    type: m.type as Meeting['type'],
    title: m.title,
    agenda: m.agenda,
    scheduledAt: m.scheduledAt,
    location: m.location,
    isOnline: m.isOnline,
    meetLink: m.meetLink,
    quorum: m.quorum,
    status: m.status as MeetingStatus,
    protocol: m.protocol,
    createdAt: m.createdAt,
  };
}
function toResolution(r: PrismaResolution): Resolution {
  return { id: r.id, meetingId: r.meetingId, text: r.text, result: r.result as VoteChoice | null };
}
function toVote(v: PrismaVote): Vote {
  return {
    id: v.id,
    meetingId: v.meetingId,
    resolutionId: v.resolutionId,
    memberId: v.memberId,
    choice: v.choice as VoteChoice,
    votedAt: v.votedAt,
  };
}

export class PrismaMeetingRepository implements IMeetingRepository {
  constructor(private readonly db: PrismaClient) {}

  async create(input: CreateMeetingInput, resolutions: string[]): Promise<Meeting> {
    const m = await this.db.meeting.create({
      data: {
        type: input.type as PrismaMeetingType,
        title: input.title,
        agenda: input.agenda,
        scheduledAt: input.scheduledAt,
        location: input.location,
        isOnline: input.isOnline ?? false,
        meetLink: input.meetLink,
        quorum: input.quorum,
        status: 'PLANNED',
        resolutions: {
          create: resolutions.map((text) => ({ text })),
        },
      },
    });
    return toMeeting(m);
  }

  async findById(id: string): Promise<Meeting | null> {
    const m = await this.db.meeting.findUnique({ where: { id } });
    return m ? toMeeting(m) : null;
  }

  async list(): Promise<Meeting[]> {
    const rows = await this.db.meeting.findMany({ orderBy: { scheduledAt: 'desc' } });
    return rows.map(toMeeting);
  }

  async listActive(): Promise<Meeting[]> {
    const rows = await this.db.meeting.findMany({
      where: { status: { in: ['PLANNED', 'ACTIVE'] } },
      orderBy: { scheduledAt: 'asc' },
    });
    return rows.map(toMeeting);
  }

  async updateStatus(id: string, status: MeetingStatus): Promise<Meeting> {
    const m = await this.db.meeting.update({
      where: { id },
      data: { status: status as PrismaMeetingStatus },
    });
    return toMeeting(m);
  }

  async saveProtocol(id: string, protocol: string): Promise<Meeting> {
    const m = await this.db.meeting.update({ where: { id }, data: { protocol } });
    return toMeeting(m);
  }

  async listResolutions(meetingId: string): Promise<Resolution[]> {
    const rows = await this.db.resolution.findMany({
      where: { meetingId },
      orderBy: { id: 'asc' },
    });
    return rows.map(toResolution);
  }

  async castVote(input: {
    meetingId: string;
    resolutionId: string;
    memberId: string;
    choice: VoteChoice;
  }): Promise<Vote> {
    const v = await this.db.vote.create({
      data: {
        meetingId: input.meetingId,
        resolutionId: input.resolutionId,
        memberId: input.memberId,
        choice: input.choice as PrismaVoteChoice,
      },
    });
    return toVote(v);
  }

  async findVote(
    meetingId: string,
    resolutionId: string,
    memberId: string
  ): Promise<Vote | null> {
    const v = await this.db.vote.findUnique({
      where: { meetingId_memberId_resolutionId: { meetingId, memberId, resolutionId } },
    });
    return v ? toVote(v) : null;
  }

  async listVotes(meetingId: string, resolutionId: string): Promise<Vote[]> {
    const rows = await this.db.vote.findMany({ where: { meetingId, resolutionId } });
    return rows.map(toVote);
  }
}
