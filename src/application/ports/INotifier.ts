// Foydalanuvchiga bildirishnoma yuborish porti (Telegram, email, SMS).
export interface INotifier {
  // memberId orqali yuborish — adapter o'zi telegramId ni topadi
  notifyMember(memberId: string, text: string): Promise<{ delivered: boolean }>;
}
