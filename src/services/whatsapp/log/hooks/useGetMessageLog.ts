import useApi, { type Params } from "@lib/swr/useApi";
import type { WhatsappLog } from "../interfaces/log.type";

export default function useGetMessageLog(params?: Params, enabled = true) {
  return useApi<WhatsappLog[]>(enabled ? "/whatsapp/messages" : null, params);
}
