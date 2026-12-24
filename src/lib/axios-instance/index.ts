import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios";
import config from "@constants/config";
import { clearTokens, getRefreshToken, getToken, setTokens } from "@helpers/token";

const baseURL = `${config.BASE_API_URL}/${config.BASE_API_VERSION}`;

type Retried = InternalAxiosRequestConfig & { _retried?: boolean };

/** Satu refresh berjalan sekaligus; permintaan 401 lain menunggu hasil yang sama */
let refreshing: Promise<string | null> | undefined;

function refreshToken() {
  refreshing ??= (async () => {
    const refresh = getRefreshToken();
    if (!refresh) return null;

    try {
      const { data } = await axios.post(`${baseURL}/auth/refresh`, { refresh_token: refresh });
      setTokens(data.data);

      return data.data.token as string;
    } catch {
      return null;
    }
  })().finally(() => {
    refreshing = undefined;
  });

  return refreshing;
}

function endSession() {
  clearTokens();
  /** Guard di route membaca cookie; muat ulang agar diarahkan ke /login */
  if (location.pathname !== "/login") location.assign("/login");
}

export default function axiosInstance({ withToken }: { withToken: boolean }) {
  const instance = axios.create({ baseURL });

  if (!withToken) return instance;

  instance.interceptors.request.use((request) => {
    const token = getToken();
    if (token) request.headers.Authorization = `Bearer ${token}`;

    return request;
  });

  instance.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
      const original = error.config as Retried | undefined;
      if (error.response?.status !== 401 || !original || original._retried) return Promise.reject(error);

      original._retried = true;
      const token = await refreshToken();
      if (!token) {
        endSession();

        return Promise.reject(error);
      }

      original.headers.Authorization = `Bearer ${token}`;

      return instance(original);
    },
  );

  return instance;
}
