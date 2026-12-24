import axiosInstance from "@lib/axios-instance";
import { clearTokens } from "@helpers/token";

export default function useLogout() {
  return async () => {
    try {
      await axiosInstance({ withToken: true }).post("/auth/logout");
    } finally {
      clearTokens();
    }
  };
}
