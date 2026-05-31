import { env } from './env';
import type { MemberType } from '../../domain/entities/Member';

// A'zolik toifasiga ko'ra yillik badal (so'm). K va O — badalsiz.
export const DUE_BY_TYPE: Record<MemberType, number> = {
  A: env.DUE_TYPE_A,
  B: env.DUE_TYPE_B,
  V: env.DUE_TYPE_V,
  K: 0,
  O: 0,
};

// Biznes muddatlari (kun)
export const CERT_ALERT_DAYS = 30;
export const DUE_REMINDER_1_DAYS = 30;
export const DUE_REMINDER_2_DAYS = 90;
export const DUE_SUSPEND_DAYS = 180;

// Ustav: monopoliyaga qarshi ovoz cheklovi
export const MAX_VOTE_SHARE = 0.15;
