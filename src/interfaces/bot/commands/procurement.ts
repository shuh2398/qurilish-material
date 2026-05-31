import { Context, InlineKeyboard } from 'grammy';
import type { AppDeps } from '../../../main/deps';

// /xaridlar — faol xaridlar ro'yxati + qo'shilish tugmasi
export async function handleProcurement(ctx: Context, deps: AppDeps): Promise<void> {
  const items = (await deps.listProcurements.execute({ activeOnly: true })).slice(0, 10);
  if (items.length === 0) {
    await ctx.reply("Hozircha faol ulgurji xaridlar yo'q.");
    return;
  }
  await ctx.reply(`🛒 Faol ulgurji xaridlar (${items.length}):`);
  for (const p of items) {
    const head = `<b>${escape(p.title)}</b>`;
    const body =
      `\nMaterial: ${escape(p.material)}` +
      `\nO'lchov: ${escape(p.unit)} · Min: ${p.minQuantity}` +
      `\nMuddat: ${new Date(p.deadline).toLocaleDateString('uz-UZ')}` +
      `\nHolat: ${p.status}`;
    const kb = new InlineKeyboard();
    if (p.status === 'COLLECTING') {
      kb.text("✋ Qo'shilish", `proc:join:${p.id}`);
    }
    kb.text("📖 Batafsil", `proc:open:${p.id}`);
    await ctx.reply(head + body, { parse_mode: 'HTML', reply_markup: kb });
  }
}

function escape(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
