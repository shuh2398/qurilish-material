import { Router } from 'express';
import { z } from 'zod';
import type { AppDeps } from '../../../main/deps';
import { DomainError, NotFoundError } from '../../../domain/errors/DomainError';
import { authMiddleware, requireRole } from '../middleware/auth';

const initiateBody = z.object({
  dueId: z.string(),
  returnUrl: z.string().optional(),
});

// JSON ichida BigInt'ni serialize qilish uchun
function serializeDue<T extends { amount: bigint }>(d: T): Omit<T, 'amount'> & { amount: string } {
  return { ...d, amount: d.amount.toString() };
}

export function duesRouter(deps: AppDeps): Router {
  const r = Router();

  // GET /api/dues/me — joriy a'zoning barcha badallari
  r.get('/me', authMiddleware(deps.tokens), requireRole('MEMBER'), async (req, res, next) => {
    try {
      const items = await deps.listMyDues.execute(req.user!.sub);
      res.json({ count: items.length, items: items.map(serializeDue) });
    } catch (err) {
      next(err);
    }
  });

  // POST /api/dues/initiate — onlayn to'lovni boshlash
  r.post('/initiate', authMiddleware(deps.tokens), requireRole('MEMBER'), async (req, res, next) => {
    try {
      const { dueId, returnUrl } = initiateBody.parse(req.body);
      const out = await deps.initiatePayment.execute({ dueId, memberId: req.user!.sub, returnUrl });
      res.json(out);
    } catch (err) {
      if (err instanceof NotFoundError) return void res.status(404).json({ error: err.message });
      if (err instanceof DomainError) return void res.status(400).json({ error: err.message });
      next(err);
    }
  });

  return r;
}

const generateBody = z.object({
  year: z.number().int().min(2020).max(2100),
  dueDate: z.string(), // ISO
});
const markPaidBody = z.object({ note: z.string().optional() });
const adminFilterQuery = z.object({
  year: z.coerce.number().optional(),
  status: z.enum(['PENDING', 'PAID', 'OVERDUE', 'WAIVED']).optional(),
});

export function adminDuesRouter(deps: AppDeps): Router {
  const r = Router();
  r.use(authMiddleware(deps.tokens), requireRole('ADMIN'));

  // GET /api/admin/dues?year=&status=
  r.get('/', async (req, res, next) => {
    try {
      const f = adminFilterQuery.parse(req.query);
      const items = await deps.listAllDues.execute(f);
      res.json({ count: items.length, items: items.map(serializeDue) });
    } catch (err) {
      next(err);
    }
  });

  // POST /api/admin/dues/generate — yillik badallarni yaratish
  r.post('/generate', async (req, res, next) => {
    try {
      const { year, dueDate } = generateBody.parse(req.body);
      const out = await deps.generateDuesForYear.execute(year, new Date(dueDate));
      res.json(out);
    } catch (err) {
      next(err);
    }
  });

  // POST /api/admin/dues/:id/mark-paid — naqd/o'tkazma PAID
  r.post('/:id/mark-paid', async (req, res, next) => {
    try {
      const { note } = markPaidBody.parse(req.body);
      const due = await deps.markDuePaid.execute(req.params.id, note);
      res.json({ due: serializeDue(due) });
    } catch (err) {
      if (err instanceof NotFoundError) return void res.status(404).json({ error: err.message });
      if (err instanceof DomainError) return void res.status(400).json({ error: err.message });
      next(err);
    }
  });

  return r;
}

const completeBody = z.object({ paymentId: z.string() });

// Webhook / dev-confirm — to'lovni yakunlash
export function paymentsRouter(deps: AppDeps): Router {
  const r = Router();

  // Dev rejimida brauzer GET orqali tasdiqlashi mumkin
  r.get('/dev-confirm', async (req, res, next) => {
    try {
      const paymentId = String(req.query.paymentId ?? '');
      if (!paymentId) return void res.status(400).send('paymentId required');
      const p = await deps.completePayment.execute(paymentId);
      res.send(
        `<html><body style="font-family:system-ui;padding:40px;text-align:center">` +
          `<h2 style="color:#16A34A">✅ To'lov yakunlandi (dev rejim)</h2>` +
          `<p>To'lov ID: <code>${p.id}</code></p>` +
          `<p>Status: ${p.status}</p>` +
          `<p><a href="/profile">← Profilga qaytish</a></p>` +
          `</body></html>`
      );
    } catch (err) {
      if (err instanceof NotFoundError) return void res.status(404).send(err.message);
      if (err instanceof DomainError) return void res.status(400).send(err.message);
      next(err);
    }
  });

  // POST /api/payments/webhook — production'da Payme/Click chaqiradi
  r.post('/webhook', async (req, res, next) => {
    try {
      const { paymentId } = completeBody.parse(req.body);
      const p = await deps.completePayment.execute(paymentId);
      res.json({ status: p.status });
    } catch (err) {
      if (err instanceof NotFoundError) return void res.status(404).json({ error: err.message });
      if (err instanceof DomainError) return void res.status(400).json({ error: err.message });
      next(err);
    }
  });

  return r;
}
