import { Router } from 'express';
import { z } from 'zod';
import type { AppDeps } from '../../../main/deps';
import { DomainError, NotFoundError } from '../../../domain/errors/DomainError';
import { authMiddleware, requireRole } from '../middleware/auth';

const CATEGORIES = ['GAZ', 'KREDIT', 'BOJXONA', 'LOGISTIKA', 'SERTIFIKAT', 'SOLIQ', 'XOMASHYO', 'BOSHQA'] as const;
const STATUSES = ['OPEN', 'IN_REVIEW', 'ESCALATED', 'RESOLVED', 'REJECTED'] as const;
const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] as const;

const createBody = z.object({
  category: z.enum(CATEGORIES),
  title: z.string().min(5),
  description: z.string().min(10),
  priority: z.enum(PRIORITIES).optional(),
});

const filterQuery = z.object({
  category: z.enum(CATEGORIES).optional(),
  status: z.enum(STATUSES).optional(),
  mine: z.string().optional(),
});

export function issuesRouter(deps: AppDeps): Router {
  const r = Router();

  // Hammaga ochiq: ro'yxat (anonim ham ko'ra oladi)
  r.get('/', async (req, res, next) => {
    try {
      const f = filterQuery.parse(req.query);
      // Viewer aniqlash uchun token ixtiyoriy
      let viewerMemberId: string | undefined;
      const auth = req.header('authorization');
      if (auth?.startsWith('Bearer ')) {
        const p = deps.tokens.verify(auth.slice(7).trim());
        if (p?.role === 'MEMBER') viewerMemberId = p.sub;
      }
      const items = await deps.listIssues.execute(
        {
          category: f.category,
          status: f.status,
          memberId: f.mine === '1' ? viewerMemberId : undefined,
        },
        viewerMemberId
      );
      res.json({ count: items.length, items });
    } catch (err) {
      next(err);
    }
  });

  // A'zo: yangi muammo
  r.post('/', authMiddleware(deps.tokens), requireRole('MEMBER'), async (req, res, next) => {
    try {
      const input = createBody.parse(req.body);
      const issue = await deps.createIssue.execute({ ...input, memberId: req.user!.sub });
      res.status(201).json({ issue });
    } catch (err) {
      if (err instanceof DomainError) return void res.status(400).json({ error: err.message });
      next(err);
    }
  });

  // A'zo: upvote ("men ham")
  r.post('/:id/upvote', authMiddleware(deps.tokens), requireRole('MEMBER'), async (req, res, next) => {
    try {
      const result = await deps.upvoteIssue.execute(req.params.id, req.user!.sub);
      res.json(result);
    } catch (err) {
      if (err instanceof NotFoundError) return void res.status(404).json({ error: err.message });
      if (err instanceof DomainError) return void res.status(400).json({ error: err.message });
      next(err);
    }
  });

  return r;
}

// Admin uchun
const adminUpdateBody = z.object({
  status: z.enum(STATUSES).optional(),
  priority: z.enum(PRIORITIES).optional(),
  assignedTo: z.string().nullable().optional(),
  resolution: z.string().nullable().optional(),
});

export function adminIssuesRouter(deps: AppDeps): Router {
  const r = Router();
  r.use(authMiddleware(deps.tokens), requireRole('ADMIN'));

  r.get('/', async (req, res, next) => {
    try {
      const f = filterQuery.parse(req.query);
      const items = await deps.listIssues.execute({ category: f.category, status: f.status });
      res.json({ count: items.length, items });
    } catch (err) {
      next(err);
    }
  });

  r.patch('/:id', async (req, res, next) => {
    try {
      const input = adminUpdateBody.parse(req.body);
      const issue = await deps.updateIssue.execute(req.params.id, input);
      res.json({ issue });
    } catch (err) {
      if (err instanceof NotFoundError) return void res.status(404).json({ error: err.message });
      if (err instanceof DomainError) return void res.status(400).json({ error: err.message });
      next(err);
    }
  });

  return r;
}
