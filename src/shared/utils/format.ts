export function truncate(text: string, max = 100): string {
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

export function joinNonEmpty(parts: (string | undefined | null | false)[], sep = '\n'): string {
  return parts.filter(Boolean).join(sep);
}
