import useMutation from "@lib/swr/useMutation";
import { keyMatch } from "@lib/swr/useApi";
import type { SendMediaPayload } from "../interfaces/send-media.type";

export default function useSendMedia() {
  const { send, pending } = useMutation();

  const sendMedia = ({ to, caption, file }: SendMediaPayload) => {
    const body = new FormData();
    body.append("to", to);
    body.append("caption", caption);
    body.append("file", file);

    return send("post", "/whatsapp/media", body, keyMatch("/whatsapp/"));
  };

  return { sendMedia, pending };
}
