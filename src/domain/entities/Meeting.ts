// Domain entity: yig'ilish, rezolyutsiya, ovoz — frameworksiz
export type MeetingType = 'ANNUAL' | 'COUNCIL' | 'EMERGENCY' | 'COMMISSION';
export type MeetingStatus = 'PLANNED' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED';
export type VoteChoice = 'FOR' | 'AGAINST' | 'ABSTAIN';

export interface Meeting {
  id: string;
  type: MeetingType;
  title: string;
  agenda?: string | null;
  scheduledAt: Date;
  location?: string | null;
  isOnline: boolean;
  meetLink?: string | null;
  quorum?: number | null;
  status: MeetingStatus;
  protocol?: string | null;
  createdAt: Date;
}

export interface Resolution {
  id: string;
  meetingId: string;
  text: string;
  result?: VoteChoice | null;
}

export interface Vote {
  id: string;
  meetingId: string;
  resolutionId: string;
  memberId: string;
  choice: VoteChoice;
  votedAt: Date;
}

export interface ResolutionTally {
  resolutionId: string;
  text: string;
  for: number;
  against: number;
  abstain: number;
  total: number;
  passed: boolean;
}
