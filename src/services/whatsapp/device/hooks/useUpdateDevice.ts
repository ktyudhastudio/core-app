import useMutation from "@lib/swr/useMutation";
import { keyMatch } from "@lib/swr/useApi";
import type { Device, DevicePayload } from "../interfaces/device.type";

export default function useUpdateDevice() {
  const { send, pending } = useMutation();
  const updateDevice = (id: string, payload: Partial<DevicePayload>) => send<Device>("patch", `/whatsapp/devices/${id}`, payload, keyMatch("/whatsapp/devices"));

  return { updateDevice, pending };
}
