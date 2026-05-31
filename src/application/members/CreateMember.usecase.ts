import type { IMemberRepository, CreateMemberInput } from '../../domain/repositories/IMemberRepository';
import type { Member } from '../../domain/entities/Member';
import { DomainError } from '../../domain/errors/DomainError';
import { normalizePhone } from '../../shared/utils/phone';

export class CreateMemberUseCase {
  constructor(private readonly members: IMemberRepository) {}

  async execute(input: CreateMemberInput): Promise<Member> {
    const innDigits = input.inn.replace(/\D/g, '');
    if (innDigits.length !== 9) throw new DomainError("INN 9 raqamdan iborat bo'lishi kerak");

    const phone = normalizePhone(input.phone);
    if (!phone) throw new DomainError("Telefon raqami noto'g'ri formatda");

    const existing = await this.members.findByInn(innDigits);
    if (existing) throw new DomainError(`Bu INN allaqachon mavjud: ${innDigits}`);

    if (!input.companyName.trim()) throw new DomainError("Korxona nomi bo'sh bo'lishi mumkin emas");
    if (!input.district.trim()) throw new DomainError("Tuman bo'sh bo'lishi mumkin emas");

    return this.members.create({
      ...input,
      inn: innDigits,
      phone,
      companyName: input.companyName.trim(),
      district: input.district.trim(),
    });
  }
}
