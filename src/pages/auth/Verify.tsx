import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import PageMeta from "@components/common/PageMeta";
import Button from "@components/ui/Button";
import OtpInput from "@components/ui/OtpInput";
import { toaster } from "@components/ui/Toaster";
import useCountdown from "@hooks/useCountdown";
import { maskWhatsapp } from "@helpers/whatsapp";
import AuthHeading from "@modules/auth/AuthHeading";
import useRequestOtp from "@services/auth/hooks/useRequestOtp";
import useVerifyOtp from "@services/auth/hooks/useVerifyOtp";
import useGlobalStore from "@store/useStore";

const LENGTH = 6;
const RESEND_SECONDS = 60;

export default function VerifyPage() {
  const navigate = useNavigate();
  const verifyOtp = useVerifyOtp();
  const requestOtp = useRequestOtp();
  const whatsapp = useGlobalStore((state) => state.whatsapp);
  const sentAt = useGlobalStore((state) => state.otpSentAt);
  const setOtpSentAt = useGlobalStore((state) => state.setOtpSentAt);

  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  const wait = useCountdown(sentAt + RESEND_SECONDS * 1000);

  if (!whatsapp) return <Navigate to="/login" replace />;

  /** dipanggil otomatis begitu 6 digit terisi */
  const verify = async (value: string) => {
    if (verifying) return;
    setVerifying(true);
    setError("");
    const { error: failure } = await verifyOtp(whatsapp, value);

    if (failure) {
      setVerifying(false);
      setCode("");
      setError(failure);

      return;
    }

    toaster.success({ title: "Signed in", description: "Welcome back." });
    navigate("/", { replace: true });
  };

  const resend = async () => {
    setResending(true);
    const { error: failure } = await requestOtp(whatsapp);
    setResending(false);

    if (failure) return toaster.error({ title: "Couldn't resend the code", description: failure });

    setOtpSentAt(Date.now());
    setCode("");
    setError("");
    toaster.success({ title: "Code sent", description: "Check your WhatsApp." });
  };

  return (
    <>
      <PageMeta title="Verify" />
      <div className="mx-auto flex w-full max-w-sm flex-col gap-6">
        <Link to="/login" className="-mb-2 inline-flex w-fit items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-4" />
          Change number
        </Link>
        <AuthHeading title="Check your WhatsApp">
          Enter the {LENGTH}-digit code we sent to <span className="font-medium text-foreground">{maskWhatsapp(whatsapp)}</span>.
        </AuthHeading>
        <div className="flex flex-col gap-3">
          <OtpInput value={code} onChange={setCode} onComplete={verify} length={LENGTH} disabled={verifying} invalid={!!error} autoFocus />
          <p role="alert" className="min-h-5 text-sm text-danger">
            {error}
          </p>
        </div>
        <Button size="lg" className="w-full" disabled={code.length !== LENGTH || verifying} onClick={() => verify(code)}>
          {verifying ? "Verifying..." : "Verify and sign in"}
        </Button>
        <p className="text-center text-sm text-muted-foreground">
          Didn't get the code?{" "}
          {wait > 0 ? (
            <span className="tabular-nums">Resend in {wait}s</span>
          ) : (
            <button type="button" disabled={resending} onClick={resend} className="cursor-pointer font-medium text-primary hover:underline disabled:opacity-50">
              {resending ? "Sending..." : "Resend code"}
            </button>
          )}
        </p>
      </div>
    </>
  );
}
