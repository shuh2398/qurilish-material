import { Router } from 'express';
import { z } from 'zod';
import type { AppDeps } from '../../../main/deps';
import { DomainError } from '../../../domain/errors/DomainError';
import { authMiddleware, requireRole } from '../middleware/auth';

const STATUSES = ['PLANNED', 'ACTIVE', 'COMPLETED', 'CANCELLED'] as const;

const createBody = z.object({
  title: z.string().min(2),
  channel: z.string().min(2),
  budget: z.coerce.bigint().optional(),
  pq365Cover: z.boolean().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  notes: z.string().optional().nullable(),
});

function serialize<T extends { budget?: bigint | null }>(c: T) {
  return { ...c, budget: c.budget?.toString() ?? null };
}

export function marketingRouter(deps: AppDeps): Router {
  const r = Router();
  r.use(authMiddleware(deps.tokens), requireRole('ADMIN'));

  r.get('/', async (req, res, next) => {
    try {
      const status = req.query.status as (typeof STATUSES)[number] | undefined;
      const items = await deps.listCampaigns.execute({
        status: STATUSES.includes(status as (typeof STATUSES)[number]) ? status : undefined,
      });
      res.json({ count: items.length, items: items.map(serialize) });
    } catch (err) {
      next(err);
    }
  });

  r.post('/', async (req, res, next) => {
    try {
      const input = createBody.parse(req.body);
      const c = await deps.createCampaign.execute({
        ...input,
        startDate: input.startDate ? new Date(input.startDate) : undefined,
        endDate: input.endDate ? new Date(input.endDate) : undefined,
      });
      res.status(201).json({ campaign: serialize(c) });
    } catch (err) {
      if (err instanceof DomainError) return void res.status(400).json({ error: err.message });
      next(err);
    }
  });

  r.patch('/:id/status', async (req, res, next) => {
    try {
      const status = z.enum(STATUSES).parse(req.body.status);
      const c = await deps.updateCampaignStatus.execute(req.params.id, status);
      res.json({ campaign: serialize(c) });
    } catch (err) {
      next(err);
    }
  });

  return r;
}
