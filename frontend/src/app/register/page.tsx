"use client";

import { Check, Circle, Eye, EyeOff, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { useAuth } from "@/components/auth/AuthProvider";
import { AuthShell } from "@/components/auth/AuthShell";
import { Button } from "@/components/ui/Button";
import { ErrorAlert } from "@/components/ui/ErrorAlert";
import { Input } from "@/components/ui/Input";
import { API_ERRORS } from "@/lib/constants/api";
import {
  AUTH_CONFIG,
  LOGIN_COPY,
  PASSWORD_REQUIREMENTS,
  REGISTER_COPY,
} from "@/lib/constants/auth";
import { registerSchema } from "@/lib/schemas/auth";
import { NumberValues } from "@/lib/constants/numbers";
import { cn } from "@/lib/utils/format";

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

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

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFieldErrors({});
    setSubmitError(null);

    const parsed = registerSchema.safeParse({
      name,
      email,
      password,
      confirmPassword,
    });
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
      const response = await register({
        name: parsed.data.name,
        email: parsed.data.email,
        password: parsed.data.password,
      });
      router.push(
        `${AUTH_CONFIG.verifyEmailRoute}?email=${encodeURIComponent(response.email)}`,
      );
    } catch (caughtError) {
      setSubmitError(
        caughtError instanceof Error
          ? caughtError.message
          : API_ERRORS.registerFailed,
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell>
      <div className="flex flex-col gap-6">
        <header className="flex flex-col gap-1.5">
          <h2 className="text-2xl font-semibold tracking-tight text-on-surface">
            {REGISTER_COPY.title}
          </h2>
          <p className="text-sm text-on-surface-muted">
            {REGISTER_COPY.subtitle}
          </p>
        </header>

        {submitError ? <ErrorAlert message={submitError} /> : null}

        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-4"
          noValidate
        >
          <Input
            id="register-name"
            type="text"
            autoComplete="name"
            label={REGISTER_COPY.nameLabel}
            placeholder={REGISTER_COPY.namePlaceholder}
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              clearFieldError("name");
            }}
            error={fieldErrors.name}
            required
          />

          <Input
            id="register-email"
            type="email"
            autoComplete="email"
            label={REGISTER_COPY.emailLabel}
            placeholder={REGISTER_COPY.emailPlaceholder}
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              clearFieldError("email");
            }}
            error={fieldErrors.email}
            required
          />

          <div>
            <label
              htmlFor="register-password"
              className="mb-1.5 block text-xs font-medium text-on-surface-muted"
            >
              {REGISTER_COPY.passwordLabel}
            </label>
            <div className="relative">
              <input
                id="register-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder={REGISTER_COPY.passwordPlaceholder}
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  clearFieldError("password");
                }}
                aria-invalid={fieldErrors.password ? "true" : undefined}
                className="w-full rounded-lg border border-border bg-surface py-2 pl-3 pr-10 text-sm text-on-surface placeholder:text-on-surface-subtle transition-colors duration-150 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                required
              />
              <button
                type="button"
                aria-label={
                  showPassword
                    ? LOGIN_COPY.hidePasswordAria
                    : LOGIN_COPY.showPasswordAria
                }
                onClick={() =>
                  setShowPassword((previousValue) => !previousValue)
                }
                className="absolute right-2.5 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded text-on-surface-subtle hover:text-on-surface cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
            {fieldErrors.password ? (
              <p className="mt-1 text-xs text-danger" role="alert">
                {fieldErrors.password}
              </p>
            ) : null}

            <ul
              aria-label="Password requirements"
              className="mt-2 grid grid-cols-1 gap-1 sm:grid-cols-2"
            >
              {PASSWORD_REQUIREMENTS.map((rule) => {
                const met = rule.regex.test(password);
                return (
                  <li
                    key={rule.id}
                    className={cn(
                      "flex items-center gap-1.5 text-xs transition-colors duration-150",
                      met
                        ? "text-success font-medium"
                        : "text-on-surface-subtle",
                    )}
                  >
                    {met ? (
                      <Check
                        className="h-3.5 w-3.5 shrink-0"
                        aria-hidden="true"
                      />
                    ) : (
                      <Circle
                        className="h-3 w-3 shrink-0 opacity-60"
                        aria-hidden="true"
                      />
                    )}
                    <span>{rule.label}</span>
                  </li>
                );
              })}
            </ul>
          </div>

          <Input
            id="register-confirm-password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            label={REGISTER_COPY.confirmPasswordLabel}
            placeholder={REGISTER_COPY.confirmPasswordPlaceholder}
            value={confirmPassword}
            onChange={(event) => {
              setConfirmPassword(event.target.value);
              clearFieldError("confirmPassword");
            }}
            error={fieldErrors.confirmPassword}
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
                ? REGISTER_COPY.submitting
                : REGISTER_COPY.submitButton}
            </span>
          </Button>
        </form>

        <p className="text-center text-[13px] text-on-surface-muted">
          {REGISTER_COPY.footerPrompt}{" "}
          <Link
            href={AUTH_CONFIG.loginRoute}
            className="font-medium text-primary-text hover:underline"
          >
            {REGISTER_COPY.footerLink}
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}
