import axiosInstance from "@lib/axios-instance";
import { getRequestError } from "@helpers/request-error";

export default function useRequestOtp() {
  return async (whatsapp: string) => {
    try {
      const response = await axiosInstance({ withToken: false }).post("/auth/otp/request", { whatsapp });

      return { response, error: null };
    } catch (err) {
      return { response: null, error: getRequestError(err) };
    }
  };
}
