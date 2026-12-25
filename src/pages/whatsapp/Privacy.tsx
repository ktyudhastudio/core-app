import { useState, type FormEvent } from "react";
import { PhoneOff, ShieldBan, Trash2, UserX } from "lucide-react";
import PageMeta from "@components/common/PageMeta";
import { IconAction } from "@components/common/RowActions";
import StateView from "@components/common/StateView";
import Box, { BOX_PANEL, PANEL } from "@components/ui/Box";
import Button from "@components/ui/Button";
import Field from "@components/ui/Field";
import Input from "@components/ui/Input";
import NativeSelect from "@components/ui/NativeSelect";
import Skeleton from "@components/ui/Skeleton";
import { toaster } from "@components/ui/Toaster";
import { cn } from "@helpers/cn";
import { displayJid, parseJid } from "@helpers/whatsapp";
import useCan from "@hooks/useCan";
import useBlockContact from "@services/whatsapp/privacy/hooks/useBlockContact";
import useGetBlocklist from "@services/whatsapp/privacy/hooks/useGetBlocklist";
import useGetPrivacySettings from "@services/whatsapp/privacy/hooks/useGetPrivacySettings";
import useRejectCall from "@services/whatsapp/privacy/hooks/useRejectCall";
import useUnblockContact from "@services/whatsapp/privacy/hooks/useUnblockContact";
import useUpdateDisappearingMode from "@services/whatsapp/privacy/hooks/useUpdateDisappearingMode";
import useUpdatePrivacy from "@services/whatsapp/privacy/hooks/useUpdatePrivacy";
import type { PrivacyField, PrivacySettings } from "@services/whatsapp/privacy/interfaces/privacy.type";

type Option = [value: string, label: string];
const AUDIENCE: Option[] = [["all", "Everyone"], ["contacts", "My contacts"], ["contact_blacklist", "My contacts except..."], ["none", "Nobody"]];

const SETTINGS: { field: PrivacyField; key: keyof PrivacySettings; label: string; options: Option[] }[] = [
  { field: "last-seen", key: "last", label: "Last seen", options: AUDIENCE },
  { field: "online", key: "online", label: "Online", options: [["all", "Everyone"], ["match_last_seen", "Same as last seen"]] },
  { field: "profile-picture", key: "profile", label: "Profile picture", options: AUDIENCE },
  { field: "status", key: "status", label: "Status", options: AUDIENCE.slice(0, 3) },
  { field: "read-receipts", key: "readreceipts", label: "Read receipts", options: [["all", "On"], ["none", "Off"]] },
  { field: "groups-add", key: "groupadd", label: "Who can add me to groups", options: AUDIENCE.slice(0, 3) },
  { field: "calls", key: "calladd", label: "Who can call me", options: [["all", "Everyone"], ["known", "Known contacts"]] },
  { field: "messages", key: "messages", label: "Who can message me", options: [["all", "Everyone"], ["contacts", "My contacts"]] },
];

const DISAPPEARING = [["0", "Off"], ["86400", "24 hours"], ["604800", "7 days"], ["7776000", "90 days"]];

