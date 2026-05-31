import { Context, InlineKeyboard } from 'grammy';
import type { AppDeps } from '../../../main/deps';
import { issueDraftStore } from '../state/issueDraftStore';

const STATUS_EMOJI: Record<string, string> = {
  OPEN: '🟢',
  IN_REVIEW: '🟡',
  ESCALATED: '🟠',
  RESOLVED: '✅',
  REJECTED: '⚫',
};
const PRI_EMOJI: Record<string, string> = {
  LOW: '⚪',
  MEDIUM: '🔵',
  HIGH: '🟠',
  CRITICAL: '🔴',
};

// /muammolar — ochiq muammolar ro'yxati
export async function handleIssues(ctx: Context, deps: AppDeps): Promise<void> {
  const telegramId = ctx.from?.id?.toString();
  const member = telegramId ? await deps.getMemberByTelegramId.execute(telegramId) : null;

  const items = (await deps.listIssues.execute({ status: 'OPEN' }, member?.id)).slice(0, 10);
  if (items.length === 0) {
    await ctx.reply('Hozircha ochiq muammolar yo\'q.\n\nYangi muammo yuborish: /muammo');
    return;
  }

  await ctx.reply(`📣 Ochiq muammolar (${items.length}):`);
  for (const i of items) {
    const head = `${STATUS_EMOJI[i.status] ?? ''} ${PRI_EMOJI[i.priority] ?? ''} <b>${escape(i.title)}</b>`;
    const body =
      `\nKategoriya: ${i.category}` +
      (i.memberName ? `\nKim: ${escape(i.memberName)}` : '') +
      `\n\n${escape(i.description.slice(0, 300))}` +
      `\n\n👥 Qo'llab-quvvatlash: ${i.votesCount}`;
    const kb = new InlineKeyboard();
    let hasButton = false;
    if (member && !i.myUpvote && i.memberId !== member.id) {
      kb.text("👍 Men ham", `issue:upvote:${i.id}`);
      hasButton = true;
    } else if (i.myUpvote) {
      kb.text("✓ Ovoz berdingiz", `issue:noop`);
      hasButton = true;
    }
    await ctx.reply(head + body, {
      parse_mode: 'HTML',
      reply_markup: hasButton ? kb : undefined,
    });
  }

  if (!member) {
    await ctx.reply("ℹ️ Ovoz berish/muammo yuborish uchun /start orqali telefon raqamingizni ulashing.");
  }
}

// /muammo — yangi muammo yuborish (konversatsiya boshlanadi)
export async function handleNewIssue(ctx: Context, deps: AppDeps): Promise<void> {
  const telegramId = ctx.from?.id?.toString();
  const member = telegramId ? await deps.getMemberByTelegramId.execute(telegramId) : null;
  if (!member) {
    await ctx.reply("Avval /start orqali a'zo sifatida ulaning.");
    return;
  }
  const chatId = ctx.chat?.id;
  if (!chatId) return;

  issueDraftStore.set(chatId, { step: 'AWAIT_CATEGORY', startedAt: Date.now() });

  const kb = new InlineKeyboard()
    .text('Gaz', 'issue:cat:GAZ').text('Kredit', 'issue:cat:KREDIT').row()
    .text('Bojxona', 'issue:cat:BOJXONA').text('Logistika', 'issue:cat:LOGISTIKA').row()
    .text('Sertifikat', 'issue:cat:SERTIFIKAT').text('Soliq', 'issue:cat:SOLIQ').row()
    .text('Xom ashyo', 'issue:cat:XOMASHYO').text('Boshqa', 'issue:cat:BOSHQA').row()
    .text('❌ Bekor qilish', 'issue:cancel');

  await ctx.reply("🆕 Yangi muammo.\n\n1-qadam: kategoriya tanlang:", { reply_markup: kb });
}

function escape(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
