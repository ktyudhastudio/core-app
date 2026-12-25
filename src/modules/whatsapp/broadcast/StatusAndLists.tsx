import { useState } from "react";
import { Megaphone, Send, Trash2 } from "lucide-react";
import PageMeta from "@components/common/PageMeta";
import Box, { BOX_PANEL, PANEL } from "@components/ui/Box";
import Button from "@components/ui/Button";
import ConfirmDialog from "@components/ui/ConfirmDialog";
import Field from "@components/ui/Field";
import Input, { Textarea } from "@components/ui/Input";
import { toaster } from "@components/ui/Toaster";
import { cn } from "@helpers/cn";
import { parseRecipients, toUserJid } from "@helpers/whatsapp";
import useCan from "@hooks/useCan";
import useDeleteBroadcastList from "@services/whatsapp/message/hooks/useDeleteBroadcastList";
import usePostStatusUpdate from "@services/whatsapp/message/hooks/usePostStatusUpdate";
import useSendToBroadcastList from "@services/whatsapp/message/hooks/useSendToBroadcastList";

const COLORS = ["#25D366", "#128C7E", "#34B7F1", "#7E57C2", "#EF5350", "#FFA000"];
const LIST_JID = /^[\w-]+@broadcast$/;

function StatusUpdate() {
  const { postStatusUpdate, pending } = usePostStatusUpdate();
  const [text, setText] = useState("");
  const [raw, setRaw] = useState("");
  const [color, setColor] = useState(COLORS[0]);
  const { valid, invalid } = parseRecipients(raw);

  const submit = async () => {
    const result = await postStatusUpdate({ text: text.trim(), statusJidList: valid.map((v) => (v.includes("@") ? v : toUserJid(v))), backgroundColor: color });
    if (result.error) return toaster.error({ title: "Status not posted", description: result.error });
    toaster.success({ title: "Status posted" });
    setText("");
  };

  return (
    <form onSubmit={(e) => (e.preventDefault(), void submit())} className="flex max-w-2xl flex-col gap-5">
      <Field label="Status text" htmlFor="status-text" description={`${text.length} / 700`}>
        <Textarea id="status-text" rows={4} maxLength={700} value={text} onChange={(e) => setText(e.target.value)} />
      </Field>
      <div className="flex items-center gap-2" role="radiogroup" aria-label="Background color">
        {COLORS.map((c) => (
          <button key={c} type="button" role="radio" aria-checked={color === c} aria-label={c} onClick={() => setColor(c)} style={{ backgroundColor: c }} className={cn("size-7 cursor-pointer rounded-full ring-offset-2 ring-offset-card", color === c && "ring-2 ring-primary")} />
        ))}
      </div>
      <Field label="Visible to" htmlFor="status-to" description={`Numbers who can see the status. ${valid.length} valid${invalid.length ? `, ${invalid.length} invalid` : ""}.`}>
        <Textarea id="status-to" rows={4} value={raw} placeholder={"0812 3456 7890\n+62 813 1111 2222"} onChange={(e) => setRaw(e.target.value)} />
      </Field>
      <Button type="submit" className="self-end" disabled={pending || !text.trim() || !valid.length}>
        <Megaphone />
        {pending ? "Sending..." : "Post status"}
      </Button>
    </form>
  );
}

function Lists() {
  const { sendToBroadcastList, pending } = useSendToBroadcastList();
  const { deleteBroadcastList, pending: removing } = useDeleteBroadcastList();
  const [jid, setJid] = useState("");
  const [text, setText] = useState("");
  const [confirm, setConfirm] = useState(false);
  const target = jid.trim().includes("@") ? jid.trim() : `${jid.trim()}@broadcast`;
  const valid = LIST_JID.test(target);

  const send = async () => {
    const result = await sendToBroadcastList(target, text.trim());
    if (result.error) return toaster.error({ title: "Not sent", description: result.error });
    toaster.success({ title: "Sent to the list" });
    setText("");
  };

  const remove = async () => {
    const result = await deleteBroadcastList(target);
    setConfirm(false);
    if (result.error) return toaster.error({ title: "Couldn't delete the list", description: result.error });
    toaster.success({ title: "List deleted" });
    setJid("");
  };

  return (
    <form onSubmit={(e) => (e.preventDefault(), void send())} className="flex max-w-2xl flex-col gap-5">
      <Field label="Broadcast list ID" htmlFor="list-jid" description="e.g. 1234567890@broadcast" error={jid && !valid ? "Enter the list ID ending with @broadcast." : undefined}>
        <Input id="list-jid" value={jid} onChange={(e) => setJid(e.target.value)} />
      </Field>
      <Field label="Message" htmlFor="list-text" description={`${text.length} / 4096`}>
        <Textarea id="list-text" rows={4} maxLength={4096} value={text} onChange={(e) => setText(e.target.value)} />
      </Field>
      <div className="flex justify-between gap-2">
        <Button variant="danger" look="outline" disabled={!valid || removing} onClick={() => setConfirm(true)}>
          <Trash2 />
          Delete list
        </Button>
        <Button type="submit" disabled={!valid || !text.trim() || pending}>
          <Send />
          {pending ? "Sending..." : "Send to list"}
        </Button>
      </div>
      <ConfirmDialog open={confirm} onClose={() => setConfirm(false)} title="Delete broadcast list?" description="Recipients stay as contacts; only the list is removed." confirmLabel="Delete" danger pending={removing} onConfirm={remove} />
    </form>
  );
}

export default function StatusAndLists({ tab }: { tab: "Status update" | "Broadcast lists" }) {
  const can = useCan();

  return (
    <>
      <PageMeta title={tab} />
      <Box className={cn("flex flex-col gap-2 p-2 pt-2", BOX_PANEL)}>
        <div className="flex min-h-8 items-baseline gap-3 px-3">
          <h1 className="font-medium text-foreground">{tab}</h1>
        </div>
        <div className={cn("p-5", PANEL)}>
          {!can(tab === "Status update" ? "whatsapp status" : "whatsapp broadcast") ? (
            <p className="text-sm text-muted-foreground">You don't have permission to use this.</p>
          ) : tab === "Status update" ? (
            <StatusUpdate />
          ) : (
            <Lists />
          )}
        </div>
      </Box>
    </>
  );
}
