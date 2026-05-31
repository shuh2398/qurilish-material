import type { IPaymentGateway, InitiatePaymentInput, InitiatePaymentOutput } from '../../application/ports/IPaymentGateway';

// Dev rejimi uchun stub: webhook URL ni qaytaradi
// (foydalanuvchi ushbu URL ga kirsa, to'lov yakunlangan deb belgilanadi).
// Production'da PaymeGateway / ClickGateway shu interfeysni amalga oshiradi.
export class DevPaymentGateway implements IPaymentGateway {
  // Dev-stub Cash sifatida saqlanadi (DB enum'da DEV yo'q)
  readonly providerName = 'CASH' as const;

  constructor(private readonly publicBaseUrl: string) {}

  async initiate(input: InitiatePaymentInput): Promise<InitiatePaymentOutput> {
    // Simulyatsiya — public sahifa to'lovni "tasdiqlash" havolasini ko'rsatadi.
    // publicBaseUrl uchun /api/payments allaqachon mavjud
    const redirectUrl = `${this.publicBaseUrl}/dev-confirm?paymentId=${input.internalPaymentId}`;
    return { redirectUrl, externalId: `dev-${input.internalPaymentId.slice(0, 8)}` };
  }
}
