import { z } from "zod";

import { transactionTypeSchema } from "@/lib/schemas/transaction";

export const categoryCreateSchema = z.object({
  name: z.string().trim().min(1, "Category name is required.").max(60),
  type: transactionTypeSchema.default("expense"),
  color: z.string().trim().min(4).max(20).default("#4F46E5"),
});

export const categoryUpdateSchema = categoryCreateSchema.partial();

export const categoryReadSchema = categoryCreateSchema.extend({
  id: z.string().uuid(),
  user_id: z.string().uuid(),
  created_at: z.string(),
});

export const categoryListResponseSchema = z.object({
  items: z.array(categoryReadSchema),
  total: z.number().int().nonnegative(),
});

export const settingsReadSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1),
  email: z.string().email(),
  default_currency: z.string().length(3),
  monthly_budget: z.coerce.number().finite().positive().nullable().optional(),
  current_month_spend: z.coerce.number().finite().nonnegative().default(0),
});

export const settingsUpdateSchema = z.object({
  name: z.string().trim().min(1).max(120).optional(),
  default_currency: z.string().trim().length(3).optional(),
  monthly_budget: z.coerce.number().finite().positive().nullable().optional(),
});

export type CategoryCreate = z.infer<typeof categoryCreateSchema>;
export type CategoryUpdate = z.infer<typeof categoryUpdateSchema>;
export type CategoryRead = z.infer<typeof categoryReadSchema>;
export type CategoryListResponse = z.infer<typeof categoryListResponseSchema>;
export type SettingsRead = z.infer<typeof settingsReadSchema>;
export type SettingsUpdate = z.infer<typeof settingsUpdateSchema>;
