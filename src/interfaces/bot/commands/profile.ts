import { Context } from 'grammy';
import type { AppDeps } from '../../../main/deps';
import { joinNonEmpty } from '../../../shared/utils/format';

export async function handleProfile(ctx: Context, deps: AppDeps): Promise<void> {
  const telegramId = ctx.from?.id?.toString();
  const member = telegramId ? await deps.getMemberByTelegramId.execute(telegramId) : null;

  if (!member) {
    await ctx.reply(
      "Siz hali ro'yxatdan o'tmagansiz. A'zo bo'lish uchun uyushma bilan bog'laning."
    );
    return;
  }

  const matn = joinNonEmpty([
    `Korxona: ${member.companyName}`,
    `INN: ${member.inn}`,
    `Tuman: ${member.district}`,
    `Mahsulot: ${member.products.join(', ') || '—'}`,
    `Toifa: ${member.type}`,
    `Holat: ${member.status}`,
    member.phone && `Telefon: ${member.phone}`,
  ]);

  await ctx.reply(matn);
}
