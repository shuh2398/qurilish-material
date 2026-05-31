import { Context, InlineKeyboard } from 'grammy';
import type { AppDeps } from '../../../main/deps';
import { DomainError, NotFoundError } from '../../../domain/errors/DomainError';

// "meeting:<id>" — yig'ilish tafsilotini ko'rsatish
export async function handleMeetingOpen(ctx: Context, deps: AppDeps): Promise<void> {
  await ctx.answerCallbackQuery();
  const data = ctx.callbackQuery?.data ?? '';
  const meetingId = data.slice('meeting:'.length);
  const telegramId = ctx.from?.id?.toString();
  const member = telegramId ? await deps.getMemberByTelegramId.execute(telegramId) : null;

  try {
    const { meeting, resolutions } = await deps.getMeetingDetails.execute(
      meetingId,
      member?.id
    );

    const head = [
      `📋 ${meeting.title}`,
      `${meeting.type} · ${new Date(meeting.scheduledAt).toLocaleString('uz-UZ')}`,
      `Holat: ${meeting.status}` + (meeting.quorum ? ` · Kvorum: ${meeting.quorum}` : ''),
      meeting.agenda ? `\n${meeting.agenda}` : '',
      '',
      'Rezolyutsiyalar:',
    ].filter(Boolean).join('\n');

    if (!member) {
      await ctx.reply(
        head +
          "\n\n⚠️ Siz a'zo sifatida ulanmagansiz. Ovoz berish uchun /start orqali telefon raqamingizni ulashing."
      );
      return;
    }

    for (const r of resolutions) {
      const tally = `[ ✅ ${r.tally.for} · ❌ ${r.tally.against} · ⚪️ ${r.tally.abstain} ]`;
      const text = `▪️ ${r.text}\n${tally}` +
        (r.myVote ? `\nSizning ovozingiz: ${r.myVote.choice}` : '');
      const kb = new InlineKeyboard();
      if (!r.myVote) {
        kb.text('✅ Yoqlayman', `vote:${meetingId}:${r.id}:FOR`)
          .text('❌ Qarshiman', `vote:${meetingId}:${r.id}:AGAINST`)
          .text('⚪️ Betaraf', `vote:${meetingId}:${r.id}:ABSTAIN`);
      }
      await ctx.reply(text, r.myVote ? undefined : { reply_markup: kb });
    }
  } catch (err) {
    if (err instanceof NotFoundError) {
      await ctx.reply(`❌ ${err.message}`);
      return;
    }
    throw err;
  }
}

// "vote:<meetingId>:<resolutionId>:<choice>" — ovoz berish
export async function handleVote(ctx: Context, deps: AppDeps): Promise<void> {
  const data = ctx.callbackQuery?.data ?? '';
  const parts = data.split(':');
  if (parts.length !== 4) {
    await ctx.answerCallbackQuery({ text: "Noto'g'ri so'rov", show_alert: true });
    return;
  }
  const [, meetingId, resolutionId, choice] = parts;

  const telegramId = ctx.from?.id?.toString();
  const member = telegramId ? await deps.getMemberByTelegramId.execute(telegramId) : null;
  if (!member) {
    await ctx.answerCallbackQuery({
      text: "Avval a'zo sifatida ulaning (/start)",
      show_alert: true,
    });
    return;
  }

  try {
    await deps.castVote.execute({
      meetingId,
      resolutionId,
      memberId: member.id,
      choice: choice as 'FOR' | 'AGAINST' | 'ABSTAIN',
    });
    await ctx.answerCallbackQuery({ text: `✅ Ovozingiz qabul qilindi: ${choice}` });
    // Tugmalarni olib tashlash — qayta ovoz berib bo'lmaydi
    if (ctx.callbackQuery?.message) {
      const oldText = (ctx.callbackQuery.message as { text?: string }).text ?? '';
      await ctx.editMessageText(`${oldText}\n\n✓ Sizning ovozingiz: ${choice}`);
    }
  } catch (err) {
    const msg = err instanceof DomainError || err instanceof NotFoundError ? err.message : 'Xato';
    await ctx.answerCallbackQuery({ text: `❌ ${msg}`, show_alert: true });
  }
}
