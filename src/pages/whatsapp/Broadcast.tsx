import { useEffect, useState, type FormEvent } from "react";
import { CheckCircle2, Clock, Megaphone, XCircle } from "lucide-react";
import PageMeta from "@components/common/PageMeta";
import Badge from "@components/ui/Badge";
import Box, { BOX_PANEL, PANEL } from "@components/ui/Box";
import Button from "@components/ui/Button";
import Field from "@components/ui/Field";
import { Textarea } from "@components/ui/Input";
import Progress from "@components/ui/Progress";
import { toaster } from "@components/ui/Toaster";
import { cn } from "@helpers/cn";
import { displayRecipient, parseRecipients } from "@helpers/whatsapp";
import useGetBroadcast from "@services/whatsapp/broadcast/hooks/useGetBroadcast";
import useSendBroadcast from "@services/whatsapp/broadcast/hooks/useSendBroadcast";
import type { Broadcast } from "@services/whatsapp/broadcast/interfaces/broadcast.type";

const MAX = 100;

function Result({ batch, onReset }: { batch: Broadcast; onReset: () => void }) {
  const live = useGetBroadcast(batch.batch_id);
  const current = live.data ?? batch;
  const sent = current.sent ?? 0;
  const failed = current.failed ?? 0;
  const pending = current.pending ?? Math.max(0, current.total - sent - failed);

  useEffect(() => {
    if (pending === 0) return;
    const timer = setInterval(() => void live.reload(), 2500);

    return () => clearInterval(timer);
  }, [pending, live]);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium text-foreground">{pending > 0 ? "Sending…" : "Broadcast finished"}</span>
          <span className="text-muted-foreground">
            {sent + failed} / {current.total}
          </span>
        </div>
        <Progress value={current.total ? ((sent + failed) / current.total) * 100 : 0} />
        <div className="flex flex-wrap gap-2">
          <Badge variant="success" look="outline">{sent} sent</Badge>
          {failed > 0 && <Badge variant="danger" look="outline">{failed} failed</Badge>}
          {pending > 0 && <Badge variant="pending" look="outline">{pending} pending</Badge>}
        </div>
      </div>
      {!!current.results?.length && (
        <ul className="max-h-80 divide-y divide-border overflow-y-auto rounded-control border border-border">
          {current.results.map((r) => (
            <li key={r.to} className="flex items-center gap-3 px-3 py-2.5 text-sm">
              {r.status === "sent" ? <CheckCircle2 className="size-4 text-success" /> : r.status === "failed" ? <XCircle className="size-4 text-danger" /> : <Clock className="size-4 text-muted-foreground" />}
              <span className="font-medium text-foreground">{displayRecipient(r.to)}</span>
              {r.error && <span className="ms-auto truncate text-xs text-danger">{r.error}</span>}
            </li>
          ))}
        </ul>
      )}
      <div>
        <Button look="outline" variant="ghost" onClick={onReset}>
          <Megaphone />
          New broadcast
        </Button>
      </div>
    </div>
  );
}

export default function BroadcastPage() {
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
            <Result batch={batch} onReset={() => (setBatch(null), setRaw(""), setMessage(""))} />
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
