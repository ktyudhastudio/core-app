import useApi from "@lib/swr/useApi";
import type { Broadcast } from "../interfaces/broadcast.type";

export default function useGetBroadcast(batchId: string | null) {
  return useApi<Broadcast>(batchId ? `/whatsapp/broadcasts/${batchId}` : null);
}
