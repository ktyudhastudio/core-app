import useApi from "@lib/swr/useApi";
import type { WhatsappStatus } from "../interfaces/status.type";

export default function useGetWhatsappStatus() {
  return useApi<WhatsappStatus>("/whatsapp/status");
}
