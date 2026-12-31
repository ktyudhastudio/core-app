import useMutation from "@lib/swr/useMutation";
import { keyMatch } from "@lib/swr/useApi";
import type { Device, DevicePayload } from "../interfaces/device.type";

export default function useCreateDevice() {
  const { send, pending } = useMutation();
  const createDevice = (payload: DevicePayload) => send<Device>("post", "/whatsapp/devices", payload, keyMatch("/whatsapp/devices"));

  return { createDevice, pending };
}
