export type ServiceCategory =
  | 'YURIDIK' | 'BUXGALTERIYA' | 'SUGURTA' | 'IT' | 'SERTIFIKAT'
  | 'LABORATORIYA' | 'EKSPORT' | 'MARKETING' | 'KADRLAR' | 'YONGIN' | 'BOSHQA';

export type ServiceRequestStatus =
  | 'NEW' | 'ACCEPTED' | 'IN_PROGRESS' | 'COMPLETED' | 'REJECTED' | 'CANCELLED';

export type BillingType = 'ABONEMENT' | 'PER_REQUEST' | 'FREE';

export interface Service {
  id: string;
  name: string;
  category: ServiceCategory;
  description: string;
  billingType: BillingType;
  priceFrom?: bigint | null;
  provider?: string | null;
  isActive: boolean;
  createdAt: Date;
}

export interface ServiceRequest {
  id: string;
  serviceId: string;
  memberId: string;
  status: ServiceRequestStatus;
  notes?: string | null;
  reply?: string | null;
  assignedTo?: string | null;
  createdAt: Date;
  updatedAt: Date;
  // ko'rish uchun
  serviceName?: string;
  serviceCategory?: ServiceCategory;
  memberName?: string;
}

// Status oqimi qoidasi
const ALLOWED_NEXT: Record<ServiceRequestStatus, ServiceRequestStatus[]> = {
  NEW: ['ACCEPTED', 'REJECTED'],
  ACCEPTED: ['IN_PROGRESS', 'REJECTED'],
  IN_PROGRESS: ['COMPLETED', 'REJECTED'],
  COMPLETED: [],
  REJECTED: [],
  CANCELLED: [],
};

export function canTransitionRequest(from: ServiceRequestStatus, to: ServiceRequestStatus): boolean {
  return ALLOWED_NEXT[from].includes(to);
}
