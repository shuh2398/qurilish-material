import type { PaymentProvider } from '../../domain/entities/Due';

// To'lov shlyuzi porti — Payme, Click yoki dev-stub uchun yagona interfeys
export interface InitiatePaymentInput {
  amount: bigint; // so'm
  description: string;
  // Tashqi tizim bizning Payment.id ni qaytarib qaytishi uchun:
  internalPaymentId: string;
  // Foydalanuvchini qaytarish URL (muvaffaqiyatdan keyin)
  returnUrl?: string;
}

export interface InitiatePaymentOutput {
  // Foydalanuvchi yo'naltirilishi kerak bo'lgan URL
  redirectUrl: string;
  // Provayder tomonidan berilgan tashqi ID (logga yoziladi)
  externalId?: string;
}

export interface IPaymentGateway {
  // Domain'dagi PaymentProvider qiymati (saqlash uchun ishlatiladi).
  // Dev-stub 'CASH' sifatida belgilanadi (DB enum'da DEV yo'q).
  readonly providerName: PaymentProvider;
  initiate(input: InitiatePaymentInput): Promise<InitiatePaymentOutput>;
}
