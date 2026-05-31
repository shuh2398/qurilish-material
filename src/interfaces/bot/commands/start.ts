import { Context } from 'grammy';
import type { AppDeps } from '../../../main/deps';
import { mainKeyboard, contactKeyboard } from '../keyboards/main';

export async function handleStart(ctx: Context, deps: AppDeps): Promise<void> {
  const telegramId = ctx.from?.id?.toString();
  const member = telegramId ? await deps.getMemberByTelegramId.execute(telegramId) : null;

  if (member) {
    await ctx.reply(
      `Assalomu alaykum, ${member.companyName}!\n\nQuyidagi tugmalardan foydalaning.`,
      { reply_markup: mainKeyboard }
    );
    return;
  }

  await ctx.reply(
    'Assalomu alaykum! QQMIQ — Qashqadaryo qurilish materiallari uyushmasi botiga xush kelibsiz.\n\n' +
      "Botdan to'liq foydalanish uchun avval telefon raqamingizni ulashing — biz uni " +
      "bazadagi korxonangiz bilan solishtiramiz va akkauntingizni avtomatik bog'laymiz.",
    { reply_markup: contactKeyboard }
  );
}
