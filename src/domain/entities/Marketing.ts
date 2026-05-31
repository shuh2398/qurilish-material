export type CampaignStatus = 'PLANNED' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED';

export interface MarketingCampaign {
  id: string;
  title: string;
  channel: string;
  budget?: bigint | null;
  pq365Cover: boolean;
  startDate?: Date | null;
  endDate?: Date | null;
  status: CampaignStatus;
  notes?: string | null;
  createdAt: Date;
}
