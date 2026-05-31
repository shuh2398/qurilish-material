import { Router } from 'express';
import { z } from 'zod';
import type { AppDeps } from '../../../main/deps';
import { DomainError, NotFoundError } from '../../../domain/errors/DomainError';
import { authMiddleware, requireRole } from '../middleware/auth';

const STATUSES = ['PLANNING', 'TENDERING', 'ACTIVE', 'COMPLETED', 'CANCELLED'] as const;

const createBody = z.object({
  title: z.string().min(3),
  customer: z.string().optional().nullable(),
  totalValue: z.coerce.bigint().optional(),
  deadline: z.string().optional(),
  description: z.string().optional().nullable(),
});

const participantBody = z.object({
  memberId: z.string(),
  role: z.string().min(1),
  sharePct: z.number().min(0).max(100).optional().nullable(),
  amount: z.coerce.bigint().optional(),
});

function serializeProject<T extends { totalValue?: bigint | null }>(p: T) {
  return { ...p, totalValue: p.totalValue?.toString() ?? null };
}
function serializePart<T extends { amount?: bigint | null }>(p: T) {
  return { ...p, amount: p.amount?.toString() ?? null };
}

export function projectsRouter(deps: AppDeps): Router {
  const r = Router();

  r.get('/', async (_req, res, next) => {
    try {
      const items = await deps.listMegaProjects.execute();
      res.json({ count: items.length, items: items.map(serializeProject) });
    } catch (err) {
      next(err);
    }
  });

  r.get('/:id', async (req, res, next) => {
    try {
      const d = await deps.getMegaProjectDetail.execute(req.params.id);
      res.json({ project: serializeProject(d.project), participants: d.participants.map(serializePart) });
    } catch (err) {
      if (err instanceof NotFoundError) return void res.status(404).json({ error: err.message });
      next(err);
    }
  });

  return r;
}

export function adminProjectsRouter(deps: AppDeps): Router {
  const r = Router();
  r.use(authMiddleware(deps.tokens), requireRole('ADMIN'));

  r.post('/', async (req, res, next) => {
    try {
      const input = createBody.parse(req.body);
      const out = await deps.createMegaProject.execute({
        title: input.title,
        customer: input.customer,
        totalValue: input.totalValue,
        deadline: input.deadline ? new Date(input.deadline) : undefined,
        description: input.description,
      });
      res.status(201).json({ project: serializeProject(out) });
    } catch (err) {
      if (err instanceof DomainError) return void res.status(400).json({ error: err.message });
      next(err);
    }
  });

  r.post('/:id/participants', async (req, res, next) => {
    try {
      const input = participantBody.parse(req.body);
      const part = await deps.joinMegaProject.execute(
        req.params.id,
        input.memberId,
        input.role,
        input.sharePct ?? null,
        input.amount ?? null
      );
      res.status(201).json({ participant: serializePart(part) });
    } catch (err) {
      if (err instanceof NotFoundError) return void res.status(404).json({ error: err.message });
      if (err instanceof DomainError) return void res.status(400).json({ error: err.message });
      next(err);
    }
  });

  return r;
}
