import { useState } from "react";
import NativeSelect from "@components/ui/NativeSelect";
import Field from "@components/ui/Field";
import Input from "@components/ui/Input";
import Segmented from "@components/ui/Segmented";
import useCan from "@hooks/useCan";
import useGetGroups from "@services/whatsapp/group/hooks/useGetGroups";
import { formatNational, isValidWhatsapp, nationalDigits, normalizeWhatsapp } from "@helpers/whatsapp";

const MODES = ["Number", "Group"] as const;
type Mode = (typeof MODES)[number];

/** ID grup: angka (boleh ber-strip) dengan akhiran @g.us yang opsional */
const GROUP = /^\d[\d-]*(@g\.us)?$/;

interface Props {
  /** tujuan siap kirim (nomor 62…, atau ID grup …@g.us); kosong bila belum valid */
  onChange: (to: string) => void;
  /** galat dari BE untuk kolom `to` */
  error?: string;
  id?: string;
  autoFocus?: boolean;
}

/** Kolom tujuan WhatsApp: nomor (seperti halaman login) atau ID grup */
export default function Recipient({ onChange, error, id = "recipient", autoFocus }: Props) {
  const [mode, setMode] = useState<Mode>("Number");
  const [digits, setDigits] = useState("");
  const [group, setGroup] = useState("");
  const [touched, setTouched] = useState(false);
  const groups = useGetGroups(useCan()("whatsapp-groups read") && mode === "Group");

  const emit = (nextMode: Mode, nextDigits: string, nextGroup: string) => {
    if (nextMode === "Number") {
      const normalized = normalizeWhatsapp(nextDigits);
      onChange(isValidWhatsapp(normalized) ? normalized : "");
    } else {
      const trimmed = nextGroup.trim();
      onChange(GROUP.test(trimmed) ? (trimmed.includes("@") ? trimmed : `${trimmed}@g.us`) : "");
    }
  };

  const invalid =
    touched && (mode === "Number" ? digits !== "" && !isValidWhatsapp(normalizeWhatsapp(digits)) : group.trim() !== "" && !GROUP.test(group.trim()));
  const message = error ?? (invalid ? (mode === "Number" ? "Enter a valid Indonesian WhatsApp number." : "Enter the group ID, e.g. 120363012345678901@g.us.") : undefined);

  return (
    <Field
      label={
        <span className="flex items-center justify-between gap-3">
          To
          <Segmented
            label="Recipient type"
            options={MODES}
            value={mode}
            className="font-normal"
            onChange={(next) => {
              setMode(next);
              setTouched(false);
              emit(next, digits, group);
            }}
          />
        </span>
      }
      htmlFor={id}
      error={message}
      description={mode === "Group" ? "The group's chat ID. The CORE number must be a member." : undefined}
    >
      {mode === "Number" ? (
        <div className="relative">
          <span className="pointer-events-none absolute inset-y-0 start-0 flex items-center ps-3 text-sm text-muted-foreground">+62</span>
          <Input
            id={id}
            type="tel"
            inputMode="tel"
            autoComplete="off"
            autoFocus={autoFocus}
            placeholder="812 3456 7890"
            value={formatNational(digits)}
            aria-invalid={message ? true : undefined}
            className="ps-12"
            onChange={(e) => {
              const next = nationalDigits(e.target.value);
              setDigits(next);
              emit(mode, next, group);
            }}
            onBlur={() => setTouched(true)}
          />
        </div>
      ) : (
        <div className="flex flex-col gap-2">
        {!!groups.data?.length && (
          <NativeSelect
            aria-label="Pick a group"
            value={groups.data.some((g) => g.id === group) ? group : ""}
            onChange={(e) => {
              setGroup(e.target.value);
              emit(mode, digits, e.target.value);
            }}
          >
            <option value="">Pick a group</option>
            {groups.data.map((g) => (
              <option key={g.id} value={g.id}>
                {g.subject}
              </option>
            ))}
          </NativeSelect>
        )}
        <Input
          id={id}
          autoComplete="off"
          autoFocus={autoFocus}
          placeholder="120363012345678901@g.us"
          value={group}
          aria-invalid={message ? true : undefined}
          onChange={(e) => {
            setGroup(e.target.value);
            emit(mode, digits, e.target.value);
          }}
          onBlur={() => setTouched(true)}
        />
        </div>
      )}
    </Field>
  );
}
