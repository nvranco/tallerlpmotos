/**
 * Convierte un teléfono argentino escrito como venga ("11 6247-6073", "+54 9 11 ...",
 * "011 15 ...") al formato internacional que espera wa.me. Devuelve null si no alcanza.
 */
export function toWhatsappNumber(phone: string | null | undefined): string | null {
  if (!phone) return null;
  const raw = phone.trim();
  let digits = raw.replace(/\D/g, "");
  if (!digits) return null;

  // Número extranjero escrito con "+": se respeta.
  if (raw.startsWith("+") && !digits.startsWith("54")) {
    return digits.length >= 8 ? digits : null;
  }

  if (digits.startsWith("00")) digits = digits.slice(2);
  if (digits.startsWith("54")) digits = digits.slice(2);
  if (digits.startsWith("9") && digits.length === 11) digits = digits.slice(1);
  if (digits.startsWith("0")) digits = digits.slice(1);

  // "15" de celular intercalado después del código de área (11 15 xxxx xxxx).
  if (digits.length === 12) {
    for (const areaLength of [2, 3, 4]) {
      if (digits.slice(areaLength, areaLength + 2) === "15") {
        digits = digits.slice(0, areaLength) + digits.slice(areaLength + 2);
        break;
      }
    }
  }
  // "15 xxxx xxxx" suelto: se asume Buenos Aires.
  if (digits.length === 10 && digits.startsWith("15")) digits = `11${digits.slice(2)}`;

  return digits.length === 10 ? `549${digits}` : null;
}

export function whatsappUrl(phone: string | null | undefined, message?: string): string | null {
  const number = toWhatsappNumber(phone);
  if (!number) return null;
  const query = message ? `?text=${encodeURIComponent(message)}` : "";
  return `https://wa.me/${number}${query}`;
}
