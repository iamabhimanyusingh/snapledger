import { Pencil, Plus, Tag, Trash2 } from "lucide-react";

import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { CATEGORIES_CARD_COPY } from "@/lib/constants/settings";
import type { CategoryRead } from "@/lib/schemas/settings";
import { NumberValues } from "@/lib/constants/numbers";

export interface CategoriesCardProps {
  items: CategoryRead[];
  loading: boolean;
  deletingId: string | null;
  onAdd: () => void;
  onEdit: (category: CategoryRead) => void;
  onDelete: (category: CategoryRead) => void;
}

export function CategoriesCard({
  items,
  loading,
  deletingId,
  onAdd,
  onEdit,
  onDelete,
}: CategoriesCardProps) {
  return (
    <section
      aria-label={CATEGORIES_CARD_COPY.title}
      className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm"
    >
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border px-5 py-4 lg:px-6 lg:py-5">
        <div>
          <h2 className="text-base font-semibold tracking-tight text-on-surface">
            <span className="sm:hidden">
              {CATEGORIES_CARD_COPY.mobileTitle}
            </span>
            <span className="hidden sm:inline">
              {CATEGORIES_CARD_COPY.title}
            </span>
          </h2>
          <p className="mt-0.5 hidden text-[13px] text-on-surface-subtle sm:block">
            {CATEGORIES_CARD_COPY.subtitle}
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          onClick={onAdd}
          className="sm:px-4 sm:py-2 sm:text-sm sm:rounded-lg"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span className="sm:hidden">
            {CATEGORIES_CARD_COPY.addButtonShort}
          </span>
          <span className="hidden sm:inline">
            {CATEGORIES_CARD_COPY.addButton}
          </span>
        </Button>
      </header>

      {loading ? (
        <ul className="divide-y divide-border-subtle">
          {Array.from({ length: NumberValues.five }, (_, index) => (
            <li
              key={index}
              className="flex items-center justify-between gap-4 px-5 py-3.5 lg:px-6"
            >
              <div className="flex items-center gap-3">
                <Skeleton className="h-3 w-3 rounded-full" />
                <Skeleton className="h-4 w-36" />
              </div>
              <div className="flex items-center gap-3">
                <Skeleton className="h-5 w-16 rounded-full" />
                <Skeleton className="h-8 w-16 rounded-lg" />
              </div>
            </li>
          ))}
        </ul>
      ) : items.length === NumberValues.zero ? (
        <EmptyState
          icon={<Tag className="h-6 w-6" aria-hidden="true" />}
          title={CATEGORIES_CARD_COPY.emptyTitle}
          description={CATEGORIES_CARD_COPY.emptyDescription}
          action={
            <Button variant="primary" onClick={onAdd}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>{CATEGORIES_CARD_COPY.addButton}</span>
            </Button>
          }
        />
      ) : (
        <ul className="divide-y divide-border-subtle">
          {items.map((category) => {
            const isIncome = category.type === "income";
            const isDeleting = deletingId === category.id;

            return (
              <li
                key={category.id}
                className="flex items-center justify-between gap-4 px-5 py-3.5 transition-colors duration-150 hover:bg-surface-subtle lg:px-6"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className="h-3 w-3 shrink-0 rounded-full"
                    style={{ backgroundColor: category.color }}
                    aria-hidden="true"
                  />
                  <span className="truncate text-sm font-semibold text-on-surface">
                    {category.name}
                  </span>
                </div>

                <div className="flex shrink-0 items-center gap-3 sm:gap-4">
                  <Badge tone={isIncome ? "success" : "danger"}>
                    {isIncome ? "Income" : "Expense"}
                  </Badge>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      disabled={isDeleting}
                      aria-label={`${CATEGORIES_CARD_COPY.editAriaPrefix} ${category.name}`}
                      onClick={() => onEdit(category)}
                    >
                      <Pencil className="h-4 w-4" aria-hidden="true" />
                    </Button>
                    <Button
                      variant="danger-ghost"
                      size="icon"
                      disabled={isDeleting}
                      aria-label={`${CATEGORIES_CARD_COPY.deleteAriaPrefix} ${category.name}`}
                      onClick={() => onDelete(category)}
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
