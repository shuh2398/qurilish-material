// Telefonni +998XXXXXXXXX formatiga keltirish; ishonchsiz bo'lsa undefined
export function normalizePhone(raw?: string | null): string | undefined {
  if (!raw) return undefined;
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('998')) return `+${digits}`;
  if (digits.length === 9) return `+998${digits}`;
  return undefined;
}

export function isValidUzPhone(raw?: string | null): boolean {
  return normalizePhone(raw) !== undefined;
}
