import { Router } from 'express';
import { z } from 'zod';
import type { AppDeps } from '../../../main/deps';
import { DomainError, NotFoundError } from '../../../domain/errors/DomainError';
import { authMiddleware, requireRole } from '../middleware/auth';

const TYPES = ['SEMINAR', 'ONLINE', 'CERT_COURSE', 'WORKSHOP'] as const;

const createBody = z.object({
  title: z.string().min(2),
  type: z.enum(TYPES),
  partnerOrg: z.string().optional().nullable(),
  startDate: z.string(),
  durationDays: z.number().int().min(1).optional(),
  capacity: z.number().int().min(1).optional(),
  materialsUrl: z.string().optional().nullable(),
});

const enrollBody = z.object({ attendeeName: z.string().min(2) });
const completeBody = z.object({ certIssued: z.boolean() });

export function trainingsRouter(deps: AppDeps): Router {
  const r = Router();

  // Public list
  r.get('/', async (_req, res, next) => {
    try {
      const items = await deps.listTrainings.execute();
      res.json({ count: items.length, items });
    } catch (err) {
      next(err);
    }
  });

  // Yozilish — a'zo
  r.post('/:id/enroll', authMiddleware(deps.tokens), requireRole('MEMBER'), async (req, res, next) => {
    try {
      const { attendeeName } = enrollBody.parse(req.body);
      const e = await deps.enrollTraining.execute(req.params.id, req.user!.sub, attendeeName);
      res.json({ enrollment: e });
    } catch (err) {
      if (err instanceof NotFoundError) return void res.status(404).json({ error: err.message });
      if (err instanceof DomainError) return void res.status(400).json({ error: err.message });
      next(err);
    }
  });

  // Mening yozilishlarim
  r.get('/me/enrollments', authMiddleware(deps.tokens), requireRole('MEMBER'), async (req, res, next) => {
    try {
      const items = await deps.listEnrollments.execute({ memberId: req.user!.sub });
      res.json({ count: items.length, items });
    } catch (err) {
      next(err);
    }
  });

  return r;
}

export function adminTrainingsRouter(deps: AppDeps): Router {
  const r = Router();
  r.use(authMiddleware(deps.tokens), requireRole('ADMIN'));

  r.post('/', async (req, res, next) => {
    try {
      const input = createBody.parse(req.body);
      const t = await deps.createTraining.execute({
        ...input,
        startDate: new Date(input.startDate),
      });
      res.status(201).json({ training: t });
    } catch (err) {
      if (err instanceof DomainError) return void res.status(400).json({ error: err.message });
      next(err);
    }
  });

  r.get('/:id/enrollments', async (req, res, next) => {
    try {
      const items = await deps.listEnrollments.execute({ trainingId: req.params.id });
      res.json({ count: items.length, items });
    } catch (err) {
      next(err);
    }
  });

  r.patch('/enrollments/:id/complete', async (req, res, next) => {
    try {
      const { certIssued } = completeBody.parse(req.body);
      const e = await deps.markTrainingCompleted.execute(req.params.id, certIssued);
      res.json({ enrollment: e });
    } catch (err) {
      next(err);
    }
  });

  return r;
}
