import type {
  Meeting,
  MeetingStatus,
  MeetingType,
  Resolution,
  Vote,
  VoteChoice,
} from '../entities/Meeting';

export interface CreateMeetingInput {
  type: MeetingType;
  title: string;
  agenda?: string;
  scheduledAt: Date;
  location?: string;
  isOnline?: boolean;
  meetLink?: string;
  quorum?: number;
}

export interface IMeetingRepository {
  create(input: CreateMeetingInput, resolutions: string[]): Promise<Meeting>;
  findById(id: string): Promise<Meeting | null>;
  list(): Promise<Meeting[]>;
  listActive(): Promise<Meeting[]>;
  updateStatus(id: string, status: MeetingStatus): Promise<Meeting>;
  saveProtocol(id: string, protocol: string): Promise<Meeting>;
  listResolutions(meetingId: string): Promise<Resolution[]>;
  castVote(input: {
    meetingId: string;
    resolutionId: string;
    memberId: string;
    choice: VoteChoice;
  }): Promise<Vote>;
  findVote(meetingId: string, resolutionId: string, memberId: string): Promise<Vote | null>;
  listVotes(meetingId: string, resolutionId: string): Promise<Vote[]>;
}
