import { useState, type FormEvent, type KeyboardEvent } from "react";
import { Link } from "react-router-dom";
import { Send, TriangleAlert } from "lucide-react";
import PageMeta from "@components/common/PageMeta";
import Box, { BOX_PANEL, PANEL } from "@components/ui/Box";
import Button from "@components/ui/Button";
import { toaster } from "@components/ui/Toaster";
import { cn } from "@helpers/cn";
import { displayRecipient, normalizeWhatsapp, toUserJid } from "@helpers/whatsapp";
import useCan from "@hooks/useCan";
import Fields from "@modules/whatsapp/compose/Fields";
import Preview from "@modules/whatsapp/compose/Preview";
import { EMPTY_DRAFT, filledOptions, missing, TYPE_META, TYPES, type Draft, type MessageType } from "@modules/whatsapp/compose/types";
import Recipient from "@modules/whatsapp/Recipient";
import useGetDevices from "@services/whatsapp/device/hooks/useGetDevices";
import useGetGroups from "@services/whatsapp/group/hooks/useGetGroups";
import useGetInviteLink from "@services/whatsapp/group/hooks/useGetInviteLink";
import useSendMedia from "@services/whatsapp/media/hooks/useSendMedia";
import useSendContact from "@services/whatsapp/message/hooks/useSendContact";
import useSendGroupInvite from "@services/whatsapp/message/hooks/useSendGroupInvite";
import useSendLocation from "@services/whatsapp/message/hooks/useSendLocation";
import useSendMessage from "@services/whatsapp/message/hooks/useSendMessage";
import useSendPoll from "@services/whatsapp/message/hooks/useSendPoll";
import useGlobalStore from "@store/useStore";

const RECENT_KEY = "wa-recent-recipients";
const readRecent = (): string[] => JSON.parse(localStorage.getItem(RECENT_KEY) ?? "[]");

const Step = ({ number, title }: { number: number; title: string }) => (
  <h2 className="flex items-center gap-2.5 font-medium text-foreground">
    <span className="flex size-6 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">{number}</span>
    {title}
  </h2>
);

