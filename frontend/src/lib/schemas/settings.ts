import { z } from "zod";

import { transactionTypeSchema } from "@/lib/schemas/transaction";
import { NumberValues } from "@/lib/constants/numbers";

export const categoryCreateSchema = z.object({
  name: z
    .string()
    .trim()
    .min(NumberValues.one, "Category name is required.")
    .max(NumberValues.sixty),
  type: transactionTypeSchema.default("expense"),
  color: z
    .string()
    .trim()
    .min(NumberValues.four)
    .max(NumberValues.twenty)
    .default("#4F46E5"),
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
  name: z.string().min(NumberValues.one),
  email: z.string().email(),
  avatar_url: z.string().nullable().optional(),
  default_currency: z.string().length(NumberValues.three),
  monthly_budget: z.coerce.number().finite().positive().nullable().optional(),
  current_month_spend: z.coerce
    .number()
    .finite()
    .nonnegative()
    .default(NumberValues.zero),
});

export const settingsUpdateSchema = z.object({
  name: z
    .string()
    .trim()
    .min(NumberValues.one)
    .max(NumberValues.oneTwenty)
    .optional(),
  default_currency: z.string().trim().length(NumberValues.three).optional(),
  monthly_budget: z.coerce.number().finite().positive().nullable().optional(),
});

export type CategoryCreate = z.infer<typeof categoryCreateSchema>;
export type CategoryUpdate = z.infer<typeof categoryUpdateSchema>;
export type CategoryRead = z.infer<typeof categoryReadSchema>;
export type CategoryListResponse = z.infer<typeof categoryListResponseSchema>;
export type SettingsRead = z.infer<typeof settingsReadSchema>;
export type SettingsUpdate = z.infer<typeof settingsUpdateSchema>;
