import { z } from 'zod';

// Inline-izohlarni (masalan "development  # ...") tozalovchi yordamchi
const clean = (v?: string) => v?.split('#')[0].trim() || undefined;

const schema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().default(3000),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL majburiy'),
  TELEGRAM_BOT_TOKEN: z.string().min(1, 'TELEGRAM_BOT_TOKEN majburiy'),
  TELEGRAM_PROXY: z.string().optional(),
  WEBHOOK_URL: z.string().optional(),
  WEBHOOK_SECRET: z.string().optional(),
  LOG_LEVEL: z.enum(['error', 'warn', 'info', 'debug']).default('info'),
  JWT_SECRET: z.string().min(16, 'JWT_SECRET kamida 16 belgi bo\'lishi kerak'),
  ADMIN_USERNAME: z.string().default('admin'),
  ADMIN_PASSWORD: z.string().min(4).default('qqmiq2026'),
  // Badal stavkalari (so'm)
  DUE_TYPE_A: z.coerce.number().default(5_000_000),
  DUE_TYPE_B: z.coerce.number().default(2_000_000),
  DUE_TYPE_V: z.coerce.number().default(500_000),
});

const parsed = schema.safeParse({
  NODE_ENV: clean(process.env.NODE_ENV),
  PORT: clean(process.env.PORT),
  DATABASE_URL: process.env.DATABASE_URL,
  TELEGRAM_BOT_TOKEN: process.env.TELEGRAM_BOT_TOKEN,
  TELEGRAM_PROXY: clean(process.env.TELEGRAM_PROXY),
  WEBHOOK_URL: clean(process.env.WEBHOOK_URL),
  WEBHOOK_SECRET: clean(process.env.WEBHOOK_SECRET),
  LOG_LEVEL: clean(process.env.LOG_LEVEL),
  JWT_SECRET: process.env.JWT_SECRET,
  ADMIN_USERNAME: clean(process.env.ADMIN_USERNAME),
  ADMIN_PASSWORD: clean(process.env.ADMIN_PASSWORD),
  DUE_TYPE_A: clean(process.env.DUE_TYPE_A),
  DUE_TYPE_B: clean(process.env.DUE_TYPE_B),
  DUE_TYPE_V: clean(process.env.DUE_TYPE_V),
});

if (!parsed.success) {
  const msg = parsed.error.issues.map((i) => `  ${i.path.join('.')}: ${i.message}`).join('\n');
  throw new Error(`Muhit o'zgaruvchilari noto'g'ri:\n${msg}`);
}

export type Env = z.infer<typeof schema>;
export const env: Env = parsed.data;
