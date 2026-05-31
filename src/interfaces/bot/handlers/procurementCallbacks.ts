import { Context } from 'grammy';
import type { AppDeps } from '../../../main/deps';
import { DomainError, NotFoundError } from '../../../domain/errors/DomainError';
import { procDraftStore } from '../state/procurementDraftStore';

// "proc:open:<id>" — xarid tafsiloti
export async function handleProcurementOpen(ctx: Context, deps: AppDeps): Promise<void> {
  await ctx.answerCallbackQuery();
  const data = ctx.callbackQuery?.data ?? '';
  const id = data.slice('proc:open:'.length);
  try {
    const d = await deps.getProcurementDetail.execute(id);
    const lines = [
      `<b>${escape(d.request.title)}</b>`,
      `Material: ${escape(d.request.material)} (${escape(d.request.unit)})`,
      `Min miqdor: ${d.request.minQuantity}`,
      `Jami yig'ilgan: <b>${d.totalRequested}</b>`,
      `A'zo qo'shilgan: ${d.orders.length}`,
      `Yetkazuvchi takliflari: ${d.offers.length}`,
      `Holat: ${d.request.status}`,
      d.request.notes ? `\n${escape(d.request.notes)}` : '',
    ].filter(Boolean).join('\n');
    await ctx.reply(lines, { parse_mode: 'HTML' });

    if (d.offers.length > 0) {
      const offerLines = d.offers
        .sort((a, b) => Number(a.pricePerUnit - b.pricePerUnit))
        .slice(0, 5)
        .map(
          (o, i) =>
            `${i + 1}. ${escape(o.supplierName)}: ${o.pricePerUnit.toString()} so'm × ${o.totalQuantity} · ${o.deliveryDays} kun${
              o.isSelected ? ' ✅ TANLANGAN' : ''
            }`
        );
      await ctx.reply('💼 Takliflar (arzonidan):\n' + offerLines.join('\n'));
    }
  } catch (err) {
    if (err instanceof NotFoundError) {
      await ctx.reply(`❌ ${err.message}`);
      return;
    }
    throw err;
  }
}

// "proc:join:<id>" — miqdor so'rash
export async function handleProcurementJoin(ctx: Context, deps: AppDeps): Promise<void> {
  const data = ctx.callbackQuery?.data ?? '';
  const requestId = data.slice('proc:join:'.length);
  const telegramId = ctx.from?.id?.toString();
  const member = telegramId ? await deps.getMemberByTelegramId.execute(telegramId) : null;
  const chatId = ctx.chat?.id;
  if (!member) {
    await ctx.answerCallbackQuery({ text: "Avval /start orqali ulaning", show_alert: true });
    return;
  }
  if (!chatId) return void (await ctx.answerCallbackQuery());

  procDraftStore.set(chatId, { step: 'AWAIT_QUANTITY', requestId, startedAt: Date.now() });
  await ctx.answerCallbackQuery();
  await ctx.reply("Qo'shmoqchi bo'lgan miqdorni yozing (raqam, masalan: 50):");
}

// Matn handler — draft AWAIT_QUANTITY bo'lsa, miqdor qabul qiladi
export function makeProcurementTextHandler(deps: AppDeps) {
  return async (ctx: Context, next: () => Promise<void>): Promise<void> => {
    const chatId = ctx.chat?.id;
    const text = ctx.message?.text?.trim();
    if (!chatId || !text) return next();
    if (text.startsWith('/')) return next();

    const draft = procDraftStore.get(chatId);
    if (!draft || draft.step !== 'AWAIT_QUANTITY') return next();

    const quantity = parseFloat(text.replace(',', '.'));
    if (!Number.isFinite(quantity) || quantity <= 0) {
      await ctx.reply("Iltimos, musbat raqam yozing (masalan: 50).");
      return;
    }

    const telegramId = ctx.from?.id?.toString();
    const member = telegramId ? await deps.getMemberByTelegramId.execute(telegramId) : null;
    if (!member) {
      procDraftStore.clear(chatId);
      await ctx.reply("Avval /start orqali ulaning.");
      return;
    }
    try {
      const order = await deps.joinProcurement.execute(draft.requestId, member.id, quantity);
      procDraftStore.clear(chatId);
      await ctx.reply(`✅ Qo'shildingiz! Miqdor: ${order.quantity}. Tasdiqlash admin tomonidan amalga oshiriladi.`);
    } catch (err) {
      const msg = err instanceof DomainError || err instanceof NotFoundError ? err.message : 'Xato';
      await ctx.reply(`❌ ${msg}`);
    }
  };
}

function escape(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
