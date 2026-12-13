/**
 * Hong Kong phone number handling. Safe to import from client and server code.
 * Accepts "9123 4567", "91234567", "+852 9123 4567", "852-9123-4567", "00852 91234567".
 * Returns the canonical form "+85291234567", or null when it isn't a valid number.
 */
export function normaliseHkPhone(input: string): string | null {
  let digits = input.replace(/[\s\-().]/g, "");
  if (digits.startsWith("+")) digits = digits.slice(1);
  if (digits.startsWith("00")) digits = digits.slice(2);
  if (digits.startsWith("852") && digits.length === 11) digits = digits.slice(3);
  if (!/^\d{8}$/.test(digits)) return null;
  // Hong Kong numbers don't start with 0 or 1, and 4 is unused.
  if (!/^[235-9]/.test(digits)) return null;
  return `+852${digits}`;
}

/** "+85291234567" to "9123 4567" for display. */
export function formatHkPhone(canonical: string): string {
  const d = canonical.replace(/^\+852/, "");
  return d.length === 8 ? `${d.slice(0, 4)} ${d.slice(4)}` : canonical;
}
