import { Router } from 'express';
import { z } from 'zod';
import type { AppDeps } from '../../../main/deps';
import { DomainError } from '../../../domain/errors/DomainError';
import { authMiddleware, requireRole } from '../middleware/auth';

const createBody = z.object({
  category: z.string().min(1),
  title: z.string().min(2),
  amount: z.coerce.bigint(),
  direction: z.enum(['INCOME', 'OUTCOME']),
  source: z.string().optional().nullable(),
  documentUrl: z.string().optional().nullable(),
  spentAt: z.string(),
});

function serialize<T extends { amount: bigint }>(e: T) {
  return { ...e, amount: e.amount.toString() };
}

// Ommaviy ravishda kirim/chiqim ko'rinadi (shaffoflik)
export function publicFinanceRouter(deps: AppDeps): Router {
  const r = Router();

  r.get('/expenses', async (_req, res, next) => {
    try {
      const items = await deps.listExpenses.execute();
      res.json({ count: items.length, items: items.map(serialize) });
    } catch (err) {
      next(err);
    }
  });

  r.get('/summary', async (_req, res, next) => {
    try {
      const s = await deps.expenseSummary.execute();
      res.json({
        totalIncome: s.totalIncome.toString(),
        totalOutcome: s.totalOutcome.toString(),
        balance: s.balance.toString(),
        byCategory: s.byCategory.map((b) => ({ ...b, amount: b.amount.toString() })),
      });
    } catch (err) {
      next(err);
    }
  });

  return r;
}

export function adminFinanceRouter(deps: AppDeps): Router {
  const r = Router();
  r.use(authMiddleware(deps.tokens), requireRole('ADMIN'));

  r.post('/expenses', async (req, res, next) => {
    try {
      const input = createBody.parse(req.body);
      const e = await deps.createExpense.execute({
        ...input,
        spentAt: new Date(input.spentAt),
        approvedBy: req.user!.sub,
      });
      res.status(201).json({ expense: serialize(e) });
    } catch (err) {
      if (err instanceof DomainError) return void res.status(400).json({ error: err.message });
      next(err);
    }
  });

  return r;
}
