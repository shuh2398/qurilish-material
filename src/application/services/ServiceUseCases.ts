import type {
  IServiceRepository,
  IServiceRequestRepository,
  CreateServiceInput,
  UpdateServiceInput,
} from '../../domain/repositories/IServiceRepository';
import type { Service, ServiceRequest, ServiceRequestStatus, ServiceCategory } from '../../domain/entities/Service';
import { canTransitionRequest } from '../../domain/entities/Service';
import { DomainError, NotFoundError } from '../../domain/errors/DomainError';

// ─── Service CRUD (admin) ─────────────────────────────────────────────────────
export class CreateServiceUseCase {
  constructor(private readonly repo: IServiceRepository) {}
  async execute(input: CreateServiceInput): Promise<Service> {
    if (!input.name.trim()) throw new DomainError("Xizmat nomi bo'sh bo'lmasligi kerak");
    if (!input.description.trim()) throw new DomainError("Tavsif bo'sh bo'lmasligi kerak");
    return this.repo.create(input);
  }
}

export class UpdateServiceUseCase {
  constructor(private readonly repo: IServiceRepository) {}
  async execute(id: string, input: UpdateServiceInput): Promise<Service> {
    const existing = await this.repo.findById(id);
    if (!existing) throw new NotFoundError('Xizmat topilmadi');
    return this.repo.update(id, input);
  }
}

export class ListServicesUseCase {
  constructor(private readonly repo: IServiceRepository) {}
  execute(filter?: { activeOnly?: boolean; category?: ServiceCategory }): Promise<Service[]> {
    return this.repo.list(filter);
  }
}

// ─── Service Requests ─────────────────────────────────────────────────────────
export class RequestServiceUseCase {
  constructor(
    private readonly services: IServiceRepository,
    private readonly requests: IServiceRequestRepository
  ) {}

  async execute(memberId: string, serviceId: string, notes?: string | null): Promise<ServiceRequest> {
    const s = await this.services.findById(serviceId);
    if (!s) throw new NotFoundError('Xizmat topilmadi');
    if (!s.isActive) throw new DomainError("Xizmat hozircha faol emas");
    return this.requests.create(memberId, serviceId, notes);
  }
}

export class ListServiceRequestsUseCase {
  constructor(private readonly repo: IServiceRequestRepository) {}
  execute(filter?: { memberId?: string; status?: ServiceRequestStatus; serviceId?: string }): Promise<ServiceRequest[]> {
    return this.repo.list(filter);
  }
}

export class UpdateServiceRequestStatusUseCase {
  constructor(private readonly repo: IServiceRequestRepository) {}
  async execute(id: string, status: ServiceRequestStatus, reply?: string | null, assignedTo?: string | null): Promise<ServiceRequest> {
    const existing = await this.repo.findById(id);
    if (!existing) throw new NotFoundError('Ariza topilmadi');
    if (!canTransitionRequest(existing.status, status)) {
      throw new DomainError(`${existing.status} → ${status} o'tishi mumkin emas`);
    }
    return this.repo.updateStatus(id, status, reply, assignedTo);
  }
}

export class CancelMyServiceRequestUseCase {
  constructor(private readonly repo: IServiceRequestRepository) {}
  async execute(id: string, memberId: string): Promise<ServiceRequest> {
    const r = await this.repo.findById(id);
    if (!r) throw new NotFoundError('Ariza topilmadi');
    if (r.memberId !== memberId) throw new DomainError("Bu ariza sizga tegishli emas");
    if (r.status !== 'NEW' && r.status !== 'ACCEPTED') {
      throw new DomainError(`${r.status} holatidagi arizani bekor qilib bo'lmaydi`);
    }
    return this.repo.updateStatus(id, 'CANCELLED');
  }
}
