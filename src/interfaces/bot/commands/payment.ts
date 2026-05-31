import { Context } from 'grammy';
import type { AppDeps } from '../../../main/deps';
import { formatSom } from '../../../shared/utils/money';

const STATUS: Record<string, string> = {
  PENDING: '⏳ Kutilmoqda',
  PAID: '✅ To\'langan',
  OVERDUE: '⚠️ Muddati o\'tgan',
  WAIVED: '— Kechirilgan',
};

export async function handlePayment(ctx: Context, deps: AppDeps): Promise<void> {
  const telegramId = ctx.from?.id?.toString();
  const member = telegramId ? await deps.getMemberByTelegramId.execute(telegramId) : null;
  if (!member) {
    await ctx.reply("To'lov uchun avval /start orqali a'zo sifatida ulaning.");
    return;
  }
  const dues = await deps.listMyDues.execute(member.id);
  if (dues.length === 0) {
    await ctx.reply("Sizga shu paytgacha badal yaratilmagan.");
    return;
  }
  const lines = [`💳 <b>${escape(member.companyName)}</b> — a'zolik badallari:`, ''];
  for (const d of dues) {
    lines.push(`▪️ ${d.year}-yil — ${formatSom(d.amount)} — ${STATUS[d.status] ?? d.status}`);
    if (d.status === 'PENDING' || d.status === 'OVERDUE') {
      lines.push(`   To'lash uchun saytga kiring: /profil`);
    }
  }
  lines.push('');
  lines.push("Onlayn to'lov sayt orqali amalga oshiriladi (Badalim sahifasi).");
  await ctx.reply(lines.join('\n'), { parse_mode: 'HTML' });
}

function escape(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
