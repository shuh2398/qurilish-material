import { Router } from 'express';
import type { AppDeps } from '../../../main/deps';

export function membersRouter(deps: AppDeps): Router {
  const router = Router();

  // GET /api/members?district=&product=&q=
  router.get('/', async (req, res, next) => {
    try {
      const { district, product, q } = req.query as Record<string, string | undefined>;
      const members = await deps.listMembers.execute({ district, product, q });
      res.json({ count: members.length, items: members });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
