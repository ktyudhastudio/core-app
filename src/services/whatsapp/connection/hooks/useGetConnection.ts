import useSWR from "swr";
import axiosInstance from "@lib/axios-instance";
import { getRequestError } from "@helpers/request-error";
import type { Envelope } from "@lib/swr/types";
import { WA_ENDPOINTS } from "../../endpoints";
import { devicePath } from "../../device/path";
import useGlobalStore from "@store/useStore";
import type { Connection } from "../interfaces/connection.type";

const fallback = (connected: boolean): Connection => ({
  state: connected ? "open" : "close",
  connected,
  qr: null,
  qrImage: null,
  qrExpiresAt: null,
  pairingCode: null,
  me: null,
  lastDisconnect: null,
});

/** Status sambungan WhatsApp; polling 2,5 dtk selama belum tersambung. Jatuh ke GET /whatsapp/status bila endpoint koneksi 403/404. */
export default function useGetConnection() {
  const deviceId = useGlobalStore((state) => state.deviceId);
  const fetcher = async (): Promise<{ connection: Connection; legacy: boolean }> => {
    const http = axiosInstance({ withToken: true });
    try {
      return { connection: (await http.get<Envelope<Connection>>(devicePath(WA_ENDPOINTS.connection, deviceId))).data.data, legacy: false };
    } catch (err) {
      const code = (err as { response?: { status?: number } }).response?.status;
      if (code !== 403 && code !== 404) throw err;
      const status = await http.get<Envelope<{ connected: boolean }>>(devicePath(WA_ENDPOINTS.status, deviceId));

      return { connection: fallback(status.data.data.connected), legacy: true };
    }
  };
  const { data, error, isLoading, mutate } = useSWR(["whatsapp-connection", deviceId], fetcher, {
    revalidateOnFocus: false,
    refreshInterval: (latest) => (latest?.connection.connected ? 0 : 2500),
  });

  return { data: data?.connection, legacy: data?.legacy ?? false, error: error ? getRequestError(error) : undefined, loading: isLoading, reload: mutate };
}
