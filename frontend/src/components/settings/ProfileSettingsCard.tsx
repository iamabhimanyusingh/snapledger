"use client";

import { CheckCircle2 } from "lucide-react";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { API_CONFIG } from "@/lib/constants/api";
import {
  DEFAULT_PROFILE,
  PROFILE_CARD_COPY,
  SETTINGS_STORAGE_KEYS,
} from "@/lib/constants/settings";

interface StoredProfile {
  name: string;
  role: string;
  email: string;
}

function loadStoredProfile(): StoredProfile {
  if (typeof window === "undefined") {
    return { ...DEFAULT_PROFILE };
  }
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEYS.profile);
    if (!raw) {
      return { ...DEFAULT_PROFILE };
    }
    const parsed = JSON.parse(raw) as Partial<StoredProfile>;
    return {
      name:
        typeof parsed.name === "string" && parsed.name.trim()
          ? parsed.name
          : DEFAULT_PROFILE.name,
      role:
        typeof parsed.role === "string" ? parsed.role : DEFAULT_PROFILE.role,
      email:
        typeof parsed.email === "string" ? parsed.email : DEFAULT_PROFILE.email,
    };
  } catch {
    return { ...DEFAULT_PROFILE };
  }
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return "SL";
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function ProfileSettingsCard() {
  const [profile, setProfile] = useState<StoredProfile>(loadStoredProfile);
  const [saved, setSaved] = useState(false);

  const initials = getInitials(profile.name);
  const demoUserId = API_CONFIG.demoUserId;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      window.localStorage.setItem(
        SETTINGS_STORAGE_KEYS.profile,
        JSON.stringify({
          name: profile.name.trim() || DEFAULT_PROFILE.name,
          role: profile.role.trim(),
          email: profile.email.trim(),
        }),
      );
    } catch {
      // Ignore storage quota / privacy errors.
    }
    setSaved(true);
    window.setTimeout(() => setSaved(false), 3000);
  };

  return (
    <section
      aria-label={PROFILE_CARD_COPY.title}
      className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm"
    >
      <header className="border-b border-border px-5 py-4 lg:px-6 lg:py-5">
        <h2 className="text-base font-semibold tracking-tight text-on-surface">
          {PROFILE_CARD_COPY.title}
        </h2>
        <p className="mt-0.5 text-[13px] text-on-surface-subtle">
          {PROFILE_CARD_COPY.subtitle}
        </p>
      </header>

      <form onSubmit={handleSubmit}>
        <div className="flex flex-col gap-5 p-5 lg:p-6">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary-container text-base font-semibold text-on-primary-container">
              {initials}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-on-surface">
                {profile.name || DEFAULT_PROFILE.name}
              </p>
              <p className="truncate text-[13px] text-on-surface-subtle">
                {profile.role || DEFAULT_PROFILE.role}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              id="settings-name"
              label={PROFILE_CARD_COPY.nameLabel}
              placeholder={PROFILE_CARD_COPY.namePlaceholder}
              value={profile.name}
              onChange={(event) => {
                setSaved(false);
                setProfile((prev) => ({ ...prev, name: event.target.value }));
              }}
            />
            <Input
              id="settings-role"
              label={PROFILE_CARD_COPY.roleLabel}
              placeholder={PROFILE_CARD_COPY.rolePlaceholder}
              value={profile.role}
              onChange={(event) => {
                setSaved(false);
                setProfile((prev) => ({ ...prev, role: event.target.value }));
              }}
            />
          </div>

          <Input
            id="settings-email"
            type="email"
            label={PROFILE_CARD_COPY.emailLabel}
            placeholder={PROFILE_CARD_COPY.emailPlaceholder}
            value={profile.email}
            onChange={(event) => {
              setSaved(false);
              setProfile((prev) => ({ ...prev, email: event.target.value }));
            }}
          />

          <div className="rounded-lg border border-border-subtle bg-surface-subtle px-3.5 py-2.5">
            <p className="text-xs font-medium text-on-surface-muted">
              {PROFILE_CARD_COPY.demoUserIdLabel}
            </p>
            <p className="mt-0.5 break-all font-mono text-xs text-on-surface-subtle">
              {demoUserId || PROFILE_CARD_COPY.demoUserIdUnset}
            </p>
          </div>
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle bg-surface-subtle px-5 py-3.5 lg:px-6">
          <div className="min-h-5">
            {saved ? (
              <p
                role="status"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-on-success-container"
              >
                <CheckCircle2
                  className="h-4 w-4 text-success"
                  aria-hidden="true"
                />
                <span>{PROFILE_CARD_COPY.savedMessage}</span>
              </p>
            ) : null}
          </div>
          <Button type="submit" variant="primary">
            {PROFILE_CARD_COPY.saveButton}
          </Button>
        </footer>
      </form>
    </section>
  );
}
