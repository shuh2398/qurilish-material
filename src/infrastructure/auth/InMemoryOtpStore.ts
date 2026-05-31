import type { IOtpStore } from '../../application/ports/IOtpStore';

interface Entry {
  code: string;
  expiresAt: number;
}

// Xotira-asosli OTP saqlash (dev). Produksiyada Redis bilan almashtiriladi.
export class InMemoryOtpStore implements IOtpStore {
  private store = new Map<string, Entry>();

  async set(key: string, code: string, ttlSec: number): Promise<void> {
    this.store.set(key, { code, expiresAt: Date.now() + ttlSec * 1000 });
  }

  async consume(key: string, code: string): Promise<boolean> {
    const e = this.store.get(key);
    if (!e) return false;
    if (Date.now() > e.expiresAt) {
      this.store.delete(key);
      return false;
    }
    if (e.code !== code) return false;
    this.store.delete(key);
    return true;
  }
}
