import { Router } from 'express';
import { z } from 'zod';
import type { AppDeps } from '../../../main/deps';
import { DomainError, NotFoundError } from '../../../domain/errors/DomainError';
import { authMiddleware, requireRole } from '../middleware/auth';

const createBody = z.object({
  name: z.string().min(2),
  category: z.string().min(2),
  skuCode: z.string().optional().nullable(),
  unit: z.string().min(1),
  capacity: z.number().optional().nullable(),
  priceFrom: z.coerce.bigint().optional(),
  certified: z.boolean().optional(),
  photoUrl: z.string().optional().nullable(),
});

const updateBody = createBody.partial().extend({ inStock: z.boolean().optional() });

function serialize<T extends { priceFrom?: bigint | null }>(p: T) {
  return { ...p, priceFrom: p.priceFrom?.toString() ?? null };
}

export function catalogRouter(deps: AppDeps): Router {
  const r = Router();

  // GET /api/products?category=&q=&memberId=&inStockOnly=1 — PUBLIC
  r.get('/', async (req, res, next) => {
    try {
      const { category, q, memberId, inStockOnly } = req.query as Record<string, string | undefined>;
      const items = await deps.listProducts.execute({
        category, q, memberId,
        inStockOnly: inStockOnly === '1',
      });
      res.json({ count: items.length, items: items.map(serialize) });
    } catch (err) {
      next(err);
    }
  });

  // POST /api/products — a'zo o'z mahsulotini qo'shadi
  r.post('/', authMiddleware(deps.tokens), requireRole('MEMBER'), async (req, res, next) => {
    try {
      const input = createBody.parse(req.body);
      const p = await deps.createProduct.execute({ ...input, memberId: req.user!.sub });
      res.status(201).json({ product: serialize(p) });
    } catch (err) {
      if (err instanceof DomainError) return void res.status(400).json({ error: err.message });
      next(err);
    }
  });

  // PATCH /api/products/:id — a'zo o'z mahsulotini tahrirlaydi (admin ham mumkin)
  r.patch('/:id', authMiddleware(deps.tokens), async (req, res, next) => {
    try {
      const input = updateBody.parse(req.body);
      const isAdmin = req.user!.role === 'ADMIN';
      const memberId = isAdmin ? null : req.user!.sub;
      const p = await deps.updateProduct.execute(req.params.id, memberId, isAdmin, input);
      res.json({ product: serialize(p) });
    } catch (err) {
      if (err instanceof NotFoundError) return void res.status(404).json({ error: err.message });
      if (err instanceof DomainError) return void res.status(400).json({ error: err.message });
      next(err);
    }
  });

  // DELETE /api/products/:id
  r.delete('/:id', authMiddleware(deps.tokens), async (req, res, next) => {
    try {
      const isAdmin = req.user!.role === 'ADMIN';
      const memberId = isAdmin ? null : req.user!.sub;
      await deps.deleteProduct.execute(req.params.id, memberId, isAdmin);
      res.status(204).end();
    } catch (err) {
      if (err instanceof NotFoundError) return void res.status(404).json({ error: err.message });
      if (err instanceof DomainError) return void res.status(403).json({ error: err.message });
      next(err);
    }
  });

  return r;
}
