export type TrainingType = 'SEMINAR' | 'ONLINE' | 'CERT_COURSE' | 'WORKSHOP';

export interface Training {
  id: string;
  title: string;
  type: TrainingType;
  partnerOrg?: string | null;
  startDate: Date;
  durationDays?: number | null;
  capacity?: number | null;
  materialsUrl?: string | null;
  createdAt: Date;
  // ko'rish
  enrolledCount?: number;
}

export interface TrainingEnrollment {
  id: string;
  trainingId: string;
  memberId: string;
  attendeeName: string;
  completed: boolean;
  certIssued: boolean;
  createdAt: Date;
  memberName?: string;
  trainingTitle?: string;
}
