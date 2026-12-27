"use client";

import { CheckCircle2, Loader2, MailCheck } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState, type FormEvent } from "react";

import { useAuth } from "@/components/auth/AuthProvider";
import { AuthShell } from "@/components/auth/AuthShell";
import { Button } from "@/components/ui/Button";
import { ErrorAlert } from "@/components/ui/ErrorAlert";
import { Input } from "@/components/ui/Input";
import { API_ERRORS } from "@/lib/constants/api";
import { VERIFY_EMAIL_COPY } from "@/lib/constants/auth";
import { NumberValues } from "@/lib/constants/numbers";
import { resendOtpSchema, verifyOtpSchema } from "@/lib/schemas/auth";
import { resendOtpCode } from "@/lib/services/auth";

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const { verifyOtp } = useAuth();
  const initialEmail = searchParams.get("email") ?? "";

  const [email, setEmail] = useState(initialEmail);
  const [code, setCode] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [resendMessage, setResendMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState<number>(
    initialEmail ? VERIFY_EMAIL_COPY.resendCooldownSeconds : NumberValues.zero,
  );

  useEffect(() => {
    if (cooldown <= NumberValues.zero) {
      return;
    }
    const timer = window.setInterval(() => {
      setCooldown((previousValue) =>
        previousValue > NumberValues.zero
          ? previousValue - NumberValues.one
          : NumberValues.zero,
      );
    }, NumberValues.oneThousand);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  const clearFieldError = (field: string) => {
    setFieldErrors((previousValue) => {
      if (!previousValue[field]) {
        return previousValue;
      }
      const next = { ...previousValue };
      delete next[field];
      return next;
    });
    if (submitError) {
      setSubmitError(null);
    }
  };

  const handleVerify = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFieldErrors({});
    setSubmitError(null);
    setResendMessage(null);

    const parsed = verifyOtpSchema.safeParse({ email, code });
    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[NumberValues.zero] ?? "form");
        if (!nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setFieldErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    try {
      await verifyOtp(parsed.data);
    } catch (caughtError) {
      setSubmitError(
        caughtError instanceof Error
          ? caughtError.message
          : API_ERRORS.verifyOtpFailed,
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    setFieldErrors({});
    setSubmitError(null);
    setResendMessage(null);

    const parsed = resendOtpSchema.safeParse({ email });
    if (!parsed.success) {
      setFieldErrors({
        email:
          parsed.error.issues[NumberValues.zero]?.message ??
          API_ERRORS.resendOtpFailed,
      });
      return;
    }

    setResending(true);
    try {
      const response = await resendOtpCode(parsed.data.email);
      setResendMessage(response.message || VERIFY_EMAIL_COPY.resendSuccess);
      setCooldown(VERIFY_EMAIL_COPY.resendCooldownSeconds);
    } catch (caughtError) {
      setSubmitError(
        caughtError instanceof Error
          ? caughtError.message
          : API_ERRORS.resendOtpFailed,
      );
    } finally {
      setResending(false);
    }
  };

  return (
    <AuthShell>
      <div className="flex flex-col gap-6">
        <header className="flex flex-col gap-2">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-container text-on-primary-container">
            <MailCheck className="h-5 w-5" aria-hidden="true" />
          </span>
          <h2 className="text-2xl font-semibold tracking-tight text-on-surface">
            {VERIFY_EMAIL_COPY.title}
          </h2>
          <p className="text-sm text-on-surface-muted">
            {initialEmail
              ? `${VERIFY_EMAIL_COPY.subtitlePrefix} ${initialEmail}.`
              : VERIFY_EMAIL_COPY.subtitleFallback}
          </p>
        </header>

        {submitError ? <ErrorAlert message={submitError} /> : null}

        {resendMessage ? (
          <div
            role="status"
            className="flex items-center gap-2 rounded-lg border border-success/20 bg-success-container px-3.5 py-2.5 text-xs font-medium text-on-success-container"
          >
            <CheckCircle2
              className="h-4 w-4 shrink-0 text-success"
              aria-hidden="true"
            />
            <span>{resendMessage}</span>
          </div>
        ) : null}

        <form
          onSubmit={handleVerify}
          className="flex flex-col gap-4"
          noValidate
        >
          <Input
            id="verify-email"
            type="email"
            autoComplete="email"
            label={VERIFY_EMAIL_COPY.emailLabel}
            placeholder={VERIFY_EMAIL_COPY.emailPlaceholder}
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              clearFieldError("email");
            }}
            error={fieldErrors.email}
            required
          />

          <Input
            id="verify-code"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={NumberValues.six}
            label={VERIFY_EMAIL_COPY.codeLabel}
            placeholder={VERIFY_EMAIL_COPY.codePlaceholder}
            value={code}
            onChange={(event) => {
              setCode(
                event.target.value
                  .replace(/\D/g, "")
                  .slice(NumberValues.zero, NumberValues.six),
              );
              clearFieldError("code");
            }}
            error={fieldErrors.code}
            className="font-mono text-center text-lg tracking-[0.4em]"
            required
          />

          <Button
            type="submit"
            variant="primary"
            disabled={submitting}
            className="mt-2 w-full py-2.5"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : null}
            <span>
              {submitting
                ? VERIFY_EMAIL_COPY.verifying
                : VERIFY_EMAIL_COPY.verifyButton}
            </span>
          </Button>
        </form>

        <div className="flex flex-col items-center">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={resending || cooldown > NumberValues.zero}
            onClick={handleResend}
          >
            {resending
              ? VERIFY_EMAIL_COPY.resending
              : cooldown > NumberValues.zero
                ? `${VERIFY_EMAIL_COPY.resendCooldownPrefix} ${cooldown}s`
                : VERIFY_EMAIL_COPY.resendButton}
          </Button>
        </div>
      </div>
    </AuthShell>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={null}>
      <VerifyEmailContent />
    </Suspense>
  );
}
