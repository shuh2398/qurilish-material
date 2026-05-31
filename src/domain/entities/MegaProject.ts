// Mega loyiha — konsorsium
export type MegaProjectStatus = 'PLANNING' | 'TENDERING' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED';

export interface MegaProject {
  id: string;
  title: string;
  customer?: string | null;
  totalValue?: bigint | null; // so'm
  deadline?: Date | null;
  status: MegaProjectStatus;
  description?: string | null;
  createdAt: Date;
}

export interface ProjectParticipant {
  id: string;
  projectId: string;
  memberId: string;
  role: string; // "beton", "g'isht", "logistika"
  sharePct?: number | null;
  amount?: bigint | null;
  memberName?: string;
}
