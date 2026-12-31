import { useState } from "react";
import { Pencil } from "lucide-react";
import FormSheet from "@components/common/FormSheet";
import PageMeta from "@components/common/PageMeta";
import Avatar from "@components/ui/Avatar";
import Badge from "@components/ui/Badge";
import Box from "@components/ui/Box";
import Button from "@components/ui/Button";
import ConfirmDialog from "@components/ui/ConfirmDialog";
import Field from "@components/ui/Field";
import Input from "@components/ui/Input";
import Spinner from "@components/ui/spinner";
import { toaster } from "@components/ui/Toaster";
import { formatDate } from "@helpers/format";
import { isValidWhatsapp, normalizeWhatsapp } from "@helpers/whatsapp";
import useUpdateMe from "@services/auth/hooks/useUpdateMe";
import type { ProfilePayload } from "@services/auth/interfaces/auth.type";
import useGlobalStore from "@store/useStore";

export default function AccountSettingsPage() {
  const me = useGlobalStore((state) => state.me);
  const setMe = useGlobalStore((state) => state.setMe);
  const { updateMe, pending } = useUpdateMe();
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [form, setForm] = useState<ProfilePayload>({ name: "", email: "", whatsapp: "" });
  const [fields, setFields] = useState<Record<string, string>>({});

  if (!me) return <Spinner />;

  const open = () => {
    setForm({ name: me.name, email: me.email, whatsapp: me.whatsapp ?? "" });
    setFields({});
    setEditing(true);
  };

  const save = async () => {
    setConfirming(false);
    const result = await updateMe(form);
    if (result.error) {
      if (Object.keys(result.fields).length) return setFields(result.fields);

      return toaster.error({ title: "Couldn't save your account", description: result.error });
    }

    setMe(result.data ?? undefined);
    setEditing(false);
    toaster.success({ title: "Account updated" });
  };

  /** nomor dipakai untuk login, jadi perubahannya dikonfirmasi dulu */
  const submit = () => {
    const number = normalizeWhatsapp(form.whatsapp);
    if (!isValidWhatsapp(number)) return setFields({ whatsapp: "Enter a valid WhatsApp number." });
    if (number !== me.whatsapp) return setConfirming(true);

    return save();
  };

  const input = (key: keyof ProfilePayload, label: string, type = "text") => (
    <Field label={label} htmlFor={`account-${key}`} error={fields[key]}>
      <Input
        id={`account-${key}`}
        type={type}
        value={form[key]}
        aria-invalid={fields[key] ? true : undefined}
        onChange={(e) => setForm({ ...form, [key]: e.target.value })}
      />
    </Field>
  );

  const details = [
    ["Name", me.name],
    ["Email", me.email],
    ["WhatsApp", me.whatsapp ? `+${me.whatsapp}` : "–"],
    ["Member since", formatDate(me.created_at)],
  ];

  return (
    <>
      <PageMeta title="My account" />
      <Box className="mx-auto max-w-2xl">
        <div className="flex flex-wrap items-center gap-4">
          <Avatar name={me.name} className="size-14 rounded-full text-base" />
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-lg font-medium">{me.name}</h1>
            <div className="mt-1 flex flex-wrap gap-1">
              {me.roles?.map((role) => (
                <Badge key={role} variant="primary" look="outline">
                  {role}
                </Badge>
              ))}
            </div>
          </div>
          <Button size="sm" onClick={open}>
            <Pencil />
            Edit
          </Button>
        </div>
        <dl className="mt-5 border-t border-border">
          {details.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4 border-b border-border py-3 last:border-b-0">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="min-w-0 truncate font-medium">{value}</dd>
            </div>
          ))}
        </dl>
      </Box>

      <FormSheet open={editing} onClose={() => setEditing(false)} title="Edit account" pending={pending} onSubmit={submit}>
        {input("name", "Name")}
        {input("email", "Email", "email")}
        {input("whatsapp", "WhatsApp number", "tel")}
      </FormSheet>

      <ConfirmDialog
        open={confirming}
        onClose={() => setConfirming(false)}
        title="Change WhatsApp number?"
        description={`Login codes will be sent to +${normalizeWhatsapp(form.whatsapp)}. A wrong number locks you out until an admin fixes it.`}
        confirmLabel="Change number"
        onConfirm={save}
      />
    </>
  );
}
