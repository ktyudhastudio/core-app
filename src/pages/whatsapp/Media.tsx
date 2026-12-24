import { useState, type FormEvent } from "react";
import { Paperclip, Send } from "lucide-react";
import PageMeta from "@components/common/PageMeta";
import Box, { BOX_PANEL, PANEL } from "@components/ui/Box";
import Button from "@components/ui/Button";
import Field from "@components/ui/Field";
import Dropzone from "@components/ui/Dropzone";
import { Textarea } from "@components/ui/Input";
import { toaster } from "@components/ui/Toaster";
import { cn } from "@helpers/cn";
import Recipient from "@modules/whatsapp/Recipient";
import useSendMedia from "@services/whatsapp/media/hooks/useSendMedia";

const MAX_KB = 16384;

export default function MediaPage() {
  const { sendMedia, pending } = useSendMedia();
  const [to, setTo] = useState("");
  const [caption, setCaption] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [fields, setFields] = useState<Record<string, string>>({});

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const file = files[0];
    if (!file) return setFields({ file: "Choose a file to send." });

    const result = await sendMedia({ to, caption, file });
    if (result.error) {
      setFields(result.fields);
      if (!Object.keys(result.fields).length) toaster.error({ title: "Media not sent", description: result.error });

      return;
    }
    setFields({});
    setFiles([]);
    setCaption("");
    toaster.success({ title: "Media sent", description: "Delivered." });
  };

  return (
    <>
      <PageMeta title="Send media" />
      <Box className={cn("mx-auto flex max-w-2xl flex-col gap-2 p-2 pt-2", BOX_PANEL)}>
        <div className="flex min-h-8 items-center px-3">
          <h1 className="font-medium text-foreground">Send a file on WhatsApp</h1>
        </div>
        <form onSubmit={submit} noValidate className={cn("flex flex-col gap-5 p-5", PANEL)}>
          <Recipient id="media-to" autoFocus error={fields.to} onChange={setTo} />
          <Field label="File">
            <Dropzone files={files} onChange={(next) => (setFields({}), setFiles(next))} maxSizeKb={MAX_KB} error={fields.file} onReject={(message) => setFields({ file: message })} disabled={pending} />
          </Field>
          <Field label="Caption" htmlFor="media-caption" error={fields.caption} description="Optional">
            <Textarea id="media-caption" rows={3} maxLength={1024} value={caption} onChange={(e) => setCaption(e.target.value)} />
          </Field>
          <Button type="submit" className="self-end" disabled={pending || !to || files.length === 0}>
            {pending ? <Send /> : <Paperclip />}
            {pending ? "Sending..." : "Send file"}
          </Button>
        </form>
      </Box>
    </>
  );
}
