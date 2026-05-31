import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import type { AppDeps } from '../../../main/deps';
import { DomainError, NotFoundError } from '../../../domain/errors/DomainError';
import { authMiddleware } from '../middleware/auth';

// OTP/login flood'idan himoya (IP va telefon kombinatsiyasi bo'yicha)
const otpLimiter = rateLimit({
  windowMs: 10 * 60 * 1000, // 10 daqiqa
  limit: 5,                 // 5 marta urinish
  message: { error: "Juda ko'p urinish. 10 daqiqa keyin qayta urinib ko'ring." },
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => {
    const phone = (req.body?.phone ?? '').toString().slice(0, 20);
    return `${req.ip}:${phone}`;
  },
});

const adminLoginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 daqiqa
  limit: 10,                // 10 urinish
  message: { error: "Juda ko'p login urinish. 15 daqiqa keyin qayta urinib ko'ring." },
});

const phoneBody = z.object({ phone: z.string().min(5) });
const verifyBody = z.object({ phone: z.string().min(5), code: z.string().length(6) });
const adminLoginBody = z.object({ username: z.string().min(1), password: z.string().min(1) });
const profilePatchBody = z.object({
  phone: z.string().optional(),
  directorName: z.string().nullable().optional(),
  products: z.array(z.string()).optional(),
  companyName: z.string().optional(),
});

export function authRouter(deps: AppDeps): Router {
  const r = Router();

  // POST /api/auth/request-otp { phone }
  r.post('/request-otp', otpLimiter, async (req, res, next) => {
    try {
      const { phone } = phoneBody.parse(req.body);
      const out = await deps.requestOtp.execute({ rawPhone: phone });
      res.json(out);
    } catch (err) {
      if (err instanceof NotFoundError) return void res.status(404).json({ error: err.message });
      if (err instanceof DomainError) return void res.status(400).json({ error: err.message });
      next(err);
    }
  });

  // POST /api/auth/verify-otp { phone, code }
  r.post('/verify-otp', otpLimiter, async (req, res, next) => {
    try {
      const { phone, code } = verifyBody.parse(req.body);
      const out = await deps.verifyOtp.execute({ rawPhone: phone, code });
      res.json(out);
    } catch (err) {
      if (err instanceof NotFoundError) return void res.status(404).json({ error: err.message });
      if (err instanceof DomainError) return void res.status(400).json({ error: err.message });
      next(err);
    }
  });

  // GET /api/auth/me — JWT bilan
  r.get('/me', authMiddleware(deps.tokens), async (req, res, next) => {
    try {
      if (req.user!.role === 'ADMIN') {
        return void res.json({ admin: { username: req.user!.sub.replace(/^admin:/, '') } });
      }
      const member = await deps.getMemberById.execute(req.user!.sub);
      if (!member) return void res.status(404).json({ error: 'Topilmadi' });
      res.json({ member });
    } catch (err) {
      next(err);
    }
  });

  // PATCH /api/auth/me — a'zo o'z profilini tahrirlaydi
  r.patch('/me', authMiddleware(deps.tokens), async (req, res, next) => {
    try {
      if (req.user!.role !== 'MEMBER') {
        return void res.status(403).json({ error: 'Faqat a\'zo profilini tahrirlay oladi' });
      }
      const input = profilePatchBody.parse(req.body);
      const member = await deps.updateMyProfile.execute(req.user!.sub, input);
      res.json({ member });
    } catch (err) {
      if (err instanceof DomainError) return void res.status(400).json({ error: err.message });
      if (err instanceof NotFoundError) return void res.status(404).json({ error: err.message });
      next(err);
    }
  });

  // POST /api/auth/admin-login — admin uchun login/parol
  r.post('/admin-login', adminLoginLimiter, async (req, res, next) => {
    try {
      const { username, password } = adminLoginBody.parse(req.body);
      const out = deps.adminLogin.execute({ username, password });
      res.json(out);
    } catch (err) {
      if (err instanceof DomainError) return void res.status(401).json({ error: err.message });
      next(err);
    }
  });

  return r;
}
