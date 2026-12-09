/** Normalize RO / international phone to digits for wa.me */
export function phoneToWhatsAppDigits(raw: string | null | undefined): string | null {
  if (!raw) return null;
  let digits = raw.replace(/[^\d+]/g, "");
  if (digits.startsWith("+")) digits = digits.slice(1);
  digits = digits.replace(/\D/g, "");
  if (!digits) return null;
  // 07xx… → 407xx…
  if (digits.startsWith("0") && digits.length === 10) {
    digits = `4${digits}`;
  }
  // 7xx… (9 digits) → 407xx…
  if (digits.length === 9 && digits.startsWith("7")) {
    digits = `40${digits}`;
  }
  if (digits.length < 10) return null;
  return digits;
}

export function whatsAppUrl(
  phone: string | null | undefined,
  text?: string,
): string | null {
  const digits = phoneToWhatsAppDigits(phone);
  if (!digits) return null;
  const base = `https://wa.me/${digits}`;
  if (!text?.trim()) return base;
  return `${base}?text=${encodeURIComponent(text.trim())}`;
}

export function normalizeWebsiteUrl(raw: string | null | undefined): string | null {
  if (!raw?.trim()) return null;
  const v = raw.trim();
  if (/^https?:\/\//i.test(v)) return v;
  return `https://${v}`;
}
