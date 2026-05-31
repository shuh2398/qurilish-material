import type { Request, Response, NextFunction } from 'express';
import type { ITokenService, TokenPayload } from '../../../application/ports/ITokenService';

// JWT'ni Authorization: Bearer ... sarlavhasidan o'qib, req.user ga yozadi
declare module 'express-serve-static-core' {
  interface Request {
    user?: TokenPayload;
  }
}

export function authMiddleware(tokens: ITokenService) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const header = req.header('authorization');
    if (!header?.startsWith('Bearer ')) {
      res.status(401).json({ error: 'Avtorizatsiya talab qilinadi' });
      return;
    }
    const payload = tokens.verify(header.slice('Bearer '.length).trim());
    if (!payload) {
      res.status(401).json({ error: "Token noto'g'ri yoki muddati tugagan" });
      return;
    }
    req.user = payload;
    next();
  };
}

// Rolga ko'ra cheklov: faqat berilgan rol(lar)ga ruxsat
export function requireRole(...roles: TokenPayload['role'][]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user || !roles.includes(req.user.role)) {
      res.status(403).json({ error: 'Bu amal uchun ruxsat yo\'q' });
      return;
    }
    next();
  };
}
