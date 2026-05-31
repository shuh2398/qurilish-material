import { Context } from 'grammy';
import type { AppDeps } from '../../../main/deps';
import { DomainError, NotFoundError } from '../../../domain/errors/DomainError';
import { issueDraftStore } from '../state/issueDraftStore';
import type { IssueCategory } from '../../../domain/entities/Issue';

// "issue:upvote:<id>"
export async function handleIssueUpvote(ctx: Context, deps: AppDeps): Promise<void> {
  const data = ctx.callbackQuery?.data ?? '';
  const issueId = data.slice('issue:upvote:'.length);
  const telegramId = ctx.from?.id?.toString();
  const member = telegramId ? await deps.getMemberByTelegramId.execute(telegramId) : null;
  if (!member) {
    await ctx.answerCallbackQuery({ text: 'Avval /start orqali ulaning', show_alert: true });
    return;
  }
  try {
    const r = await deps.upvoteIssue.execute(issueId, member.id);
    await ctx.answerCallbackQuery({ text: `✓ Ovozingiz qabul qilindi (${r.votesCount})` });
    if (ctx.callbackQuery?.message) {
      const oldText = (ctx.callbackQuery.message as { text?: string }).text ?? '';
      const updated = oldText.replace(/👥 Qo'llab-quvvatlash: \d+/, `👥 Qo'llab-quvvatlash: ${r.votesCount}`);
      await ctx.editMessageText(`${updated}\n\n✓ Sizning ovozingiz qabul qilindi`);
    }
  } catch (err) {
    const msg = err instanceof DomainError || err instanceof NotFoundError ? err.message : 'Xato';
    await ctx.answerCallbackQuery({ text: `❌ ${msg}`, show_alert: true });
  }
}

// "issue:cat:<X>" — kategoriya tanlash
export async function handleIssueCategory(ctx: Context): Promise<void> {
  const data = ctx.callbackQuery?.data ?? '';
  const cat = data.slice('issue:cat:'.length) as IssueCategory;
  const chatId = ctx.chat?.id;
  if (!chatId) return void (await ctx.answerCallbackQuery());
  const draft = issueDraftStore.get(chatId);
  if (!draft) {
    await ctx.answerCallbackQuery({ text: 'Sessiya tugagan, /muammo qayta boshlang', show_alert: true });
    return;
  }
  draft.category = cat;
  draft.step = 'AWAIT_TITLE';
  issueDraftStore.set(chatId, draft);
  await ctx.answerCallbackQuery({ text: `Kategoriya: ${cat}` });
  await ctx.editMessageReplyMarkup({ reply_markup: undefined });
  await ctx.reply('2-qadam: muammo sarlavhasini yozing (kamida 5 belgi):');
}

// "issue:cancel" — bekor qilish
export async function handleIssueCancel(ctx: Context): Promise<void> {
  const chatId = ctx.chat?.id;
  if (chatId) issueDraftStore.clear(chatId);
  await ctx.answerCallbackQuery({ text: 'Bekor qilindi' });
  await ctx.editMessageReplyMarkup({ reply_markup: undefined });
  await ctx.reply('Muammo yuborish bekor qilindi.');
}

// "issue:noop" — allaqachon ovoz berilgan
export async function handleIssueNoop(ctx: Context): Promise<void> {
  await ctx.answerCallbackQuery({ text: 'Siz bu muammoga allaqachon ovoz bergansiz' });
}
