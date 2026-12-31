import useMutation from "@lib/swr/useMutation";
import { keyMatch } from "@lib/swr/useApi";

export default function useDeleteDevice() {
  const { send, pending } = useMutation();
  const deleteDevice = (id: string) => send("delete", `/whatsapp/devices/${id}`, undefined, keyMatch("/whatsapp/devices"));

  return { deleteDevice, pending };
}
