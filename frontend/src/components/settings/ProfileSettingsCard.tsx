"use client";

import { Camera, ImageUp, Trash2 } from "lucide-react";
import { useEffect, useRef, useState, type ChangeEvent } from "react";

import { useAuth } from "@/components/auth/AuthProvider";
import { ErrorAlert } from "@/components/ui/ErrorAlert";
import { Skeleton } from "@/components/ui/Skeleton";
import {
  PROFILE_CARD_COPY,
  SETTINGS_STORAGE_KEYS,
} from "@/lib/constants/settings";
import { NumberValues } from "@/lib/constants/numbers";

export const PROFILE_AVATAR_EVENT = "snapledger:avatar-updated";
const MAX_AVATAR_BYTES =
  NumberValues.two *
  NumberValues.oneThousandTwentyFour *
  NumberValues.oneThousandTwentyFour; // 2 MB

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === NumberValues.zero) {
    return "SL";
  }
  if (parts.length === NumberValues.one) {
    return parts[NumberValues.zero]
      .slice(NumberValues.zero, NumberValues.two)
      .toUpperCase();
  }
  return `${parts[NumberValues.zero][NumberValues.zero]}${parts[parts.length - NumberValues.one][NumberValues.zero]}`.toUpperCase();
}

export function ProfileSettingsCard() {
  const { user, loading } = useAuth();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [avatarError, setAvatarError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    try {
      const stored = window.localStorage.getItem(SETTINGS_STORAGE_KEYS.avatar);
      Promise.resolve().then(() => {
        if (!cancelled) {
          setAvatarUrl(stored);
        }
      });
    } catch {
      // Ignore storage errors.
    }
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) {
      return;
    }
    const handleOutsideClick = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  const handleAvatarClick = () => {
    if (avatarUrl) {
      setMenuOpen((prev) => !prev);
      return;
    }
    fileInputRef.current?.click();
  };

  const handleReplaceClick = () => {
    setMenuOpen(false);
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    setAvatarError(null);
    const file = event.target.files?.[NumberValues.zero];
    if (!file) {
      return;
    }

    if (!file.type.startsWith("image/")) {
      setAvatarError("Please upload an image file (PNG, JPG, or WEBP).");
      return;
    }
    if (file.size > MAX_AVATAR_BYTES) {
      setAvatarError("Profile picture must be 2 MB or smaller.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : null;
      if (!result) {
        return;
      }
      try {
        window.localStorage.setItem(SETTINGS_STORAGE_KEYS.avatar, result);
        window.dispatchEvent(new Event(PROFILE_AVATAR_EVENT));
      } catch {
        setAvatarError("Unable to store profile picture locally.");
        return;
      }
      setAvatarUrl(result);
    };
    reader.readAsDataURL(file);
    event.target.value = "";
  };

  const handleRemoveAvatar = () => {
    setMenuOpen(false);
    setAvatarError(null);
    try {
      window.localStorage.removeItem(SETTINGS_STORAGE_KEYS.avatar);
      window.dispatchEvent(new Event(PROFILE_AVATAR_EVENT));
    } catch {
      // Ignore storage errors.
    }
    setAvatarUrl(null);
  };

  return (
    <section
      aria-label={PROFILE_CARD_COPY.title}
      className="rounded-xl border border-border bg-surface shadow-sm"
    >
      <header className="border-b border-border px-5 py-4 lg:px-6 lg:py-5">
        <h2 className="text-base font-semibold tracking-tight text-on-surface">
          {PROFILE_CARD_COPY.title}
        </h2>
        <p className="mt-0.5 text-[13px] text-on-surface-subtle">
          {PROFILE_CARD_COPY.subtitle}
        </p>
      </header>

      <div className="flex flex-col gap-4 p-5 lg:p-6">
        {avatarError ? (
          <ErrorAlert
            message={avatarError}
            onDismiss={() => setAvatarError(null)}
          />
        ) : null}

        {loading ? (
          <div className="flex items-center gap-4">
            <Skeleton className="h-16 w-16 rounded-full" />
            <div className="flex flex-col gap-2">
              <Skeleton className="h-4 w-36" />
              <Skeleton className="h-3.5 w-48" />
            </div>
          </div>
        ) : user ? (
          <div className="flex items-center gap-4">
            <div ref={menuRef} className="relative">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={handleAvatarClick}
                aria-haspopup={avatarUrl ? "menu" : undefined}
                aria-expanded={avatarUrl ? menuOpen : undefined}
                aria-label={
                  avatarUrl
                    ? "Profile picture options"
                    : "Upload profile picture"
                }
                title={
                  avatarUrl ? "Edit profile picture" : "Upload profile picture"
                }
                className="group relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-primary-container text-lg font-semibold text-on-primary-container transition-opacity focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary cursor-pointer"
              >
                {avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={avatarUrl}
                    alt={`${user.name} profile picture`}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span>{getInitials(user.name)}</span>
                )}
                <span className="absolute inset-0 flex items-center justify-center bg-on-surface/50 text-white opacity-0 transition-opacity duration-150 group-hover:opacity-100">
                  <Camera className="h-5 w-5" aria-hidden="true" />
                </span>
              </button>

              {menuOpen && avatarUrl ? (
                <div
                  role="menu"
                  className="absolute left-0 top-[calc(100%+8px)] z-20 w-44 rounded-xl border border-border bg-surface p-1.5 shadow-lg"
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleReplaceClick}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium text-on-surface transition-colors hover:bg-surface-muted cursor-pointer"
                  >
                    <ImageUp
                      className="h-4 w-4 text-on-surface-muted"
                      aria-hidden="true"
                    />
                    <span>Replace photo</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleRemoveAvatar}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium text-danger transition-colors hover:bg-danger-container hover:text-on-danger-container cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                    <span>Remove photo</span>
                  </button>
                </div>
              ) : null}
            </div>

            <div className="min-w-0">
              <p className="truncate text-base font-semibold text-on-surface">
                {user.name}
              </p>
              <p className="truncate text-sm text-on-surface-subtle">
                {user.email}
              </p>
            </div>
          </div>
        ) : (
          <p className="text-sm text-on-surface-subtle">
            Sign in to view your account details.
          </p>
        )}
      </div>
    </section>
  );
}
