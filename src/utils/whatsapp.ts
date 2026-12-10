export function whatsappUrl(value: string | null | undefined, message?: string): string | null {
  const raw = value?.trim() ?? "";
  const digits = raw.replace(/\D/g, "");
  if (!digits) return null;

  const phone = raw.startsWith("+")
    ? digits
    : digits.startsWith("00")
      ? digits.slice(2)
      : digits.startsWith("62")
        ? digits
        : digits.startsWith("0")
          ? `62${digits.slice(1)}`
          : `62${digits}`;
  if (!/^[1-9]\d{7,14}$/.test(phone)) return null;

  const query = message ? `?text=${encodeURIComponent(message)}` : "";
  return `https://wa.me/${phone}${query}`;
}
