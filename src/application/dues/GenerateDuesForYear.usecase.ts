import type { IDueRepository } from '../../domain/repositories/IDueRepository';
import type { IMemberRepository } from '../../domain/repositories/IMemberRepository';
import { isDuePayingType } from '../../domain/entities/Member';

export interface GenerateDuesOutput {
  year: number;
  created: number;
  skipped: number;
}

// Yillik badallarni avtomatik yaratadi (ACTIVE A/B/V a'zolari uchun)
// Idempotent: takror ishga tushirsa qayta yaratilmaydi.
export class GenerateDuesForYearUseCase {
  constructor(
    private readonly members: IMemberRepository,
    private readonly dues: IDueRepository,
    private readonly amountByType: Record<string, number>
  ) {}

  async execute(year: number, dueDate: Date): Promise<GenerateDuesOutput> {
    const all = await this.members.list();
    let created = 0;
    let skipped = 0;

    for (const m of all) {
      if (m.status !== 'ACTIVE') {
        skipped++;
        continue;
      }
      if (!isDuePayingType(m.type)) {
        skipped++;
        continue;
      }
      const amount = BigInt(this.amountByType[m.type] ?? 0);
      if (amount === 0n) {
        skipped++;
        continue;
      }
      const existing = await this.dues.findByMemberAndYear(m.id, year);
      if (existing) {
        skipped++;
        continue;
      }
      await this.dues.upsert(m.id, year, amount, dueDate);
      created++;
    }
    return { year, created, skipped };
  }
}
