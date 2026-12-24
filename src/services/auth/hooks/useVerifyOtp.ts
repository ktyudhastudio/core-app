import axiosInstance from "@lib/axios-instance";
import { getRequestError } from "@helpers/request-error";
import { setTokens } from "@helpers/token";
import type { ApiResponse, TokenPair } from "../interfaces/auth.type";

export default function useVerifyOtp() {
  return async (whatsapp: string, oneTimePassword: string) => {
    try {
      const response = await axiosInstance({ withToken: false }).post<ApiResponse<TokenPair>>("/auth/otp/verify", {
        whatsapp,
        one_time_password: oneTimePassword,
      });
      setTokens(response.data.data);

      return { response, error: null };
    } catch (err) {
      return { response: null, error: getRequestError(err) };
    }
  };
}
