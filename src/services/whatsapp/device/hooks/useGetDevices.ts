import useApi, { type Params } from "@lib/swr/useApi";
import type { Device } from "../interfaces/device.type";

export default function useGetDevices(params?: Params, enabled = true) {
  return useApi<Device[]>(enabled ? "/whatsapp/devices" : null, params);
}
