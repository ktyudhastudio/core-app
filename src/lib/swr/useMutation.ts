import { useState } from "react";
import axiosInstance from "@lib/axios-instance";
import { getFieldErrors, getRequestError } from "@helpers/request-error";
import { devicePath } from "@services/whatsapp/device/path";
import useGlobalStore from "@store/useStore";
import useRevalidateMutation from "./useRevalidateMutation";
import type { ActionResult, Envelope } from "./types";

type Method = "post" | "put" | "patch" | "delete";

/** Pemanggil mutasi bersama untuk hook per fitur; `refresh` = daftar yang disegarkan setelah berhasil */
export default function useMutation() {
  const revalidate = useRevalidateMutation();
  const [pending, setPending] = useState(false);
  const deviceId = useGlobalStore((state) => state.deviceId);

  const send = async <T = unknown>(method: Method, path: string, body?: unknown, refresh?: RegExp): Promise<ActionResult<T>> => {
    setPending(true);
    try {
      const response = await axiosInstance({ withToken: true }).request<Envelope<T>>({ method, url: devicePath(path, deviceId), data: body });
      if (refresh) await revalidate(refresh);

      return { data: response.data.data, error: null, fields: {} };
    } catch (err) {
      return { data: null, error: getRequestError(err), fields: getFieldErrors(err) };
    } finally {
      setPending(false);
    }
  };

  return { send, pending };
}
