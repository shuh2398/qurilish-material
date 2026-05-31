import { Context } from 'grammy';

const HELP_TEXT = [
  'QQMIQ bot buyruqlari:',
  '',
  '/start — boshlash va asosiy menyu',
  '/profil — korxona profilingiz',
  "/tolov — a'zolik badali holati",
  "/yigilishlar — faol yig'ilishlar va ovoz berish",
  '/muammolar — ochiq muammolar ro\'yxati',
  '/muammo — yangi muammo yuborish',
  '/xaridlar — faol ulgurji xaridlar',
  '/yordam — ushbu yordam',
  '',
  "Savollar uchun uyushma ma'muriyatiga murojaat qiling.",
].join('\n');

export async function handleHelp(ctx: Context): Promise<void> {
  await ctx.reply(HELP_TEXT);
}