export default function PrivacyPage() {
  const can = useCan();
  const manage = can("whatsapp-privacy manage");
  const settings = useGetPrivacySettings();
  const blocklist = useGetBlocklist();
  const { updatePrivacy } = useUpdatePrivacy();
  const { updateDisappearingMode } = useUpdateDisappearingMode();
  const { blockContact, pending: blocking } = useBlockContact();
  const { unblockContact } = useUnblockContact();
  const { rejectCall, pending: rejecting } = useRejectCall();
  const [saving, setSaving] = useState<string>();
  const [number, setNumber] = useState("");
  const [callId, setCallId] = useState("");
  const [callFrom, setCallFrom] = useState("");
  const jid = parseJid(number);
  const from = parseJid(callFrom);

  const change = async (field: PrivacyField, value: string) => {
    setSaving(field);
    const result = field === "disappearing-mode" ? await updateDisappearingMode(Number(value)) : await updatePrivacy(field, value);
    setSaving(undefined);
    if (result.error) toaster.error({ title: "Couldn't update privacy", description: result.error });
    else toaster.success({ title: "Privacy updated" });
  };

  const block = async (e: FormEvent) => {
    e.preventDefault();
    if (!jid) return;
    const result = await blockContact(jid);
    if (result.error) return toaster.error({ title: "Couldn't block", description: result.error });
    toaster.success({ title: "Contact blocked" });
    setNumber("");
  };

  const reject = async (e: FormEvent) => {
    e.preventDefault();
    if (!from) return;
    const result = await rejectCall({ id: callId.trim(), from });
    if (result.error) return toaster.error({ title: "Couldn't reject the call", description: result.error });
    toaster.success({ title: "Call rejected" });
    setCallId("");
  };

  return (
    <>
      <PageMeta title="Privacy" />
      <Box className={cn("mx-auto flex max-w-3xl flex-col gap-2 p-2 pt-2", BOX_PANEL)}>
        <div className="flex min-h-8 items-baseline gap-3 px-3">
          <h1 className="font-medium text-foreground">Privacy</h1>
          <span className="text-xs text-muted-foreground">Of the linked WhatsApp account</span>
        </div>
        <div className={cn("flex flex-col gap-5 p-5", PANEL)}>
          {settings.error && !settings.data ? (
            <StateView kind="error" title="Couldn't load privacy settings" text={settings.error} />
          ) : !settings.data ? (
            [0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-14 w-full" />)
          ) : (
            <div className="grid gap-5 sm:grid-cols-2">
              {SETTINGS.map(({ field, key, label, options }) => (
                <Field key={field} label={label} htmlFor={`p-${field}`}>
                  <NativeSelect id={`p-${field}`} disabled={!manage || saving === field} value={settings.data?.[key] ?? ""} onChange={(e) => void change(field, e.target.value)}>
                    {!settings.data?.[key] && <option value="">Unknown</option>}
                    {options.map(([value, text]) => (
                      <option key={value} value={value}>
                        {text}
                      </option>
                    ))}
                  </NativeSelect>
                </Field>
              ))}
              <Field label="Default disappearing messages" htmlFor="p-disappearing" description="Applies to new chats">
                <NativeSelect id="p-disappearing" disabled={!manage || saving === "disappearing-mode"} defaultValue="0" onChange={(e) => void change("disappearing-mode", e.target.value)}>
                  {DISAPPEARING.map(([value, text]) => (
                    <option key={value} value={value}>
                      {text}
                    </option>
                  ))}
                </NativeSelect>
              </Field>
            </div>
          )}
        </div>
        <div className={cn("flex flex-col gap-4 p-5", PANEL)}>
          <h2 className="flex items-center gap-2 font-medium text-foreground">
            <ShieldBan className="size-4" />
            Blocked contacts
          </h2>
          {manage && (
            <form onSubmit={block} className="flex items-end gap-2">
              <Field label="Block a number" htmlFor="block-number" className="flex-1" error={number && !jid ? "Enter a valid number." : undefined}>
                <Input id="block-number" value={number} placeholder="0812 3456 7890" onChange={(e) => setNumber(e.target.value)} />
              </Field>
              <Button type="submit" variant="danger" disabled={!jid || blocking}>
                <UserX />
                Block
              </Button>
            </form>
          )}
          {blocklist.error ? (
            <p className="text-sm text-danger">{blocklist.error}</p>
          ) : blocklist.data && blocklist.data.length === 0 ? (
            <p className="text-sm text-muted-foreground">No blocked contacts.</p>
          ) : (
            <ul className="divide-y divide-border rounded-control border border-border">
              {(blocklist.data ?? []).map((item) => (
                <li key={item} className="flex items-center justify-between gap-2 px-3 py-2 text-sm">
                  {displayJid(item)}
                  {manage && (
                    <IconAction label="Unblock" onClick={() => void unblockContact(item).then((r) => (r.error ? toaster.error({ title: "Couldn't unblock", description: r.error }) : toaster.success({ title: "Contact unblocked" })))}>
                      <Trash2 />
                    </IconAction>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
        {can("whatsapp-calls manage") && (
          <form onSubmit={reject} className={cn("flex flex-col gap-4 p-5", PANEL)}>
            <h2 className="flex items-center gap-2 font-medium text-foreground">
              <PhoneOff className="size-4" />
              Reject a call
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Call ID" htmlFor="call-id">
                <Input id="call-id" value={callId} onChange={(e) => setCallId(e.target.value)} />
              </Field>
              <Field label="Caller" htmlFor="call-from" error={callFrom && !from ? "Enter a valid number." : undefined}>
                <Input id="call-from" value={callFrom} placeholder="0812 3456 7890" onChange={(e) => setCallFrom(e.target.value)} />
              </Field>
            </div>
            <Button type="submit" className="self-end" disabled={!callId.trim() || !from || rejecting}>
              <PhoneOff />
              {rejecting ? "Please wait..." : "Reject call"}
            </Button>
          </form>
        )}
      </Box>
    </>
  );
}
