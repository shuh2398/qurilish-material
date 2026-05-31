import type { MarketingCampaign, CampaignStatus } from '../entities/Marketing';

export interface CreateCampaignInput {
  title: string;
  channel: string;
  budget?: bigint | null;
  pq365Cover?: boolean;
  startDate?: Date | null;
  endDate?: Date | null;
  notes?: string | null;
}

export interface IMarketingRepository {
  list(filter?: { status?: CampaignStatus }): Promise<MarketingCampaign[]>;
  create(input: CreateCampaignInput): Promise<MarketingCampaign>;
  updateStatus(id: string, status: CampaignStatus): Promise<MarketingCampaign>;
}
