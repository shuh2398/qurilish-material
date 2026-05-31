import { Context, NextFunction } from 'grammy';

const lastSeen = new Map<number, number>();
const MIN_INTERVAL_MS = 1000;

export async function rateLimitMiddleware(ctx: Context, next: NextFunction): Promise<void> {
  const userId = ctx.from?.id;
  if (userId !== undefined) {
    const now = Date.now();
    const prev = lastSeen.get(userId) ?? 0;
    if (now - prev < MIN_INTERVAL_MS) return;
    lastSeen.set(userId, now);
  }
  await next();
}
