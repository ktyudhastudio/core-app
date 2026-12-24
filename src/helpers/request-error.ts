import { isAxiosError } from "axios";

type Failure = { message?: string; errors?: Record<string, string[] | string> };

const failureOf = (error: unknown) => (isAxiosError<Failure>(error) ? error.response?.data : undefined);

export const getRequestError = (error: unknown) => {
  if (!isAxiosError(error)) return "Terjadi kesalahan";
  if ((error.response?.status ?? 0) >= 500) return "Server error";
  if (error.response?.status === 403) return "Anda tidak punya izin untuk aksi ini";

  const data = failureOf(error);
  const first = Object.values(data?.errors ?? {})[0];

  return (Array.isArray(first) ? first[0] : first) ?? data?.message ?? "Terjadi kesalahan";
};

/** Galat per kolom dari validasi BE: { name: "…" } */
export const getFieldErrors = (error: unknown): Record<string, string> =>
  Object.fromEntries(Object.entries(failureOf(error)?.errors ?? {}).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value]));
