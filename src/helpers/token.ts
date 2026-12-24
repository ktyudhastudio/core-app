import Cookies from "js-cookie";
import { REFRESH_TOKEN_KEY, TOKEN_KEY } from "@constants/auth";
import type { TokenPair } from "@services/auth/interfaces/auth.type";

export const getToken = () => Cookies.get(TOKEN_KEY);
export const getRefreshToken = () => Cookies.get(REFRESH_TOKEN_KEY);
export const isLoggedIn = () => !!getToken();

export function setTokens({ token, refresh_token }: Pick<TokenPair, "token" | "refresh_token">) {
  Cookies.set(TOKEN_KEY, token);
  Cookies.set(REFRESH_TOKEN_KEY, refresh_token);
}

export function clearTokens() {
  Cookies.remove(TOKEN_KEY);
  Cookies.remove(REFRESH_TOKEN_KEY);
}
