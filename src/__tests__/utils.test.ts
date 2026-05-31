import { normalizePhone, isValidUzPhone } from '../shared/utils/phone';
import { formatSom } from '../shared/utils/money';
import { canTransition } from '../domain/entities/Issue';
import { canTransitionProcurement } from '../domain/entities/Procurement';
import { canTransitionRequest } from '../domain/entities/Service';
import { isDuePayingType } from '../domain/entities/Member';

describe('shared/utils/phone', () => {
  test('9 raqamli telefon +998 bilan to\'ldiriladi', () => {
    expect(normalizePhone('904410707')).toBe('+998904410707');
  });
  test("formatdagi telefon (-) tozalanadi", () => {
    expect(normalizePhone('90-441-07-07')).toBe('+998904410707');
  });
  test('12 raqamli 998... format saqlanadi', () => {
    expect(normalizePhone('998904410707')).toBe('+998904410707');
  });
  test("noto'g'ri format undefined", () => {
    expect(normalizePhone('123')).toBeUndefined();
    expect(normalizePhone('')).toBeUndefined();
    expect(normalizePhone(null)).toBeUndefined();
  });
  test('isValidUzPhone', () => {
    expect(isValidUzPhone('904410707')).toBe(true);
    expect(isValidUzPhone('123')).toBe(false);
  });
});

describe('shared/utils/money', () => {
  test("BigInt so'mni formatlaydi", () => {
    expect(formatSom(1000000n)).toBe("1 000 000 so'm");
    expect(formatSom(5000n)).toBe("5 000 so'm");
    expect(formatSom(0n)).toBe("0 so'm");
  });
});

describe('domain status oqim qoidalari', () => {
  test('Issue: OPEN -> IN_REVIEW ruxsat', () => {
    expect(canTransition('OPEN', 'IN_REVIEW')).toBe(true);
  });
  test('Issue: RESOLVED -> OPEN rad etiladi', () => {
    expect(canTransition('RESOLVED', 'OPEN')).toBe(false);
  });
  test('Procurement: COLLECTING -> TENDERING ruxsat', () => {
    expect(canTransitionProcurement('COLLECTING', 'TENDERING')).toBe(true);
  });
  test('Procurement: COMPLETED dan boshqasiga o\'tilmaydi', () => {
    expect(canTransitionProcurement('COMPLETED', 'TENDERING')).toBe(false);
  });
  test('ServiceRequest: NEW -> ACCEPTED ruxsat', () => {
    expect(canTransitionRequest('NEW', 'ACCEPTED')).toBe(true);
  });
  test("ServiceRequest: ACCEPTED -> NEW rad etiladi", () => {
    expect(canTransitionRequest('ACCEPTED', 'NEW')).toBe(false);
  });
});

describe('Member toifasi (badal)', () => {
  test('A/B/V badal to\'laydi', () => {
    expect(isDuePayingType('A')).toBe(true);
    expect(isDuePayingType('B')).toBe(true);
    expect(isDuePayingType('V')).toBe(true);
  });
  test('K/O badalsiz', () => {
    expect(isDuePayingType('K')).toBe(false);
    expect(isDuePayingType('O')).toBe(false);
  });
});
