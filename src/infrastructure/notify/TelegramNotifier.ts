import type { Api } from 'grammy';
import type { INotifier } from '../../application/ports/INotifier';
import type { IMemberRepository } from '../../domain/repositories/IMemberRepository';
import { logger } from '../../shared/logger';

// Telegram bot Api orqali bildirishnoma yuboradi.
// memberId → Member.telegramId → sendMessage.
export class TelegramNotifier implements INotifier {
  constructor(
    private readonly api: Api,
    private readonly members: IMemberRepository
  ) {}

  async notifyMember(memberId: string, text: string): Promise<{ delivered: boolean }> {
    const member = await this.members.findById(memberId);
    if (!member?.telegramId) return { delivered: false };
    try {
      await this.api.sendMessage(Number(member.telegramId), text);
      return { delivered: true };
    } catch (err) {
      logger.error(`Bildirishnoma yuborilmadi (member=${memberId}): ${err}`);
      return { delivered: false };
    }
  }
}
