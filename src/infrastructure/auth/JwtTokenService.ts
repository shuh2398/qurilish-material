import jwt from 'jsonwebtoken';
import type { ITokenService, TokenPayload } from '../../application/ports/ITokenService';

export class JwtTokenService implements ITokenService {
  constructor(private readonly secret: string) {}

  sign(payload: TokenPayload, ttlSec: number): string {
    return jwt.sign(payload, this.secret, { expiresIn: ttlSec });
  }

  verify(token: string): TokenPayload | null {
    try {
      const decoded = jwt.verify(token, this.secret) as TokenPayload & jwt.JwtPayload;
      if (!decoded.sub || !decoded.role) return null;
      return { sub: decoded.sub, role: decoded.role };
    } catch {
      return null;
    }
  }
}
