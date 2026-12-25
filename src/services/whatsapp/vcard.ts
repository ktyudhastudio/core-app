/** vCard 3.0 minimal untuk kartu kontak WhatsApp */
export const toVcard = (name: string, phone: string) => {
  const digits = phone.replace(/\D/g, "");

  return `BEGIN:VCARD\nVERSION:3.0\nFN:${name}\nTEL;type=CELL;waid=${digits}:+${digits}\nEND:VCARD`;
};
