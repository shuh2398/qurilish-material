import type { Service, ServiceCategory, ServiceRequest, ServiceRequestStatus, BillingType } from '../entities/Service';

export interface CreateServiceInput {
  name: string;
  category: ServiceCategory;
  description: string;
  billingType: BillingType;
  priceFrom?: bigint | null;
  provider?: string | null;
}

export interface UpdateServiceInput {
  name?: string;
  category?: ServiceCategory;
  description?: string;
  billingType?: BillingType;
  priceFrom?: bigint | null;
  provider?: string | null;
  isActive?: boolean;
}

export interface IServiceRepository {
  findById(id: string): Promise<Service | null>;
  list(filter?: { activeOnly?: boolean; category?: ServiceCategory }): Promise<Service[]>;
  create(input: CreateServiceInput): Promise<Service>;
  update(id: string, input: UpdateServiceInput): Promise<Service>;
}

export interface IServiceRequestRepository {
  findById(id: string): Promise<ServiceRequest | null>;
  list(filter?: { memberId?: string; status?: ServiceRequestStatus; serviceId?: string }): Promise<ServiceRequest[]>;
  create(memberId: string, serviceId: string, notes?: string | null): Promise<ServiceRequest>;
  updateStatus(id: string, status: ServiceRequestStatus, reply?: string | null, assignedTo?: string | null): Promise<ServiceRequest>;
}
