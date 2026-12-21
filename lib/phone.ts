export function normalizePakistanPhone(value: string): string | null {
  const digits = value.replace(/[\s()+-]/g, '');
  if (/^03\d{9}$/.test(digits)) return `92${digits.slice(1)}`;
  if (/^923\d{9}$/.test(digits)) return digits;
  if (/^00923\d{9}$/.test(digits)) return digits.slice(2);
  return null;
}
