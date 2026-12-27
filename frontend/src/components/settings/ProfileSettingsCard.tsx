"use client";

import { Camera, ImageUp, Loader2, LogOut, Trash2 } from "lucide-react";
import { useEffect, useRef, useState, type ChangeEvent } from "react";

import { useAuth } from "@/components/auth/AuthProvider";
import { Button } from "@/components/ui/Button";
import { ErrorAlert } from "@/components/ui/ErrorAlert";
import { Skeleton } from "@/components/ui/Skeleton";
import { API_ERRORS } from "@/lib/constants/api";
import { AUTH_ACTIONS } from "@/lib/constants/auth";
import { NumberValues } from "@/lib/constants/numbers";
import { PROFILE_CARD_COPY } from "@/lib/constants/settings";
import { removeAvatar, uploadAvatar } from "@/lib/services/settings";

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
  const { user, loading, updateUser, logout } = useAuth();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [savingAvatar, setSavingAvatar] = useState(false);
  const [avatarError, setAvatarError] = useState<string | null>(null);

  const avatarUrl = user?.avatar_url ?? null;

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
    if (savingAvatar) {
      return;
    }
    if (avatarUrl) {
      setMenuOpen((previousValue) => !previousValue);
      return;
    }
    fileInputRef.current?.click();
  };

  const handleReplaceClick = () => {
    setMenuOpen(false);
    fileInputRef.current?.click();
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    setAvatarError(null);
    const file = event.target.files?.[NumberValues.zero];
    event.target.value = "";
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

    setSavingAvatar(true);
    try {
      const updated = await uploadAvatar(file);
      updateUser({ avatar_url: updated.avatar_url ?? null });
    } catch (caughtError) {
      setAvatarError(
        caughtError instanceof Error
          ? caughtError.message
          : API_ERRORS.saveAvatarFailed,
      );
    } finally {
      setSavingAvatar(false);
    }
  };

  const handleRemoveAvatar = async () => {
    setMenuOpen(false);
    setAvatarError(null);
    setSavingAvatar(true);
    try {
      const updated = await removeAvatar();
      updateUser({ avatar_url: updated.avatar_url ?? null });
    } catch (caughtError) {
      setAvatarError(
        caughtError instanceof Error
          ? caughtError.message
          : API_ERRORS.deleteAvatarFailed,
      );
    } finally {
      setSavingAvatar(false);
    }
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
                disabled={savingAvatar}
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
                className="group relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-primary-container text-lg font-semibold text-on-primary-container transition-opacity focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-70 cursor-pointer"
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
                <span
                  className={
                    savingAvatar
                      ? "absolute inset-0 flex items-center justify-center bg-on-surface/50 text-white opacity-100"
                      : "absolute inset-0 flex items-center justify-center bg-on-surface/50 text-white opacity-0 transition-opacity duration-150 group-hover:opacity-100"
                  }
                >
                  {savingAvatar ? (
                    <Loader2
                      className="h-5 w-5 animate-spin"
                      aria-hidden="true"
                    />
                  ) : (
                    <Camera className="h-5 w-5" aria-hidden="true" />
                  )}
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

            <div className="min-w-0 flex-1">
              <p className="truncate text-base font-semibold text-on-surface">
                {user.name}
              </p>
              <p className="truncate text-sm text-on-surface-subtle">
                {user.email}
              </p>
            </div>

            <Button
              variant="secondary"
              size="sm"
              onClick={logout}
              className="shrink-0 text-danger hover:bg-danger-container hover:text-on-danger-container"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>{AUTH_ACTIONS.signOut}</span>
            </Button>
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
