import type { IMemberRepository } from '../../domain/repositories/IMemberRepository';
import type { IOtpStore } from '../ports/IOtpStore';
import { NotFoundError, DomainError } from '../../domain/errors/DomainError';
import { normalizePhone } from '../../shared/utils/phone';

export interface RequestOtpInput {
  rawPhone: string;
}
export interface RequestOtpOutput {
  phone: string;
  ttlSec: number;
  // Dev rejimida OTP javobda qaytadi (SMS gateway hali yo'q).
  devOtp?: string;
}

const OTP_TTL_SEC = 300; // 5 daqiqa

export class RequestOtpUseCase {
  constructor(
    private readonly members: IMemberRepository,
    private readonly otp: IOtpStore,
    private readonly isProduction: boolean
  ) {}

  async execute({ rawPhone }: RequestOtpInput): Promise<RequestOtpOutput> {
    const phone = normalizePhone(rawPhone);
    if (!phone) throw new DomainError("Telefon raqami noto'g'ri formatda");

    const member = await this.members.findByPhone(phone);
    if (!member) {
      throw new NotFoundError(
        `Telefon ${phone} bo'yicha a'zo topilmadi. Uyushma ma'muriyatiga murojaat qiling.`
      );
    }

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    await this.otp.set(phone, code, OTP_TTL_SEC);

    return {
      phone,
      ttlSec: OTP_TTL_SEC,
      devOtp: this.isProduction ? undefined : code,
    };
  }
}
