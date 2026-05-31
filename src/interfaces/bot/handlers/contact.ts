import { Context } from 'grammy';
import type { AppDeps } from '../../../main/deps';
import { DomainError, NotFoundError } from '../../../domain/errors/DomainError';
import { mainKeyboard } from '../keyboards/main';

export async function handleContact(ctx: Context, deps: AppDeps): Promise<void> {
  const contact = ctx.message?.contact;
  const telegramId = ctx.from?.id?.toString();
  if (!contact || !telegramId) return;

  // Xavfsizlik: foydalanuvchi faqat o'z kontaktini ulashishi kerak
  if (contact.user_id && contact.user_id.toString() !== telegramId) {
    await ctx.reply("Iltimos, o'z telefon raqamingizni ulashing.");
    return;
  }

  try {
    const member = await deps.linkTelegramByContact.execute(contact.phone_number, telegramId);
    await ctx.reply(
      `✅ Muvaffaqiyatli ulandingiz!\n\nKorxona: ${member.companyName}\nINN: ${member.inn}\nTuman: ${member.district}`,
      { reply_markup: mainKeyboard }
    );
  } catch (err) {
    if (err instanceof NotFoundError || err instanceof DomainError) {
      await ctx.reply(`❌ ${err.message}`);
      return;
    }
    throw err;
  }
}
