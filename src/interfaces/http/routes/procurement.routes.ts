import { Router } from 'express';
import { z } from 'zod';
import type { AppDeps } from '../../../main/deps';
import { DomainError, NotFoundError } from '../../../domain/errors/DomainError';
import { authMiddleware, requireRole } from '../middleware/auth';

const STATUSES = ['COLLECTING', 'TENDERING', 'AWARDED', 'COMPLETED', 'CANCELLED'] as const;

const createBody = z.object({
  title: z.string().min(3),
  material: z.string().min(2),
  unit: z.string().min(1),
  minQuantity: z.number().positive(),
  deadline: z.string(),
  notes: z.string().optional().nullable(),
});

const joinBody = z.object({ quantity: z.number().positive() });

const offerBody = z.object({
  supplierName: z.string().min(2),
  supplierPhone: z.string().optional().nullable(),
  pricePerUnit: z.coerce.bigint(),
  totalQuantity: z.number().positive(),
  deliveryDays: z.number().int().min(0),
  notes: z.string().optional().nullable(),
});

const statusBody = z.object({ status: z.enum(STATUSES) });

// BigInt JSON serialize uchun yordamchi
function serializeOffer<T extends { pricePerUnit: bigint }>(o: T) {
  return { ...o, pricePerUnit: o.pricePerUnit.toString() };
}

export function procurementRouter(deps: AppDeps): Router {
  const r = Router();

  // GET /api/procurement?active=1
  r.get('/', async (req, res, next) => {
    try {
      const active = req.query.active === '1';
      const status = req.query.status as (typeof STATUSES)[number] | undefined;
      const items = await deps.listProcurements.execute({
        activeOnly: active,
        status: STATUSES.includes(status as (typeof STATUSES)[number]) ? status : undefined,
      });
      res.json({ count: items.length, items });
    } catch (err) {
      next(err);
    }
  });

  // GET /api/procurement/:id — detail
  r.get('/:id', async (req, res, next) => {
    try {
      const d = await deps.getProcurementDetail.execute(req.params.id);
      res.json({
        request: d.request,
        orders: d.orders,
        offers: d.offers.map(serializeOffer),
        totalRequested: d.totalRequested,
      });
    } catch (err) {
      if (err instanceof NotFoundError) return void res.status(404).json({ error: err.message });
      next(err);
    }
  });

  // POST /api/procurement/:id/join — a'zo qo'shiladi
  r.post('/:id/join', authMiddleware(deps.tokens), requireRole('MEMBER'), async (req, res, next) => {
    try {
      const { quantity } = joinBody.parse(req.body);
      const order = await deps.joinProcurement.execute(req.params.id, req.user!.sub, quantity);
      res.json({ order });
    } catch (err) {
      if (err instanceof NotFoundError) return void res.status(404).json({ error: err.message });
      if (err instanceof DomainError) return void res.status(400).json({ error: err.message });
      next(err);
    }
  });

  return r;
}

export function adminProcurementRouter(deps: AppDeps): Router {
  const r = Router();
  r.use(authMiddleware(deps.tokens), requireRole('ADMIN'));

  r.post('/', async (req, res, next) => {
    try {
      const input = createBody.parse(req.body);
      const out = await deps.createProcurement.execute({
        ...input,
        deadline: new Date(input.deadline),
        createdById: req.user!.sub,
      });
      res.status(201).json({ request: out });
    } catch (err) {
      if (err instanceof DomainError) return void res.status(400).json({ error: err.message });
      next(err);
    }
  });

  r.patch('/:id/status', async (req, res, next) => {
    try {
      const { status } = statusBody.parse(req.body);
      const out = await deps.updateProcurementStatus.execute(req.params.id, status);
      res.json({ request: out });
    } catch (err) {
      if (err instanceof NotFoundError) return void res.status(404).json({ error: err.message });
      if (err instanceof DomainError) return void res.status(400).json({ error: err.message });
      next(err);
    }
  });

  // Admin yetkazuvchi taklifini qo'shadi (yetkazuvchi nomidan)
  r.post('/:id/offers', async (req, res, next) => {
    try {
      const input = offerBody.parse(req.body);
      const offer = await deps.addSupplierOffer.execute(req.params.id, input);
      res.status(201).json({ offer: serializeOffer(offer) });
    } catch (err) {
      if (err instanceof NotFoundError) return void res.status(404).json({ error: err.message });
      if (err instanceof DomainError) return void res.status(400).json({ error: err.message });
      next(err);
    }
  });

  r.post('/offers/:offerId/select', async (req, res, next) => {
    try {
      const offer = await deps.selectSupplierOffer.execute(req.params.offerId);
      res.json({ offer: serializeOffer(offer) });
    } catch (err) {
      next(err);
    }
  });

  return r;
}