export default function ComposePage() {
  const can = useCan();
  const deviceId = useGlobalStore((state) => state.deviceId);
  const devices = useGetDevices({ page_limit: 100 }, can("whatsapp-devices read"));
  const device = devices.data?.find((d) => d.id === deviceId);

  const [to, setTo] = useState("");
  /** tujuan yang dipilih dari riwayat; mengganti isian manual */
  const [picked, setPicked] = useState("");
  const [recipientKey, setRecipientKey] = useState(0);
  const [recent, setRecent] = useState(readRecent);
  const [type, setType] = useState<MessageType>("text");
  const [draft, setDraft] = useState<Draft>(EMPTY_DRAFT);
  const [error, setError] = useState<string>();
  const patch = (next: Partial<Draft>) => (setError(undefined), setDraft((d) => ({ ...d, ...next })));

  const text = useSendMessage();
  const media = useSendMedia();
  const poll = useSendPoll();
  const location = useSendLocation();
  const contact = useSendContact();
  const invite = useSendGroupInvite();
  const pending = [text, media, poll, location, contact, invite].some((s) => s.pending);

  const groups = useGetGroups(type === "invite");
  /** grup pilihan hanya berlaku bila nomor pengirim saat ini anggotanya */
  const group = groups.data?.some((g) => g.id === draft.group) ? draft.group : "";
  const link = useGetInviteLink(type === "invite" && group ? group : null);
  const code = link.data?.link.replace(/^https?:\/\/chat\.whatsapp\.com\//, "");
  const groupName = groups.data?.find((g) => g.id === group)?.subject;

  const target = picked || to;
  const need = !target ? "Choose who to send to." : (missing(type, { ...draft, group }) ?? (type === "invite" && !code ? "Waiting for the invite link…" : null));

  const deliver = () => {
    const jid = target.includes("@") ? target : toUserJid(target);
    switch (type) {
      case "text":
        return text.sendMessage({ to: target, message: draft.text.trim() });
      case "media":
        return media.sendMedia({ to: target, caption: draft.caption, file: draft.files[0] });
      case "poll":
        return poll.sendPoll(jid, { name: draft.question.trim(), values: filledOptions(draft), selectableCount: draft.multiple ? filledOptions(draft).length : 1 });
      case "location":
        return location.sendLocation(jid, Number(draft.latitude), Number(draft.longitude));
      case "contact":
        return contact.sendContact(jid, draft.contactName.trim(), normalizeWhatsapp(draft.contactPhone));
      case "invite":
        return invite.sendGroupInvite(jid, { groupJid: group, inviteCode: code, groupName, inviteExpiration: 0, caption: `Join ${groupName}` });
    }
  };

  const submit = async (e?: FormEvent) => {
    e?.preventDefault();
    if (need || pending) return;
    const result = await deliver();
    if (result.error) return setError(Object.values(result.fields)[0] ?? result.error);

    const next = [target, ...recent.filter((r) => r !== target)].slice(0, 5);
    localStorage.setItem(RECENT_KEY, JSON.stringify(next));
    setRecent(next);
    setError(undefined);
    setDraft(EMPTY_DRAFT);
    toaster.success({ title: `${TYPE_META[type].label} sent`, description: `To ${displayRecipient(target)}` });
  };

  const shortcut = (e: KeyboardEvent) => {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) void submit();
  };

  return (
    <>
      <PageMeta title="Send message" />
      <div className="mx-auto grid w-full max-w-5xl items-start gap-3 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <Box className={cn(BOX_PANEL)}>
          <div className="flex min-h-8 items-baseline gap-3 px-3">
            <h1 className="font-medium text-foreground">Send message</h1>
          </div>

          {device && device.status !== "open" && (
            <div role="alert" className="flex flex-wrap items-center gap-3 rounded-control border border-warning/40 bg-warning/10 px-4 py-3 text-sm text-foreground">
              <TriangleAlert className="size-4 shrink-0 text-warning" />
              <span className="flex-1">{device.name} isn't connected to WhatsApp yet.</span>
              <Link to={`/whatsapp/devices?connect=${device.id}`} className="font-medium text-primary hover:underline">
                Connect it
              </Link>
            </div>
          )}

          <form onSubmit={submit} onKeyDown={shortcut} noValidate className={cn("flex flex-col divide-y divide-border", PANEL)}>
            <section className="flex flex-col gap-3 p-5">
              <Step number={1} title="Recipient" />
              <Recipient
                key={recipientKey}
                id="compose-to"
                autoFocus
                onChange={(value) => (setPicked(""), setError(undefined), setTo(value))}
              />
              {recent.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs text-muted-foreground">Recent</span>
                  {recent.map((value) => (
                    <button
                      key={value}
                      type="button"
                      aria-pressed={picked === value}
                      onClick={() => (setRecipientKey((k) => k + 1), setTo(""), setPicked(value))}
                      className="cursor-pointer rounded-full border border-border px-3 py-1 text-xs text-muted-foreground outline-none transition-colors hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring aria-pressed:border-primary aria-pressed:bg-primary/10 aria-pressed:text-primary"
                    >
                      {displayRecipient(value)}
                    </button>
                  ))}
                </div>
              )}
              {picked && <p className="text-sm text-foreground">Sending to <span className="font-medium">{displayRecipient(picked)}</span></p>}
            </section>

            <section className="flex flex-col gap-4 p-5">
              <Step number={2} title="Content" />
              <div role="radiogroup" aria-label="Message type" className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                {TYPES.filter((t) => can(TYPE_META[t].permission)).map((t) => {
                  const { label, icon: Icon } = TYPE_META[t];

                  return (
                    <button
                      key={t}
                      type="button"
                      role="radio"
                      aria-checked={type === t}
                      onClick={() => (setType(t), setError(undefined))}
                      className="flex cursor-pointer flex-col items-center gap-1.5 rounded-control border border-border py-3 text-xs text-muted-foreground outline-none transition-colors hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring aria-checked:border-primary aria-checked:bg-primary/10 aria-checked:font-medium aria-checked:text-primary"
                    >
                      <Icon className="size-5 stroke-[1.5]" />
                      {label}
                    </button>
                  );
                })}
              </div>
              <Fields type={type} draft={{ ...draft, group }} onChange={patch} disabled={pending} groups={groups.data} inviteError={link.error} />
            </section>

            <div className="flex flex-wrap items-center justify-between gap-3 p-5">
              <p aria-live="polite" className={cn("text-sm", error ? "text-danger" : "text-muted-foreground")}>
                {error ?? need ?? "Ready to send."}
              </p>
              <Button type="submit" className="ms-auto min-w-36" disabled={pending || !!need}>
                <Send />
                {pending ? "Sending..." : "Send"}
              </Button>
            </div>
          </form>
        </Box>

        <Box className={cn(BOX_PANEL, "lg:sticky lg:top-0")}>
          <div className="flex min-h-8 items-center px-3">
            <h2 className="font-medium text-foreground">Preview</h2>
          </div>
          <Preview type={type} draft={draft} to={target} groupName={groupName} />
        </Box>
      </div>
    </>
  );
}
