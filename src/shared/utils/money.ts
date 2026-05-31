// So'm summasini (BigInt yoki number) o'qiladigan formatga keltirish
export function formatSom(amount: bigint | number): string {
  const n = typeof amount === 'bigint' ? amount : BigInt(Math.round(amount));
  const s = n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return `${s} so'm`;
}
