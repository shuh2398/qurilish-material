import { Agent } from 'https';
import { Bot } from 'grammy';
// CommonJS require: bu paketlar "exports" map ishlatadi, joriy moduleResolution bilan
// ES import hal qilolmaydi.
const { SocksProxyAgent } = require('socks-proxy-agent');
const { HttpsProxyAgent } = require('https-proxy-agent');
import { env } from '../../infrastructure/config/env';
import { logger } from '../../shared/logger';
import type { AppDeps } from '../../main/deps';
import { handleStart } from './commands/start';
import { handleProfile } from './commands/profile';
import { handlePayment } from './commands/payment';
import { handleHelp } from './commands/help';
import { handleMeetings } from './commands/meetings';
import { handleIssues, handleNewIssue } from './commands/issues';
import { handleProcurement } from './commands/procurement';
import { handleContact } from './handlers/contact';
import { handleProcurementOpen, handleProcurementJoin, makeProcurementTextHandler } from './handlers/procurementCallbacks';
import { handleMeetingOpen, handleVote } from './handlers/meetingCallbacks';
import {
  handleIssueUpvote,
  handleIssueCategory,
  handleIssueCancel,
  handleIssueNoop,
} from './handlers/issueCallbacks';
import { makeIssueTextHandler } from './handlers/issueText';
import { authMiddleware } from './middleware/auth';
import { rateLimitMiddleware } from './middleware/rateLimit';
import { loggerMiddleware } from './middleware/logger';

// Telegram bloklangan tarmoqda proksi orqali ulanish (TELEGRAM_PROXY).
function buildProxyAgent(): Agent | undefined {
  const url = env.TELEGRAM_PROXY?.trim();
  if (!url) return undefined;
  if (url.startsWith('socks')) return new SocksProxyAgent(url);
  if (url.startsWith('http')) return new HttpsProxyAgent(url);
  throw new Error(`TELEGRAM_PROXY noto'g'ri format: ${url}`);
}

export function createBot(deps: AppDeps): Bot {
  const proxyAgent = buildProxyAgent();
  if (proxyAgent) logger.info(`Bot proksi orqali ulanmoqda: ${env.TELEGRAM_PROXY}`);

  const bot = new Bot(env.TELEGRAM_BOT_TOKEN, {
    client: proxyAgent ? { baseFetchConfig: { agent: proxyAgent } } : undefined,
  });

  bot.use(loggerMiddleware);
  bot.use(rateLimitMiddleware);
  bot.use(authMiddleware);

  bot.command('start', (ctx) => handleStart(ctx, deps));
  bot.command('profil', (ctx) => handleProfile(ctx, deps));
  bot.command('tolov', (ctx) => handlePayment(ctx, deps));
  bot.command('yigilishlar', (ctx) => handleMeetings(ctx, deps));
  bot.command('muammolar', (ctx) => handleIssues(ctx, deps));
  bot.command('muammo', (ctx) => handleNewIssue(ctx, deps));
  bot.command('xaridlar', (ctx) => handleProcurement(ctx, deps));
  bot.command('yordam', (ctx) => handleHelp(ctx));

  bot.hears('Profil', (ctx) => handleProfile(ctx, deps));
  bot.hears("To'lov", (ctx) => handlePayment(ctx, deps));
  bot.hears("Yig'ilishlar", (ctx) => handleMeetings(ctx, deps));
  bot.hears('Muammolar', (ctx) => handleIssues(ctx, deps));
  bot.hears('Xaridlar', (ctx) => handleProcurement(ctx, deps));
  bot.hears('Yordam', (ctx) => handleHelp(ctx));

  // Kontakt ulashish — ro'yxatdan o'tish
  bot.on('message:contact', (ctx) => handleContact(ctx, deps));

  // Issue draft konversatsiyasi (text)
  bot.on('message:text', makeIssueTextHandler(deps));
  // Xarid miqdori (matn) konversatsiyasi
  bot.on('message:text', makeProcurementTextHandler(deps));

  // Inline tugmalar — yig'ilish va ovoz
  bot.callbackQuery(/^meeting:/, (ctx) => handleMeetingOpen(ctx, deps));
  bot.callbackQuery(/^vote:/, (ctx) => handleVote(ctx, deps));

  // Inline tugmalar — muammolar
  bot.callbackQuery(/^issue:upvote:/, (ctx) => handleIssueUpvote(ctx, deps));
  bot.callbackQuery(/^issue:cat:/, (ctx) => handleIssueCategory(ctx));
  bot.callbackQuery(/^issue:cancel$/, (ctx) => handleIssueCancel(ctx));
  bot.callbackQuery(/^issue:noop$/, (ctx) => handleIssueNoop(ctx));

  // Inline tugmalar — xaridlar
  bot.callbackQuery(/^proc:open:/, (ctx) => handleProcurementOpen(ctx, deps));
  bot.callbackQuery(/^proc:join:/, (ctx) => handleProcurementJoin(ctx, deps));

  bot.catch((err) => logger.error(`Bot xatosi: ${err}`));

  return bot;
}
