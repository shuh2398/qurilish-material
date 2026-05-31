import type { IMegaProjectRepository } from '../../domain/repositories/IMegaProjectRepository';
import type { ProjectParticipant } from '../../domain/entities/MegaProject';
import { DomainError, NotFoundError } from '../../domain/errors/DomainError';

// Ishtirokchi qo'shadi (admin tomonidan). Ulush %lar yig'indisi 100 dan oshmaydi.
export class JoinMegaProjectUseCase {
  constructor(private readonly repo: IMegaProjectRepository) {}

  async execute(
    projectId: string,
    memberId: string,
    role: string,
    sharePct?: number | null,
    amount?: bigint | null
  ): Promise<ProjectParticipant> {
    const detail = await this.repo.detail(projectId);
    if (!detail) throw new NotFoundError('Loyiha topilmadi');
    if (!role.trim()) throw new DomainError("Rol bo'sh bo'lmasligi kerak");

    if (sharePct !== null && sharePct !== undefined) {
      if (sharePct < 0 || sharePct > 100) throw new DomainError("Ulush 0..100 oralig'ida bo'lishi kerak");
      // Mavjud ishtirokchilarning ulushini hisoblash (bu memberni hisobga olmasdan)
      const existingTotal = detail.participants
        .filter((p) => p.memberId !== memberId)
        .reduce((s, p) => s + (p.sharePct ?? 0), 0);
      if (existingTotal + sharePct > 100) {
        throw new DomainError(`Jami ulush 100% dan oshmaydi (mavjud ${existingTotal}% + yangi ${sharePct}%)`);
      }
    }
    return this.repo.addParticipant(projectId, memberId, role.trim(), sharePct, amount);
  }
}
