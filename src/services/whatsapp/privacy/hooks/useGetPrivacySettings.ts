import useApi from "@lib/swr/useApi";
import { WA_ENDPOINTS } from "../../endpoints";
import type { PrivacySettings } from "../interfaces/privacy.type";

export default function useGetPrivacySettings() {
  return useApi<PrivacySettings>(WA_ENDPOINTS.privacySettings);
}
