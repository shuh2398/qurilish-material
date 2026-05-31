import { Context, NextFunction } from 'grammy';

// Minimal auth: hozircha barcha foydalanuvchilarni o'tkazadi.
// Faza 1'da: telegramId bo'yicha Member topib, ctx ga biriktiriladi.
export async function authMiddleware(_ctx: Context, next: NextFunction): Promise<void> {
  await next();
}
