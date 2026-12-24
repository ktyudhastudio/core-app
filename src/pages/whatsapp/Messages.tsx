import { useState, type FormEvent } from "react";
import { Send } from "lucide-react";
import PageMeta from "@components/common/PageMeta";
import Box, { BOX_PANEL, PANEL } from "@components/ui/Box";
import Button from "@components/ui/Button";
import Field from "@components/ui/Field";
import { Textarea } from "@components/ui/Input";
import { toaster } from "@components/ui/Toaster";
import { cn } from "@helpers/cn";
import Recipient from "@modules/whatsapp/Recipient";
import useSendMessage from "@services/whatsapp/message/hooks/useSendMessage";

export default function MessagesPage() {
  const { sendMessage, pending } = useSendMessage();
  const [to, setTo] = useState("");
  const [message, setMessage] = useState("");
  const [fields, setFields] = useState<Record<string, string>>({});

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const result = await sendMessage({ to, message });
    if (result.error) {
      setFields(result.fields);
      if (!Object.keys(result.fields).length) toaster.error({ title: "Message not sent", description: result.error });

      return;
    }
    setFields({});
    setMessage("");
    toaster.success({ title: "Message sent", description: "Delivered." });
  };

  return (
    <>
      <PageMeta title="Send message" />
      <Box className={cn("mx-auto flex max-w-2xl flex-col gap-2 p-2 pt-2", BOX_PANEL)}>
        <div className="flex min-h-8 items-center px-3">
          <h1 className="font-medium text-foreground">Send a WhatsApp message</h1>
        </div>
        <form onSubmit={submit} noValidate className={cn("flex flex-col gap-5 p-5", PANEL)}>
          <Recipient id="wa-to" autoFocus error={fields.to} onChange={setTo} />
          <Field label="Message" htmlFor="wa-message" error={fields.message} description={`${message.length} / 4096`}>
            <Textarea id="wa-message" rows={5} maxLength={4096} value={message} aria-invalid={fields.message ? true : undefined} onChange={(e) => setMessage(e.target.value)} />
          </Field>
          <Button type="submit" className="self-end" disabled={pending || !to || !message}>
            <Send />
            {pending ? "Sending..." : "Send message"}
          </Button>
        </form>
      </Box>
    </>
  );
}
