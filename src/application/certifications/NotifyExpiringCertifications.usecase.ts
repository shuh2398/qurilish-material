import type { ICertificationRepository } from '../../domain/repositories/ICertificationRepository';
import type { INotifier } from '../ports/INotifier';
import { daysUntilExpiry } from '../../domain/entities/Certification';

export interface NotifyResult {
  scanned: number;
  notified: number;
}

// Muddati yaqin ACTIVE sertifikatlar uchun Telegram'ga bildirishnoma yuboradi.
// Bir marta yuboriladi (alertSent=true). Cron tomonidan davriy chaqiriladi.
export class NotifyExpiringCertificationsUseCase {
  constructor(
    private readonly certs: ICertificationRepository,
    private readonly notifier: INotifier,
    private readonly daysAhead: number
  ) {}

  async execute(): Promise<NotifyResult> {
    const expiring = await this.certs.findExpiringSoon(this.daysAhead);
    let notified = 0;
    for (const c of expiring) {
      const days = daysUntilExpiry(c);
      const text =
        `⚠️ Sertifikat muddati yaqin\n\n` +
        `${c.type} № ${c.number}\n` +
        `Mahsulot: ${c.product}\n` +
        `Tugaydi: ${c.expiresAt.toISOString().slice(0, 10)} (${days} kun qoldi)\n` +
        `Bergan: ${c.issuedBy}\n\n` +
        `Iltimos, yangilash bo'yicha chora ko'ring.`;
      const r = await this.notifier.notifyMember(c.memberId, text);
      // alertSent ni yangilash — qayta yubormaslik uchun
      await this.certs.update(c.id, { alertSent: true });
      if (r.delivered) notified++;
    }
    return { scanned: expiring.length, notified };
  }
}
