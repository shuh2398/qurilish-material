import type { IMarketingRepository, CreateCampaignInput } from '../../domain/repositories/IMarketingRepository';
import type { MarketingCampaign, CampaignStatus } from '../../domain/entities/Marketing';
import { DomainError } from '../../domain/errors/DomainError';

export class CreateCampaignUseCase {
  constructor(private readonly repo: IMarketingRepository) {}
  async execute(input: CreateCampaignInput): Promise<MarketingCampaign> {
    if (!input.title.trim()) throw new DomainError("Sarlavha bo'sh bo'lmasligi kerak");
    if (!input.channel.trim()) throw new DomainError("Kanal bo'sh bo'lmasligi kerak");
    return this.repo.create(input);
  }
}

export class ListCampaignsUseCase {
  constructor(private readonly repo: IMarketingRepository) {}
  execute(filter?: { status?: CampaignStatus }): Promise<MarketingCampaign[]> {
    return this.repo.list(filter);
  }
}

export class UpdateCampaignStatusUseCase {
  constructor(private readonly repo: IMarketingRepository) {}
  execute(id: string, status: CampaignStatus): Promise<MarketingCampaign> {
    return this.repo.updateStatus(id, status);
  }
}
