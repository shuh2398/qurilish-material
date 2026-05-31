// Muammolar kanali — domain entity
export type IssueCategory =
  | 'GAZ'
  | 'KREDIT'
  | 'BOJXONA'
  | 'LOGISTIKA'
  | 'SERTIFIKAT'
  | 'SOLIQ'
  | 'XOMASHYO'
  | 'BOSHQA';

export type IssuePriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type IssueStatus = 'OPEN' | 'IN_REVIEW' | 'ESCALATED' | 'RESOLVED' | 'REJECTED';

export interface Issue {
  id: string;
  memberId: string;
  category: IssueCategory;
  title: string;
  description: string;
  priority: IssuePriority;
  status: IssueStatus;
  votesCount: number;
  assignedTo?: string | null;
  resolution?: string | null;
  createdAt: Date;
  updatedAt: Date;
  // ko'rishda qo'shimcha — joriy a'zo upvote qilganmi
  myUpvote?: boolean;
  // ko'rishda muammoni yaratgan korxona nomi (ixtiyoriy)
  memberName?: string;
}

// Status oqimi qoidasi
const ALLOWED_NEXT: Record<IssueStatus, IssueStatus[]> = {
  OPEN: ['IN_REVIEW', 'REJECTED'],
  IN_REVIEW: ['ESCALATED', 'RESOLVED', 'REJECTED'],
  ESCALATED: ['RESOLVED', 'REJECTED'],
  RESOLVED: [],
  REJECTED: [],
};

export function canTransition(from: IssueStatus, to: IssueStatus): boolean {
  return ALLOWED_NEXT[from].includes(to);
}
