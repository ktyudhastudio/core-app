import useApi from "@lib/swr/useApi";
import type { Dashboard } from "../interfaces/dashboard.type";

export default function useGetDashboard() {
  return useApi<Dashboard>("/dashboard");
}
