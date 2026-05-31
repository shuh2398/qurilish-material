import { Context, NextFunction } from 'grammy';
import type { AppDeps } from '../../../main/deps';
import { DomainError } from '../../../domain/errors/DomainError';
import { issueDraftStore } from '../state/issueDraftStore';

// Text xabarlarini issue draft holatlari bo'yicha qayta ishlash;
// agar draft yo'q yoki step mos kelmasa — keyingi handler'ga o'tkazadi.
export function makeIssueTextHandler(deps: AppDeps) {
  return async (ctx: Context, next: NextFunction): Promise<void> => {
    const chatId = ctx.chat?.id;
    const text = ctx.message?.text?.trim();
    if (!chatId || !text) return next();

    // Buyruq yoki tugma matni bo'lsa — chetda qoldiramiz
    if (text.startsWith('/') || ['Profil', "To'lov", "Yig'ilishlar", 'Yordam', 'Muammolar'].includes(text)) {
      return next();
    }

    const draft = issueDraftStore.get(chatId);
    if (!draft) return next();

    if (draft.step === 'AWAIT_TITLE') {
      if (text.length < 5) {
        await ctx.reply('Sarlavha kamida 5 belgi bo\'lishi kerak. Qayta yozing yoki /muammo bekor.');
        return;
      }
      draft.title = text;
      draft.step = 'AWAIT_DESCRIPTION';
      issueDraftStore.set(chatId, draft);
      await ctx.reply('3-qadam: muammo tavsifini yozing (kamida 10 belgi):');
      return;
    }

    if (draft.step === 'AWAIT_DESCRIPTION') {
      if (text.length < 10) {
        await ctx.reply('Tavsif kamida 10 belgi bo\'lishi kerak. Qayta yozing.');
        return;
      }
      // Jo'natish
      const telegramId = ctx.from?.id?.toString();
      const member = telegramId ? await deps.getMemberByTelegramId.execute(telegramId) : null;
      if (!member) {
        issueDraftStore.clear(chatId);
        await ctx.reply("Avval a'zo sifatida ulaning (/start).");
        return;
      }
      try {
        const issue = await deps.createIssue.execute({
          memberId: member.id,
          category: draft.category!,
          title: draft.title!,
          description: text,
        });
        issueDraftStore.clear(chatId);
        await ctx.reply(
          `✅ Muammo qabul qilindi!\n\n📋 ${issue.title}\nKategoriya: ${issue.category}\n` +
            `Holat: ${issue.status}\n\nBoshqa a'zolarning qo'llab-quvvatlashi /muammolar da ko'rinadi.`
        );
      } catch (err) {
        const msg = err instanceof DomainError ? err.message : 'Saqlashda xato';
        await ctx.reply(`❌ ${msg}`);
      }
      return;
    }

    return next();
  };
}
