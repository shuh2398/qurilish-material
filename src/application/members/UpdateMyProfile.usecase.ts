import type { IMemberRepository, UpdateMemberProfileInput } from '../../domain/repositories/IMemberRepository';
import type { Member } from '../../domain/entities/Member';
import { DomainError, NotFoundError } from '../../domain/errors/DomainError';
import { normalizePhone } from '../../shared/utils/phone';

// A'zo o'z profilini tahrirlaydi (cheklangan maydonlar)
export class UpdateMyProfileUseCase {
  constructor(private readonly members: IMemberRepository) {}

  async execute(memberId: string, input: UpdateMemberProfileInput): Promise<Member> {
    const member = await this.members.findById(memberId);
    if (!member) throw new NotFoundError("A'zo topilmadi");

    const patch: UpdateMemberProfileInput = {};
    if (input.phone !== undefined) {
      const phone = normalizePhone(input.phone);
      if (!phone) throw new DomainError("Telefon raqami noto'g'ri formatda");
      patch.phone = phone;
    }
    if (input.directorName !== undefined) patch.directorName = input.directorName;
    if (input.products !== undefined) patch.products = input.products;
    if (input.companyName !== undefined) {
      const name = input.companyName.trim();
      if (!name) throw new DomainError("Korxona nomi bo'sh bo'lishi mumkin emas");
      patch.companyName = name;
    }

    return this.members.updateProfile(memberId, patch);
  }
}
