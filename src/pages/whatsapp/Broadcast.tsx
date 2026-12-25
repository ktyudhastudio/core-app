import { useState, type FormEvent } from "react";
import { CheckCircle2, Megaphone } from "lucide-react";
import Segmented from "@components/ui/Segmented";
import StatusAndLists from "@modules/whatsapp/broadcast/StatusAndLists";
import PageMeta from "@components/common/PageMeta";
import Badge from "@components/ui/Badge";
import Box, { BOX_PANEL, PANEL } from "@components/ui/Box";
import Button from "@components/ui/Button";
import Field from "@components/ui/Field";
import { Textarea } from "@components/ui/Input";
import { toaster } from "@components/ui/Toaster";
import { cn } from "@helpers/cn";
import { parseRecipients } from "@helpers/whatsapp";
import useSendBroadcast from "@services/whatsapp/broadcast/hooks/useSendBroadcast";
import type { Broadcast } from "@services/whatsapp/broadcast/interfaces/broadcast.type";

const MAX = 100;

function Queued({ batch, onReset }: { batch: Broadcast; onReset: () => void }) {
  return (
    <div className="flex max-w-xl flex-col items-start gap-4">
      <span className="flex size-14 items-center justify-center rounded-full bg-success/10 text-success">
        <CheckCircle2 className="size-7" />
      </span>
      <div>
        <p className="text-lg font-medium text-foreground">Broadcast queued</p>
        <p className="mt-1 text-sm text-muted-foreground">
          {batch.total} {batch.total === 1 ? "message is" : "messages are"} being sent one by one in the background, with a short pause between each so the number stays safe. Delivery results aren't tracked here.
        </p>
      </div>
      <Button look="outline" variant="ghost" onClick={onReset}>
        <Megaphone />
        New broadcast
      </Button>
    </div>
  );
}

function BulkBroadcast() {
  const { sendBroadcast, pending } = useSendBroadcast();
  const [raw, setRaw] = useState("");
  const [message, setMessage] = useState("");
  const [fields, setFields] = useState<Record<string, string>>({});
  const [batch, setBatch] = useState<Broadcast | null>(null);
  const { valid, invalid } = parseRecipients(raw);
  const tooMany = valid.length > MAX;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const result = await sendBroadcast({ recipients: valid, message });
    if (result.error || !result.data) {
      setFields(result.fields);
      if (!Object.keys(result.fields).length) toaster.error({ title: "Broadcast not sent", description: result.error ?? undefined });

      return;
    }
    setFields({});
    setBatch(result.data);
  };

  return (
    <>
      <PageMeta title="Broadcast" />
      <Box className={cn("flex flex-col gap-2 p-2 pt-2", BOX_PANEL)}>
        <div className="flex min-h-8 items-baseline gap-3 px-3">
          <h1 className="font-medium text-foreground">Broadcast</h1>
          <span className="text-xs text-muted-foreground">Send one message to many numbers</span>
        </div>
        <div className={cn("p-5", PANEL)}>
          {batch ? (
            <Queued batch={batch} onReset={() => (setBatch(null), setRaw(""), setMessage(""))} />
          ) : (
            <form onSubmit={submit} className="flex max-w-2xl flex-col gap-5">
              <Field
                label="Recipients"
                htmlFor="recipients"
                error={fields.recipients ?? (tooMany ? `At most ${MAX} recipients per broadcast.` : undefined)}
                description="One per line, or separated by commas. Numbers start with 08… or +62…; group IDs end with @g.us."
              >
                <Textarea id="recipients" rows={6} value={raw} placeholder={"0812 3456 7890\n+62 813 1111 2222"} onChange={(e) => setRaw(e.target.value)} />
              </Field>
              <div className="-mt-3 flex flex-wrap gap-2 text-sm">
                <Badge variant={valid.length ? "primary" : "ghost"} look="outline">{valid.length} valid</Badge>
                {invalid.length > 0 && (
                  <Badge variant="danger" look="outline" title={invalid.join(", ")}>
                    {invalid.length} invalid, will be skipped
                  </Badge>
                )}
              </div>
              <Field label="Message" htmlFor="broadcast-message" error={fields.message} description={`${message.length} / 4096`}>
                <Textarea id="broadcast-message" rows={5} maxLength={4096} value={message} placeholder="Write your announcement" onChange={(e) => setMessage(e.target.value)} />
              </Field>
              <div className="flex justify-end">
                <Button type="submit" disabled={!valid.length || tooMany || !message.trim() || pending}>
                  <Megaphone />
                  {pending ? "Sending..." : `Send to ${valid.length || ""} ${valid.length === 1 ? "recipient" : "recipients"}`}
                </Button>
              </div>
            </form>
          )}
        </div>
      </Box>
    </>
  );
}

const TABS = ["Bulk", "Status update", "Broadcast lists"] as const;

export default function BroadcastPage() {
  const [tab, setTab] = useState<(typeof TABS)[number]>("Bulk");

  return (
    <>
      <div className="mb-3 flex overflow-x-auto">
        <Segmented label="Broadcast type" options={TABS} value={tab} onChange={setTab} className="min-w-max" />
      </div>
      {tab === "Bulk" ? <BulkBroadcast /> : <StatusAndLists tab={tab} />}
    </>
  );
}
