/** `/whatsapp/x` → `/whatsapp/devices/{id}/x`; tanpa id, core-hub memakai device default. CRUD device tidak diubah. */
export const devicePath = (path: string, deviceId: string) =>
  deviceId ? path.replace(/^\/whatsapp\/(?!devices(?:\/|$))/, `/whatsapp/devices/${deviceId}/`) : path;
