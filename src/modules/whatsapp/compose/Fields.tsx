import { LocateFixed, Plus, X } from "lucide-react";
import Button from "@components/ui/Button";
import Checkbox from "@components/ui/Checkbox";
import Dropzone from "@components/ui/Dropzone";
import Field from "@components/ui/Field";
import Input, { Textarea } from "@components/ui/Input";
import NativeSelect from "@components/ui/NativeSelect";
import { toaster } from "@components/ui/Toaster";
import { isValidWhatsapp, normalizeWhatsapp } from "@helpers/whatsapp";
import type { Group } from "@services/whatsapp/group/interfaces/group.type";
import type { Draft, MessageType } from "./types";

const MAX_KB = 16384;

interface Props {
  type: MessageType;
  draft: Draft;
  onChange: (patch: Partial<Draft>) => void;
  disabled: boolean;
  groups?: Group[];
  inviteError?: string;
}

/** Isian sesuai jenis pesan */
export default function Fields({ type, draft, onChange, disabled, groups, inviteError }: Props) {
  if (type === "text") {
    return (
      <Field label="Message" htmlFor="msg-text" description={`${draft.text.length} / 4096 · ⌘/Ctrl + Enter to send`}>
        <Textarea id="msg-text" rows={6} maxLength={4096} className="min-h-36" placeholder="Type your message…" value={draft.text} onChange={(e) => onChange({ text: e.target.value })} />
      </Field>
    );
  }

  if (type === "media") {
    return (
      <>
        <Field label="File">
          <Dropzone files={draft.files} onChange={(files) => onChange({ files })} maxSizeKb={MAX_KB} onReject={(message) => toaster.error({ title: "File not added", description: message })} disabled={disabled} />
        </Field>
        <Field label="Caption" htmlFor="msg-caption" description="Optional">
          <Textarea id="msg-caption" rows={3} maxLength={1024} placeholder="Add a caption…" value={draft.caption} onChange={(e) => onChange({ caption: e.target.value })} />
        </Field>
      </>
    );
  }

  if (type === "poll") {
    return (
      <>
        <Field label="Question" htmlFor="poll-question">
          <Input id="poll-question" maxLength={255} placeholder="What should we order?" value={draft.question} onChange={(e) => onChange({ question: e.target.value })} />
        </Field>
        <div className="flex flex-col gap-2">
          <span className="font-medium">Options</span>
          {draft.options.map((value, i) => (
            <div key={i} className="flex gap-2">
              <Input aria-label={`Option ${i + 1}`} placeholder={`Option ${i + 1}`} value={value} onChange={(e) => onChange({ options: draft.options.map((v, j) => (j === i ? e.target.value : v)) })} />
              {draft.options.length > 2 && (
                <Button look="outline" variant="ghost" aria-label={`Remove option ${i + 1}`} onClick={() => onChange({ options: draft.options.filter((_, j) => j !== i) })}>
                  <X />
                </Button>
              )}
            </div>
          ))}
          {draft.options.length < 12 && (
            <Button size="sm" look="outline" variant="ghost" className="self-start" onClick={() => onChange({ options: [...draft.options, ""] })}>
              <Plus />
              Add option
            </Button>
          )}
        </div>
        <Checkbox label="Allow multiple answers" checked={draft.multiple} onCheckedChange={(on) => onChange({ multiple: on === true })} />
      </>
    );
  }

  if (type === "location") {
    const locate = () =>
      navigator.geolocation.getCurrentPosition(
        ({ coords }) => onChange({ latitude: coords.latitude.toFixed(6), longitude: coords.longitude.toFixed(6) }),
        () => toaster.error({ title: "Couldn't get your location", description: "Allow location access, or type the coordinates." }),
      );

    return (
      <>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Latitude" htmlFor="loc-lat">
            <Input id="loc-lat" inputMode="decimal" placeholder="-6.200000" value={draft.latitude} onChange={(e) => onChange({ latitude: e.target.value })} />
          </Field>
          <Field label="Longitude" htmlFor="loc-lng">
            <Input id="loc-lng" inputMode="decimal" placeholder="106.816666" value={draft.longitude} onChange={(e) => onChange({ longitude: e.target.value })} />
          </Field>
        </div>
        <Button size="sm" look="outline" variant="ghost" className="self-start" onClick={locate}>
          <LocateFixed />
          Use my location
        </Button>
      </>
    );
  }

  if (type === "contact") {
    const invalid = draft.contactPhone && !isValidWhatsapp(normalizeWhatsapp(draft.contactPhone));

    return (
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Contact name" htmlFor="contact-name">
          <Input id="contact-name" placeholder="Budi" value={draft.contactName} onChange={(e) => onChange({ contactName: e.target.value })} />
        </Field>
        <Field label="Contact number" htmlFor="contact-phone" error={invalid ? "Enter a valid Indonesian number." : undefined}>
          <Input id="contact-phone" type="tel" placeholder="0812 3456 7890" value={draft.contactPhone} onChange={(e) => onChange({ contactPhone: e.target.value })} />
        </Field>
      </div>
    );
  }

  return (
    <Field label="Group to invite to" htmlFor="invite-group" error={inviteError} description="This number must be an admin of the group.">
      <NativeSelect id="invite-group" value={draft.group} onChange={(e) => onChange({ group: e.target.value })}>
        <option value="">Pick a group</option>
        {groups?.map((g) => (
          <option key={g.id} value={g.id}>
            {g.subject}
          </option>
        ))}
      </NativeSelect>
    </Field>
  );
}
