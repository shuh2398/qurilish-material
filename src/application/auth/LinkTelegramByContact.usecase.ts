import type { IMemberRepository } from '../../domain/repositories/IMemberRepository';
import type { Member } from '../../domain/entities/Member';
import { DomainError, NotFoundError } from '../../domain/errors/DomainError';
import { normalizePhone } from '../../shared/utils/phone';

// Bot kontakt ulashish orqali a'zoni Telegram'ga bog'lash
export class LinkTelegramByContactUseCase {
  constructor(private readonly members: IMemberRepository) {}

  async execute(rawPhone: string, telegramId: string): Promise<Member> {
    const phone = normalizePhone(rawPhone);
    if (!phone) throw new DomainError("Telefon raqami noto'g'ri formatda");

    const member = await this.members.findByPhone(phone);
    if (!member) {
      throw new NotFoundError(
        `Telefon ${phone} bo'yicha a'zo topilmadi. Uyushma ma'muriyatiga murojaat qiling.`
      );
    }

    if (member.telegramId && member.telegramId !== telegramId) {
      throw new DomainError(
        "Bu korxona allaqachon boshqa Telegram akkauntiga bog'langan."
      );
    }

    if (member.telegramId !== telegramId) {
      await this.members.linkTelegram(member.id, telegramId);
    }
    return { ...member, telegramId };
  }
}
