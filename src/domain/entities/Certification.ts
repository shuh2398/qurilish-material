// Sertifikat — domain entity
export type CertType = 'OZDST' | 'GOST' | 'CE' | 'ISO_9001' | 'ISO_14001' | 'OTHER';
export type CertStatus = 'ACTIVE' | 'EXPIRED' | 'SUSPENDED';

export interface Certification {
  id: string;
  memberId: string;
  type: CertType;
  number: string;
  issuedBy: string;
  issuedAt: Date;
  expiresAt: Date;
  product: string;
  documentUrl?: string | null;
  status: CertStatus;
  alertSent: boolean;
  // ko'rish uchun qo'shimcha
  memberName?: string;
}

export function isExpired(c: Pick<Certification, 'expiresAt'>, now: Date = new Date()): boolean {
  return c.expiresAt.getTime() < now.getTime();
}

export function daysUntilExpiry(c: Pick<Certification, 'expiresAt'>, now: Date = new Date()): number {
  const ms = c.expiresAt.getTime() - now.getTime();
  return Math.ceil(ms / (1000 * 60 * 60 * 24));
}
