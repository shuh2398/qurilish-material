export function currentYear(): number {
  return new Date().getFullYear();
}

export function daysUntil(date: Date): number {
  const ms = date.getTime() - Date.now();
  return Math.ceil(ms / (1000 * 60 * 60 * 24));
}

export function formatDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}
