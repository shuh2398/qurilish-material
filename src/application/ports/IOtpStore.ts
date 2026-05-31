// OTP saqlash uchun port (infra'da xotira yoki Redis bilan amalga oshiriladi)
export interface IOtpStore {
  set(key: string, code: string, ttlSec: number): Promise<void>;
  consume(key: string, code: string): Promise<boolean>; // mos kelsa true va o'chiriladi
}
