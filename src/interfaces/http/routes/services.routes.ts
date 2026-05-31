import { Router } from 'express';
import { z } from 'zod';
import type { AppDeps } from '../../../main/deps';
import { DomainError, NotFoundError } from '../../../domain/errors/DomainError';
import { authMiddleware, requireRole } from '../middleware/auth';

const CATEGORIES = ['YURIDIK', 'BUXGALTERIYA', 'SUGURTA', 'IT', 'SERTIFIKAT', 'LABORATORIYA', 'EKSPORT', 'MARKETING', 'KADRLAR', 'YONGIN', 'BOSHQA'] as const;
const BILLING = ['ABONEMENT', 'PER_REQUEST', 'FREE'] as const;
const STATUSES = ['NEW', 'ACCEPTED', 'IN_PROGRESS', 'COMPLETED', 'REJECTED', 'CANCELLED'] as const;

const createServiceBody = z.object({
  name: z.string().min(2),
  category: z.enum(CATEGORIES),
  description: z.string().min(10),
  billingType: z.enum(BILLING),
  priceFrom: z.coerce.bigint().optional(),
  provider: z.string().optional().nullable(),
});

const updateServiceBody = createServiceBody.partial().extend({ isActive: z.boolean().optional() });

const requestBody = z.object({ serviceId: z.string(), notes: z.string().optional().nullable() });
const updateStatusBody = z.object({
  status: z.enum(STATUSES),
  reply: z.string().optional().nullable(),
  assignedTo: z.string().optional().nullable(),
});

function serializeService<T extends { priceFrom?: bigint | null }>(s: T) {
  return { ...s, priceFrom: s.priceFrom?.toString() ?? null };
}

// ─── PUBLIC + MEMBER ──────────────────────────────────────────────────────────
export function servicesRouter(deps: AppDeps): Router {
  const r = Router();

  // GET /api/services — public (faol xizmatlar)
  r.get('/', async (req, res, next) => {
    try {
      const category = req.query.category as (typeof CATEGORIES)[number] | undefined;
      const items = await deps.listServices.execute({
        activeOnly: true,
        category: CATEGORIES.includes(category as (typeof CATEGORIES)[number]) ? category : undefined,
      });
      res.json({ count: items.length, items: items.map(serializeService) });
    } catch (err) {
      next(err);
    }
  });

  // POST /api/services/request — a'zo arizasi
  r.post('/request', authMiddleware(deps.tokens), requireRole('MEMBER'), async (req, res, next) => {
    try {
      const { serviceId, notes } = requestBody.parse(req.body);
      const rq = await deps.requestService.execute(req.user!.sub, serviceId, notes);
      res.status(201).json({ request: rq });
    } catch (err) {
      if (err instanceof NotFoundError) return void res.status(404).json({ error: err.message });
      if (err instanceof DomainError) return void res.status(400).json({ error: err.message });
      next(err);
    }
  });

  // GET /api/services/me/requests — mening arizalarim
  r.get('/me/requests', authMiddleware(deps.tokens), requireRole('MEMBER'), async (req, res, next) => {
    try {
      const items = await deps.listServiceRequests.execute({ memberId: req.user!.sub });
      res.json({ count: items.length, items });
    } catch (err) {
      next(err);
    }
  });

  // POST /api/services/requests/:id/cancel
  r.post('/requests/:id/cancel', authMiddleware(deps.tokens), requireRole('MEMBER'), async (req, res, next) => {
    try {
      const rq = await deps.cancelMyServiceRequest.execute(req.params.id, req.user!.sub);
      res.json({ request: rq });
    } catch (err) {
      if (err instanceof NotFoundError) return void res.status(404).json({ error: err.message });
      if (err instanceof DomainError) return void res.status(400).json({ error: err.message });
      next(err);
    }
  });

  return r;
}

// ─── ADMIN ────────────────────────────────────────────────────────────────────
export function adminServicesRouter(deps: AppDeps): Router {
  const r = Router();
  r.use(authMiddleware(deps.tokens), requireRole('ADMIN'));

  r.get('/', async (_req, res, next) => {
    try {
      const items = await deps.listServices.execute({});
      res.json({ count: items.length, items: items.map(serializeService) });
    } catch (err) {
      next(err);
    }
  });

  r.post('/', async (req, res, next) => {
    try {
      const input = createServiceBody.parse(req.body);
      const s = await deps.createService.execute(input);
      res.status(201).json({ service: serializeService(s) });
    } catch (err) {
      if (err instanceof DomainError) return void res.status(400).json({ error: err.message });
      next(err);
    }
  });

  r.patch('/:id', async (req, res, next) => {
    try {
      const input = updateServiceBody.parse(req.body);
      const s = await deps.updateService.execute(req.params.id, input);
      res.json({ service: serializeService(s) });
    } catch (err) {
      if (err instanceof NotFoundError) return void res.status(404).json({ error: err.message });
      if (err instanceof DomainError) return void res.status(400).json({ error: err.message });
      next(err);
    }
  });

  // Barcha arizalar
  r.get('/requests', async (req, res, next) => {
    try {
      const status = req.query.status as (typeof STATUSES)[number] | undefined;
      const items = await deps.listServiceRequests.execute({
        status: STATUSES.includes(status as (typeof STATUSES)[number]) ? status : undefined,
      });
      res.json({ count: items.length, items });
    } catch (err) {
      next(err);
    }
  });

  r.patch('/requests/:id', async (req, res, next) => {
    try {
      const { status, reply, assignedTo } = updateStatusBody.parse(req.body);
      const rq = await deps.updateServiceRequestStatus.execute(req.params.id, status, reply, assignedTo);
      res.json({ request: rq });
    } catch (err) {
      if (err instanceof NotFoundError) return void res.status(404).json({ error: err.message });
      if (err instanceof DomainError) return void res.status(400).json({ error: err.message });
      next(err);
    }
  });

  return r;
}
