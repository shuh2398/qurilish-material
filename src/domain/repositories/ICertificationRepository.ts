import type { Certification, CertType, CertStatus } from '../entities/Certification';

export interface CertFilter {
  memberId?: string;
  status?: CertStatus;
}

export interface CreateCertInput {
  memberId: string;
  type: CertType;
  number: string;
  issuedBy: string;
  issuedAt: Date;
  expiresAt: Date;
  product: string;
  documentUrl?: string | null;
}

export interface UpdateCertInput {
  status?: CertStatus;
  documentUrl?: string | null;
  alertSent?: boolean;
}

export interface ICertificationRepository {
  findById(id: string): Promise<Certification | null>;
  list(filter?: CertFilter): Promise<Certification[]>;
  create(input: CreateCertInput): Promise<Certification>;
  update(id: string, input: UpdateCertInput): Promise<Certification>;
  // muddati < daysAhead bo'lgan ACTIVE, alertSent=false sertifikatlar
  findExpiringSoon(daysAhead: number): Promise<Certification[]>;
}
