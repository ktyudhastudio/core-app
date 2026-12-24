import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { MessageCircle } from "lucide-react";
import PageMeta from "@components/common/PageMeta";
import Button from "@components/ui/Button";
import Field from "@components/ui/Field";
import Input from "@components/ui/Input";
import { toaster } from "@components/ui/Toaster";
import { formatNational, isValidWhatsapp, nationalDigits, normalizeWhatsapp } from "@helpers/whatsapp";
import AuthHeading from "@modules/auth/AuthHeading";
import useRequestOtp from "@services/auth/hooks/useRequestOtp";
import useGlobalStore from "@store/useStore";

export default function RequestPage() {
  const navigate = useNavigate();
  const requestOtp = useRequestOtp();
  const saved = useGlobalStore((state) => state.whatsapp);
  const setWhatsapp = useGlobalStore((state) => state.setWhatsapp);
  const setOtpSentAt = useGlobalStore((state) => state.setOtpSentAt);

  /** terisi otomatis dengan nomor terakhir yang dipakai di tab ini */
  const [digits, setDigits] = useState(() => nationalDigits(saved));
  const [touched, setTouched] = useState(false);
  const [loading, setLoading] = useState(false);

  const normalized = normalizeWhatsapp(digits);
  const error = touched && !isValidWhatsapp(normalized) ? "Enter a valid Indonesian WhatsApp number." : undefined;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (!isValidWhatsapp(normalized) || loading) return;

    setLoading(true);
    const { error: failure } = await requestOtp(normalized);
    setLoading(false);

    if (failure) return toaster.error({ title: "Couldn't send the code", description: failure });

    setWhatsapp(normalized);
    setOtpSentAt(Date.now());
    navigate("/verify");
  };

  return (
    <>
      <PageMeta title="Sign in" />
      <form onSubmit={submit} noValidate className="mx-auto flex w-full max-w-sm flex-col gap-6">
        <AuthHeading title="Welcome back">We'll send a verification code to your WhatsApp to sign you in.</AuthHeading>
        <Field label="WhatsApp number" htmlFor="whatsapp" error={error}>
          <div className="relative">
            <span className="pointer-events-none absolute inset-y-0 start-0 flex items-center ps-3 text-sm text-muted-foreground">+62</span>
            <Input
              id="whatsapp"
              type="tel"
              inputMode="tel"
              autoComplete="tel-national"
              autoFocus
              placeholder="812 3456 7890"
              value={formatNational(digits)}
              aria-invalid={error ? true : undefined}
              className="ps-12"
              onChange={(e) => setDigits(nationalDigits(e.target.value))}
              onBlur={() => setTouched(true)}
            />
          </div>
        </Field>
        <Button type="submit" size="lg" className="w-full" disabled={loading}>
          <MessageCircle />
          {loading ? "Sending code..." : "Send code via WhatsApp"}
        </Button>
      </form>
    </>
  );
}
