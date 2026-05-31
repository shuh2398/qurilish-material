export interface TokenPayload {
  sub: string; // memberId
  role: 'MEMBER' | 'ADMIN';
}

// JWT yoki boshqa token tizimi uchun port
export interface ITokenService {
  sign(payload: TokenPayload, ttlSec: number): string;
  verify(token: string): TokenPayload | null;
}
