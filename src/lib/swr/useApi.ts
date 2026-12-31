import useSWR from "swr";
import axiosInstance from "@lib/axios-instance";
import { devicePath } from "@services/whatsapp/device/path";
import useGlobalStore from "@store/useStore";
import { getRequestError } from "@helpers/request-error";
import type { Envelope } from "./types";

export type Params = Record<string, string | number | boolean | undefined>;

const clean = (params?: Params) => Object.fromEntries(Object.entries(params ?? {}).filter(([, v]) => v !== undefined && v !== ""));

/** Kunci cache SWR; dipakai juga oleh `keyMatch` untuk menyegarkan daftar setelah mutasi */
const keyOf = (path: string, params?: Params) => JSON.stringify([path, clean(params)]);

/** Regex penyegar cache untuk semua permintaan di bawah `path` */
export const keyMatch = (path: string) => new RegExp(`^\\["${path.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&")}`);

/** GET dengan SWR; `path` null menunda permintaan */
export default function useApi<T>(rawPath: string | null, params?: Params) {
  const deviceId = useGlobalStore((state) => state.deviceId);
  const path = rawPath && devicePath(rawPath, deviceId);
  const fetcher = async () => (await axiosInstance({ withToken: true }).get<Envelope<T>>(path!, { params: clean(params) })).data;
  const { data, error, isLoading, mutate } = useSWR(path ? keyOf(path, params) : null, fetcher, { keepPreviousData: true, revalidateOnFocus: false });

  return { data: data?.data, pagination: data?.pagination, envelope: data, error: error ? getRequestError(error) : undefined, loading: isLoading, reload: mutate };
}
