import { Router } from 'express';
import { z } from 'zod';
import type { AppDeps } from '../../../main/deps';
import { DomainError, NotFoundError } from '../../../domain/errors/DomainError';
import { authMiddleware, requireRole } from '../middleware/auth';

const STATUSES = ['COLLECTING', 'CONFIRMED', 'CUSTOMS', 'SHIPPED', 'DELIVERED', 'CANCELLED'] as const;

const createBody = z.object({
  destination: z.string().min(2),
  product: z.string().min(2),
  totalVolume: z.number().positive(),
  unit: z.string().min(1),
  departureDate: z.string().optional(),
  notes: z.string().optional().nullable(),
});
const joinBody = z.object({ quantity: z.number().positive(), pricePerUnit: z.coerce.bigint().optional() });

function serializeItem<T extends { pricePerUnit?: bigint | null }>(i: T) {
  return { ...i, pricePerUnit: i.pricePerUnit?.toString() ?? null };
}

export function exportRouter(deps: AppDeps): Router {
  const r = Router();

  // GET public
  r.get('/', async (_req, res, next) => {
    try {
      const items = await deps.listExportOrders.execute();
      res.json({ count: items.length, items });
    } catch (err) {
      next(err);
    }
  });

  r.get('/:id', async (req, res, next) => {
    try {
      const d = await deps.getExportDetail.execute(req.params.id);
      res.json({ order: d.order, items: d.items.map(serializeItem), totalCollected: d.totalCollected });
    } catch (err) {
      if (err instanceof NotFoundError) return void res.status(404).json({ error: err.message });
      next(err);
    }
  });

  // POST /api/export/:id/join — a'zo
  r.post('/:id/join', authMiddleware(deps.tokens), requireRole('MEMBER'), async (req, res, next) => {
    try {
      const { quantity, pricePerUnit } = joinBody.parse(req.body);
      await deps.joinExportOrder.execute(req.params.id, req.user!.sub, quantity, pricePerUnit ?? null);
      res.status(204).end();
    } catch (err) {
      if (err instanceof NotFoundError) return void res.status(404).json({ error: err.message });
      if (err instanceof DomainError) return void res.status(400).json({ error: err.message });
      next(err);
    }
  });

  return r;
}

export function adminExportRouter(deps: AppDeps): Router {
  const r = Router();
  r.use(authMiddleware(deps.tokens), requireRole('ADMIN'));

  r.post('/', async (req, res, next) => {
    try {
      const input = createBody.parse(req.body);
      const o = await deps.createExportOrder.execute({
        ...input,
        departureDate: input.departureDate ? new Date(input.departureDate) : undefined,
      });
      res.status(201).json({ order: o });
    } catch (err) {
      if (err instanceof DomainError) return void res.status(400).json({ error: err.message });
      next(err);
    }
  });

  r.patch('/:id/status', async (req, res, next) => {
    try {
      const status = z.enum(STATUSES).parse(req.body.status);
      const o = await deps.updateExportStatus.execute(req.params.id, status);
      res.json({ order: o });
    } catch (err) {
      next(err);
    }
  });

  return r;
}
