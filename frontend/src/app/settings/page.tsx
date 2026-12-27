"use client";

import { Wallet } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { CategoriesCard } from "@/components/settings/CategoriesCard";
import { CategoryDrawer } from "@/components/settings/CategoryDrawer";
import { DataExportCard } from "@/components/settings/DataExportCard";
import { MonthlyBudgetCard } from "@/components/settings/MonthlyBudgetCard";
import { PreferencesCard } from "@/components/settings/PreferencesCard";
import { ProfileSettingsCard } from "@/components/settings/ProfileSettingsCard";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { ErrorAlert } from "@/components/ui/ErrorAlert";
import { API_ERRORS } from "@/lib/constants/api";
import { BRAND_CONFIG } from "@/lib/constants/navigation";
import {
  CATEGORIES_CARD_COPY,
  SETTINGS_PAGE_COPY,
  SETTINGS_TABS,
  type SettingsTabValue,
} from "@/lib/constants/settings";
import type {
  CategoryCreate,
  CategoryRead,
  CategoryUpdate,
  SettingsRead,
  SettingsUpdate,
} from "@/lib/schemas/settings";
import {
  createCategory,
  deleteCategory,
  getSettings,
  listCategories,
  updateCategory,
  updateSettings,
} from "@/lib/services/settings";
import { cn } from "@/lib/utils/format";

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<SettingsTabValue>("categories");

  const [categories, setCategories] = useState<CategoryRead[]>([]);
  const [settings, setSettings] = useState<SettingsRead | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerMode, setDrawerMode] = useState<"create" | "edit">("create");
  const [editingCategory, setEditingCategory] = useState<CategoryRead | null>(
    null,
  );
  const [drawerError, setDrawerError] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<CategoryRead | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchCategories = useCallback(async () => {
    try {
      const response = await listCategories();
      setCategories(response.items);
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : API_ERRORS.loadCategoriesFailed,
      );
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    Promise.allSettled([listCategories(), getSettings()])
      .then(([categoriesResult, settingsResult]) => {
        if (cancelled) {
          return;
        }
        if (categoriesResult.status === "fulfilled") {
          setCategories(categoriesResult.value.items);
        } else {
          setError(
            categoriesResult.reason instanceof Error
              ? categoriesResult.reason.message
              : API_ERRORS.loadCategoriesFailed,
          );
        }

        if (settingsResult.status === "fulfilled") {
          setSettings(settingsResult.value);
        } else {
          setError(
            settingsResult.reason instanceof Error
              ? settingsResult.reason.message
              : API_ERRORS.loadSettingsFailed,
          );
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const openCreateDrawer = () => {
    setDrawerMode("create");
    setEditingCategory(null);
    setDrawerError(null);
    setDrawerOpen(true);
  };

  const openEditDrawer = (category: CategoryRead) => {
    setDrawerMode("edit");
    setEditingCategory(category);
    setDrawerError(null);
    setDrawerOpen(true);
  };

  const closeDrawer = () => {
    setDrawerOpen(false);
    setDrawerError(null);
  };

  const handleCreateCategory = async (payload: CategoryCreate) => {
    setDrawerError(null);
    try {
      await createCategory(payload);
      setDrawerOpen(false);
      await fetchCategories();
    } catch (caughtError) {
      setDrawerError(
        caughtError instanceof Error
          ? caughtError.message
          : API_ERRORS.saveCategoryFailed,
      );
    }
  };

  const handleUpdateCategory = async (id: string, payload: CategoryUpdate) => {
    setDrawerError(null);
    try {
      await updateCategory(id, payload);
      setDrawerOpen(false);
      await fetchCategories();
    } catch (caughtError) {
      setDrawerError(
        caughtError instanceof Error
          ? caughtError.message
          : API_ERRORS.saveCategoryFailed,
      );
    }
  };

  const handleDeleteCategory = (category: CategoryRead) => {
    setPendingDelete(category);
  };

  const confirmDeleteCategory = async () => {
    if (!pendingDelete) {
      return;
    }
    const category = pendingDelete;
    setDeletingId(category.id);
    setError(null);
    try {
      await deleteCategory(category.id);
      setPendingDelete(null);
      setCategories((previousValue) =>
        previousValue.filter((item) => item.id !== category.id),
      );
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : API_ERRORS.deleteCategoryFailed,
      );
    } finally {
      setDeletingId(null);
    }
  };

  const handleSaveSettings = async (payload: SettingsUpdate) => {
    const updated = await updateSettings(payload);
    setSettings(updated);
  };

  return (
    <>
      {/* Mobile Top Header */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-2 border-b border-border bg-surface px-4 lg:hidden">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-on-primary shadow-sm">
            <Wallet className="h-4 w-4" aria-hidden="true" />
          </div>
          <span className="text-sm font-semibold tracking-tight text-on-surface">
            {BRAND_CONFIG.name}
          </span>
        </div>
        <ThemeToggle compact />
      </header>

      {/* Desktop Top Header */}
      <header className="hidden min-h-16 flex-wrap items-center justify-between gap-4 border-b border-border bg-surface px-6 py-3.5 lg:flex">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-on-surface">
            {SETTINGS_PAGE_COPY.title}
          </h1>
          <p className="text-[13px] text-on-surface-subtle">
            {SETTINGS_PAGE_COPY.subtitle}
          </p>
        </div>
      </header>

      <div className="min-h-0 flex-1 lg:overflow-y-auto">
        <main className="mx-auto flex w-full max-w-[1040px] flex-1 flex-col gap-5 p-4 lg:p-6">
          <div className="lg:hidden">
            <h1 className="text-lg font-semibold tracking-tight text-on-surface">
              {SETTINGS_PAGE_COPY.title}
            </h1>
            <p className="text-[13px] text-on-surface-subtle">
              {SETTINGS_PAGE_COPY.mobileSubtitle}
            </p>
          </div>

          {/* Horizontal Tab Bar */}
          <nav
            aria-label="Settings sections"
            className="flex items-center gap-5 border-b border-border sm:gap-6"
          >
            {SETTINGS_TABS.map((tab) => {
              const isActive = activeTab === tab.value;
              return (
                <button
                  key={tab.value}
                  type="button"
                  aria-current={isActive ? "page" : undefined}
                  onClick={() => setActiveTab(tab.value)}
                  className={cn(
                    "border-b-2 pb-2.5 text-sm font-medium transition-colors duration-150 cursor-pointer sm:pb-3",
                    isActive
                      ? "border-primary text-primary-text"
                      : "border-transparent text-on-surface-muted hover:text-on-surface",
                  )}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          {error ? (
            <ErrorAlert
              message={error}
              dismissLabel={SETTINGS_PAGE_COPY.dismissMessage}
              onDismiss={() => setError(null)}
            />
          ) : null}

          {activeTab === "categories" ? (
            <CategoriesCard
              items={categories}
              loading={loading}
              deletingId={deletingId}
              onAdd={openCreateDrawer}
              onEdit={openEditDrawer}
              onDelete={(category) => void handleDeleteCategory(category)}
            />
          ) : null}

          {activeTab === "budget" ? (
            <MonthlyBudgetCard
              key={
                settings
                  ? `${settings.default_currency}-${settings.monthly_budget ?? ""}`
                  : "loading"
              }
              settings={settings}
              loading={loading}
              onSave={handleSaveSettings}
            />
          ) : null}

          {activeTab === "profile" ? (
            <div className="flex flex-col gap-5">
              <ProfileSettingsCard />
              <PreferencesCard
                settings={settings}
                onSaveSettings={handleSaveSettings}
              />
              <DataExportCard />
            </div>
          ) : null}
        </main>
      </div>

      <CategoryDrawer
        open={drawerOpen}
        mode={drawerMode}
        category={editingCategory}
        submitError={drawerError}
        onClose={closeDrawer}
        onCreate={handleCreateCategory}
        onUpdate={handleUpdateCategory}
      />

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Delete Category"
        description={
          pendingDelete
            ? `${CATEGORIES_CARD_COPY.deleteConfirmPrefix} "${pendingDelete.name}"${CATEGORIES_CARD_COPY.deleteConfirmSuffix}`
            : ""
        }
        confirmLabel={deletingId ? "Deleting..." : "Delete"}
        busy={deletingId !== null}
        onConfirm={() => void confirmDeleteCategory()}
        onCancel={() => setPendingDelete(null)}
      />
    </>
  );
}
