import { Context, InlineKeyboard } from 'grammy';
import type { AppDeps } from '../../../main/deps';

// /yigilishlar — faol yig'ilishlarni ko'rsatib, har biriga "Ochish" tugmasi
export async function handleMeetings(ctx: Context, deps: AppDeps): Promise<void> {
  const meetings = await deps.listMeetings.execute(true);
  if (meetings.length === 0) {
    await ctx.reply("Hozircha faol yig'ilishlar yo'q.");
    return;
  }
  const lines = [`📋 Faol yig'ilishlar (${meetings.length}):`, ''];
  const kb = new InlineKeyboard();
  for (const m of meetings) {
    const when = new Date(m.scheduledAt).toLocaleString('uz-UZ');
    lines.push(`• ${m.title}\n   ${m.type} · ${when} · ${m.status}`);
    kb.text(`📖 ${m.title.slice(0, 30)}`, `meeting:${m.id}`).row();
  }
  await ctx.reply(lines.join('\n'), { reply_markup: kb });
}
