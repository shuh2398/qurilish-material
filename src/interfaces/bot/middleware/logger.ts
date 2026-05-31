import { Context, NextFunction } from 'grammy';
import { logger } from '../../../shared/logger';

export async function loggerMiddleware(ctx: Context, next: NextFunction): Promise<void> {
  const from = ctx.from?.id ?? 'noma\'lum';
  const text = ctx.message?.text ?? ctx.callbackQuery?.data ?? 'update';
  logger.info(`[bot] ${from}: ${text}`);
  await next();
}
