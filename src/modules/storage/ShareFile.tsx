import { useState } from "react";
import FormSheet from "@components/common/FormSheet";
import Field from "@components/ui/Field";
import { Textarea } from "@components/ui/Input";
import Recipient from "@modules/whatsapp/Recipient";
import { toaster } from "@components/ui/Toaster";
import useSendMessage from "@services/whatsapp/message/hooks/useSendMessage";
import type { StoredFile } from "@services/storage/file/interfaces/file.type";

/** Kirim tautan file lewat WhatsApp (memakai endpoint pesan teks core-hub) */
function Form({ file, onClose }: { file: StoredFile; onClose: () => void }) {
  const { sendMessage, pending } = useSendMessage();
  const [to, setTo] = useState("");
  const [message, setMessage] = useState(`${file.name}\n${file.url}`);
  const [fields, setFields] = useState<Record<string, string>>({});

  const submit = async () => {
    const result = await sendMessage({ to, message });
    if (result.error) {
      setFields(result.fields);
      if (!Object.keys(result.fields).length) toaster.error({ title: "Not sent", description: result.error });

      return;
    }
    toaster.success({ title: "Link sent", description: "Delivered." });
    onClose();
  };

  return (
    <FormSheet open onClose={onClose} title="Send via WhatsApp" description={file.name} submitLabel="Send link" pending={pending} disabled={!to || !message} onSubmit={submit}>
      <Recipient id="share-to" autoFocus error={fields.to} onChange={setTo} />
      <Field label="Message" htmlFor="share-message" error={fields.message}>
        <Textarea id="share-message" rows={5} value={message} onChange={(e) => setMessage(e.target.value)} />
      </Field>
    </FormSheet>
  );
}

export default function ShareFile({ file, onClose }: { file: StoredFile | null; onClose: () => void }) {
  return file ? <Form key={`${file.folder}/${file.name}`} file={file} onClose={onClose} /> : null;
}
