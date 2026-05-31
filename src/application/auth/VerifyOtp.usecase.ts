import type { IMemberRepository } from '../../domain/repositories/IMemberRepository';
import type { IOtpStore } from '../ports/IOtpStore';
import type { ITokenService } from '../ports/ITokenService';
import type { Member } from '../../domain/entities/Member';
import { DomainError, NotFoundError } from '../../domain/errors/DomainError';
import { normalizePhone } from '../../shared/utils/phone';

export interface VerifyOtpInput {
  rawPhone: string;
  code: string;
}
export interface VerifyOtpOutput {
  token: string;
  member: Member;
}

const TOKEN_TTL_SEC = 60 * 60 * 24 * 7; // 7 kun

export class VerifyOtpUseCase {
  constructor(
    private readonly members: IMemberRepository,
    private readonly otp: IOtpStore,
    private readonly tokens: ITokenService
  ) {}

  async execute({ rawPhone, code }: VerifyOtpInput): Promise<VerifyOtpOutput> {
    const phone = normalizePhone(rawPhone);
    if (!phone) throw new DomainError("Telefon raqami noto'g'ri formatda");

    const ok = await this.otp.consume(phone, code);
    if (!ok) throw new DomainError("OTP kodi noto'g'ri yoki muddati tugagan");

    const member = await this.members.findByPhone(phone);
    if (!member) throw new NotFoundError("A'zo topilmadi");

    const token = this.tokens.sign({ sub: member.id, role: 'MEMBER' }, TOKEN_TTL_SEC);
    return { token, member };
  }
}
