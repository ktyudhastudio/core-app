import useApi from "@lib/swr/useApi";
import { WA_ENDPOINTS } from "../../endpoints";

export default function useGetBlocklist() {
  return useApi<string[]>(WA_ENDPOINTS.privacyBlocklist);
}
