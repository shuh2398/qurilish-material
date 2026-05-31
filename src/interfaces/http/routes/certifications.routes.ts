import { Router } from 'express';
import { z } from 'zod';
import type { AppDeps } from '../../../main/deps';
import { DomainError, NotFoundError } from '../../../domain/errors/DomainError';
import { authMiddleware, requireRole } from '../middleware/auth';

const TYPES = ['OZDST', 'GOST', 'CE', 'ISO_9001', 'ISO_14001', 'OTHER'] as const;
const STATUSES = ['ACTIVE', 'EXPIRED', 'SUSPENDED'] as const;

const createBody = z.object({
  type: z.enum(TYPES),
  number: z.string().min(1),
  issuedBy: z.string().min(1),
  issuedAt: z.string(), // ISO
  expiresAt: z.string(), // ISO
  product: z.string().min(1),
  documentUrl: z.string().optional().nullable(),
});

const updateBody = z.object({
  status: z.enum(STATUSES).optional(),
  documentUrl: z.string().nullable().optional(),
});

export function certificationsRouter(deps: AppDeps): Router {
  const r = Router();

  // GET /api/certifications/me — a'zoning sertifikatlari
  r.get('/me', authMiddleware(deps.tokens), requireRole('MEMBER'), async (req, res, next) => {
    try {
      const items = await deps.listCertifications.execute({ memberId: req.user!.sub });
      res.json({ count: items.length, items });
    } catch (err) {
      next(err);
    }
  });

  // POST /api/certifications — a'zo o'z sertifikatini qo'shadi
  r.post('/', authMiddleware(deps.tokens), requireRole('MEMBER'), async (req, res, next) => {
    try {
      const input = createBody.parse(req.body);
      const cert = await deps.createCertification.execute({
        ...input,
        memberId: req.user!.sub,
        issuedAt: new Date(input.issuedAt),
        expiresAt: new Date(input.expiresAt),
      });
      res.status(201).json({ certification: cert });
    } catch (err) {
      if (err instanceof DomainError) return void res.status(400).json({ error: err.message });
      next(err);
    }
  });

  return r;
}

export function adminCertificationsRouter(deps: AppDeps): Router {
  const r = Router();
  r.use(authMiddleware(deps.tokens), requireRole('ADMIN'));

  r.get('/', async (req, res, next) => {
    try {
      const status = (req.query.status as string | undefined) ?? undefined;
      const items = await deps.listCertifications.execute({
        status: STATUSES.includes(status as typeof STATUSES[number]) ? (status as typeof STATUSES[number]) : undefined,
      });
      res.json({ count: items.length, items });
    } catch (err) {
      next(err);
    }
  });

  r.patch('/:id', async (req, res, next) => {
    try {
      const input = updateBody.parse(req.body);
      const cert = await deps.updateCertification.execute(req.params.id, input);
      res.json({ certification: cert });
    } catch (err) {
      if (err instanceof NotFoundError) return void res.status(404).json({ error: err.message });
      if (err instanceof DomainError) return void res.status(400).json({ error: err.message });
      next(err);
    }
  });

  // POST /api/admin/certifications/notify-expiring — qo'lda ishga tushirish (test uchun)
  r.post('/notify-expiring', async (_req, res, next) => {
    try {
      const result = await deps.notifyExpiringCertifications.execute();
      res.json(result);
    } catch (err) {
      next(err);
    }
  });

  return r;
}
