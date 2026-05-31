import { Router } from 'express';
import { z } from 'zod';
import type { AppDeps } from '../../../main/deps';
import { DomainError, NotFoundError } from '../../../domain/errors/DomainError';
import { authMiddleware, requireRole } from '../middleware/auth';

const createBody = z.object({
  type: z.enum(['ANNUAL', 'COUNCIL', 'EMERGENCY', 'COMMISSION']),
  title: z.string().min(1),
  agenda: z.string().optional(),
  scheduledAt: z.string(),
  location: z.string().optional(),
  isOnline: z.boolean().optional(),
  meetLink: z.string().optional(),
  quorum: z.number().int().positive().optional(),
  resolutions: z.array(z.string().min(1)).min(1),
});

const voteBody = z.object({
  resolutionId: z.string().uuid(),
  choice: z.enum(['FOR', 'AGAINST', 'ABSTAIN']),
});

export function meetingsRouter(deps: AppDeps): Router {
  const r = Router();
  const auth = authMiddleware(deps.tokens);

  // GET /api/meetings — barcha yig'ilishlar (public ham ko'rsa bo'ladi, ammo ovoz uchun auth)
  r.get('/', async (req, res, next) => {
    try {
      const activeOnly = req.query.active === 'true';
      const items = await deps.listMeetings.execute(activeOnly);
      res.json({ items });
    } catch (err) {
      next(err);
    }
  });

  // GET /api/meetings/:id — tafsilot + natija
  r.get('/:id', auth, async (req, res, next) => {
    try {
      const currentMemberId = req.user!.role === 'MEMBER' ? req.user!.sub : undefined;
      const details = await deps.getMeetingDetails.execute(req.params.id, currentMemberId);
      res.json(details);
    } catch (err) {
      if (err instanceof NotFoundError) return void res.status(404).json({ error: err.message });
      next(err);
    }
  });

  // POST /api/meetings/:id/vote — ovoz berish (faqat a'zo)
  r.post('/:id/vote', auth, async (req, res, next) => {
    try {
      if (req.user!.role !== 'MEMBER') {
        return void res.status(403).json({ error: 'Faqat a\'zo ovoz bera oladi' });
      }
      const { resolutionId, choice } = voteBody.parse(req.body);
      const vote = await deps.castVote.execute({
        meetingId: req.params.id,
        resolutionId,
        memberId: req.user!.sub,
        choice,
      });
      res.json({ vote });
    } catch (err) {
      if (err instanceof NotFoundError) return void res.status(404).json({ error: err.message });
      if (err instanceof DomainError) return void res.status(400).json({ error: err.message });
      next(err);
    }
  });

  // POST /api/meetings — admin yangi yig'ilish yaratadi
  r.post('/', auth, requireRole('ADMIN'), async (req, res, next) => {
    try {
      const input = createBody.parse(req.body);
      const meeting = await deps.createMeeting.execute({
        ...input,
        scheduledAt: new Date(input.scheduledAt),
      });
      res.status(201).json({ meeting });
    } catch (err) {
      if (err instanceof DomainError) return void res.status(400).json({ error: err.message });
      next(err);
    }
  });

  return r;
}
