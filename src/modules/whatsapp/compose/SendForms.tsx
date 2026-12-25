import { useState, type FormEvent, type ReactNode } from "react";
import { Plus, Send, Trash2 } from "lucide-react";
import Button from "@components/ui/Button";
import Field from "@components/ui/Field";
import Input from "@components/ui/Input";
import NativeSelect from "@components/ui/NativeSelect";
import { toaster } from "@components/ui/Toaster";
import { isValidWhatsapp, normalizeWhatsapp } from "@helpers/whatsapp";
import useGetGroups from "@services/whatsapp/group/hooks/useGetGroups";
import useGetInviteLink from "@services/whatsapp/group/hooks/useGetInviteLink";
import useSendContact from "@services/whatsapp/message/hooks/useSendContact";
import useSendGroupInvite from "@services/whatsapp/message/hooks/useSendGroupInvite";
import useSendLocation from "@services/whatsapp/message/hooks/useSendLocation";
import useSendPoll from "@services/whatsapp/message/hooks/useSendPoll";

interface FormProps {
  /** tujuan (JID atau nomor 62…); kosong = tombol kirim nonaktif */
  to: string;
  onSent?: () => void;
}

/** Hasil kirim → toast, dan true bila berhasil */
function useReport(onSent?: () => void) {
  return (result: { error: string | null }, title: string) => {
    if (result.error) {
      toaster.error({ title: `${title} not sent`, description: result.error });

      return false;
    }
    toaster.success({ title: `${title} sent`, description: "Delivered." });
    onSent?.();

    return true;
  };
}

function Form({ onSubmit, pending, disabled, label, children }: { onSubmit: () => void; pending: boolean; disabled?: boolean; label: string; children: ReactNode }) {
  const submit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit();
  };

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-5">
      {children}
      <Button type="submit" className="self-end" disabled={pending || disabled}>
        <Send />
        {pending ? "Sending..." : label}
      </Button>
    </form>
  );
}

export function PollForm({ to, onSent }: FormProps) {
  const { sendPoll, pending } = useSendPoll();
  const report = useReport(onSent);
  const [name, setName] = useState("");
  const [values, setValues] = useState(["", ""]);
  const [multiple, setMultiple] = useState(false);
  const options = values.map((v) => v.trim()).filter(Boolean);

  return (
    <Form
      label="Send poll"
      pending={pending}
      disabled={!to || !name.trim() || options.length < 2}
      onSubmit={async () => {
        if (report(await sendPoll(to, { name: name.trim(), values: options, selectableCount: multiple ? options.length : 1 }), "Poll")) {
          setName("");
          setValues(["", ""]);
        }
      }}
    >
      <Field label="Question" htmlFor="poll-name">
        <Input id="poll-name" value={name} maxLength={255} onChange={(e) => setName(e.target.value)} />
      </Field>
      <div className="flex flex-col gap-2">
        {values.map((value, i) => (
          <div key={i} className="flex gap-2">
            <Input aria-label={`Option ${i + 1}`} placeholder={`Option ${i + 1}`} value={value} onChange={(e) => setValues((all) => all.map((v, j) => (j === i ? e.target.value : v)))} />
            {values.length > 2 && (
              <Button look="outline" variant="ghost" aria-label="Remove option" onClick={() => setValues((all) => all.filter((_, j) => j !== i))}>
                <Trash2 />
              </Button>
            )}
          </div>
        ))}
        {values.length < 12 && (
          <Button size="sm" look="outline" variant="ghost" className="self-start" onClick={() => setValues((all) => [...all, ""])}>
            <Plus />
            Add option
          </Button>
        )}
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={multiple} onChange={(e) => setMultiple(e.target.checked)} />
        Allow multiple answers
      </label>
    </Form>
  );
}

export function LocationForm({ to, onSent }: FormProps) {
  const { sendLocation, pending } = useSendLocation();
  const report = useReport(onSent);
  const [lat, setLat] = useState("");
  const [lng, setLng] = useState("");
  const latitude = Number(lat);
  const longitude = Number(lng);
  const valid = lat !== "" && lng !== "" && Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180;

  return (
    <Form label="Send location" pending={pending} disabled={!to || !valid} onSubmit={async () => void report(await sendLocation(to, latitude, longitude), "Location")}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Latitude" htmlFor="loc-lat" error={lat && Math.abs(latitude) > 90 ? "Between -90 and 90." : undefined}>
          <Input id="loc-lat" inputMode="decimal" placeholder="-6.2" value={lat} onChange={(e) => setLat(e.target.value)} />
        </Field>
        <Field label="Longitude" htmlFor="loc-lng" error={lng && Math.abs(longitude) > 180 ? "Between -180 and 180." : undefined}>
          <Input id="loc-lng" inputMode="decimal" placeholder="106.816666" value={lng} onChange={(e) => setLng(e.target.value)} />
        </Field>
      </div>
    </Form>
  );
}

export function ContactForm({ to, onSent }: FormProps) {
  const { sendContact, pending } = useSendContact();
  const report = useReport(onSent);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const normalized = normalizeWhatsapp(phone);

  return (
    <Form
      label="Send contact"
      pending={pending}
      disabled={!to || !name.trim() || !isValidWhatsapp(normalized)}
      onSubmit={async () => {
        if (report(await sendContact(to, name.trim(), normalized), "Contact")) {
          setName("");
          setPhone("");
        }
      }}
    >
      <Field label="Contact name" htmlFor="contact-name">
        <Input id="contact-name" value={name} onChange={(e) => setName(e.target.value)} />
      </Field>
      <Field label="Contact number" htmlFor="contact-phone" error={phone && !isValidWhatsapp(normalized) ? "Enter a valid Indonesian number." : undefined}>
        <Input id="contact-phone" type="tel" placeholder="0812 3456 7890" value={phone} onChange={(e) => setPhone(e.target.value)} />
      </Field>
    </Form>
  );
}

export function GroupInviteForm({ to, onSent }: FormProps) {
  const { sendGroupInvite, pending } = useSendGroupInvite();
  const report = useReport(onSent);
  const groups = useGetGroups();
  const [group, setGroup] = useState("");
  const link = useGetInviteLink(group || null);
  const code = link.data?.link.replace(/^https?:\/\/chat\.whatsapp\.com\//, "");
  const subject = groups.data?.find((g) => g.id === group)?.subject ?? "";

  return (
    <Form
      label="Send invite"
      pending={pending}
      disabled={!to || !group || !code}
      onSubmit={async () => void report(await sendGroupInvite(to, { groupJid: group, inviteCode: code, groupName: subject, inviteExpiration: 0, caption: `Join ${subject}` }), "Group invite")}
    >
      <Field label="Group to invite to" htmlFor="invite-group" error={link.error} description="You must be an admin to share its invite link.">
        <NativeSelect id="invite-group" value={group} onChange={(e) => setGroup(e.target.value)}>
          <option value="">Pick a group</option>
          {groups.data?.map((g) => (
            <option key={g.id} value={g.id}>
              {g.subject}
            </option>
          ))}
        </NativeSelect>
      </Field>
    </Form>
  );
}
