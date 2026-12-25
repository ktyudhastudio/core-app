/** Sama dengan normalisasi di core-hub: 0812…, 812…, +62 812… → 62812… */
export function normalizeWhatsapp(input: string) {
  const digits = input.replace(/\D/g, "");
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  if (digits.startsWith("8")) return `62${digits}`;

  return digits;
}

/** Nomor nasional (tanpa 62/0) dari isian pengguna, dibatasi 13 digit */
export const nationalDigits = (input: string) => input.replace(/\D/g, "").replace(/^(62|0)/, "").slice(0, 13);

/** 81234567890 → 812 3456 7890 */
export const formatNational = (digits: string) => [digits.slice(0, 3), digits.slice(3, 7), digits.slice(7)].filter(Boolean).join(" ");

export const isValidWhatsapp = (normalized: string) => /^628\d{8,11}$/.test(normalized);

/** 6281234567890 → +62 812 •••• 890 */
export function maskWhatsapp(normalized: string) {
  const national = normalized.replace(/^62/, "");
  if (national.length < 7) return `+62 ${national}`;

  return `+62 ${national.slice(0, 3)} ${"•".repeat(Math.max(national.length - 6, 3))} ${national.slice(-3)}`;
}

/** Tujuan untuk ditampilkan: grup tetap berlabel, nomor 62… jadi +62 812 3456 7890 */
export function displayRecipient(to: string) {
  if (to.endsWith("@g.us")) return `Group ${to.replace("@g.us", "")}`;
  const digits = to.replace(/\D/g, "");

  return digits.startsWith("62") ? `+62 ${formatNational(digits.slice(2))}` : to;
}

/** Pecah tempelan nomor (baris/koma/titik koma/spasi) menjadi tujuan unik siap kirim; yang tak valid dikembalikan terpisah */
export function parseRecipients(raw: string) {
  const valid = new Set<string>();
  const invalid: string[] = [];
  for (const token of raw.split(/[\n,;]+/).map((t) => t.trim()).filter(Boolean)) {
    if (token.includes("@")) {
      valid.add(token);
      continue;
    }
    const normalized = normalizeWhatsapp(token);
    if (isValidWhatsapp(normalized)) valid.add(normalized);
    else invalid.push(token);
  }

  return { valid: [...valid], invalid };
}

/** Nomor 62… → JID pengguna */
export const toUserJid = (normalized: string) => `${normalized}@s.whatsapp.net`;

/** JID pengguna/grup untuk ditampilkan */
export const displayJid = (jid: string) => displayRecipient(jid.replace(/@(s\.whatsapp\.net|lid)$/, ""));

/** Nomor atau JID dari isian → JID siap kirim; null bila tak valid */
export function parseJid(input: string): string | null {
  const value = input.trim();
  if (!value) return null;
  if (value.includes("@")) return value;
  const normalized = normalizeWhatsapp(value);

  return isValidWhatsapp(normalized) ? toUserJid(normalized) : null;
}
