"use client";

import { useEffect, useMemo, useState } from "react";

import { listCategories } from "@/lib/services/settings";
import type { CategoryRead } from "@/lib/schemas/settings";

export function useCategories(fallbackNames: readonly string[] = []) {
  const [categories, setCategories] = useState<CategoryRead[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    listCategories()
      .then((response) => {
        if (!cancelled) {
          setCategories(response.items);
        }
      })
      .catch(() => {
        // Keep empty list so callers fall back cleanly when unauthenticated or offline.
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

  const categoryNames = useMemo(() => {
    if (categories.length > 0) {
      return categories.map((item) => item.name);
    }
    return [...fallbackNames];
  }, [categories, fallbackNames]);

  return { categories, categoryNames, loading };
}
