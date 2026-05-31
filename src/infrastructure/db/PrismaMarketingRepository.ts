import type { PrismaClient, MarketingCampaign as PrismaCampaign, CampaignStatus as PrismaCampaignStatus } from '@prisma/client';
import type { IMarketingRepository, CreateCampaignInput } from '../../domain/repositories/IMarketingRepository';
import type { MarketingCampaign, CampaignStatus } from '../../domain/entities/Marketing';

function toDomain(c: PrismaCampaign): MarketingCampaign {
  return {
    id: c.id,
    title: c.title,
    channel: c.channel,
    budget: c.budget,
    pq365Cover: c.pq365Cover,
    startDate: c.startDate,
    endDate: c.endDate,
    status: c.status as CampaignStatus,
    notes: c.notes,
    createdAt: c.createdAt,
  };
}

export class PrismaMarketingRepository implements IMarketingRepository {
  constructor(private readonly db: PrismaClient) {}

  async list(filter: { status?: CampaignStatus } = {}): Promise<MarketingCampaign[]> {
    const rows = await this.db.marketingCampaign.findMany({
      where: { status: filter.status as PrismaCampaignStatus | undefined },
      orderBy: { createdAt: 'desc' },
      take: 200,
    });
    return rows.map(toDomain);
  }

  async create(input: CreateCampaignInput): Promise<MarketingCampaign> {
    const c = await this.db.marketingCampaign.create({
      data: {
        title: input.title,
        channel: input.channel,
        budget: input.budget,
        pq365Cover: input.pq365Cover ?? false,
        startDate: input.startDate,
        endDate: input.endDate,
        notes: input.notes,
      },
    });
    return toDomain(c);
  }

  async updateStatus(id: string, status: CampaignStatus): Promise<MarketingCampaign> {
    const c = await this.db.marketingCampaign.update({
      where: { id },
      data: { status: status as PrismaCampaignStatus },
    });
    return toDomain(c);
  }
}
