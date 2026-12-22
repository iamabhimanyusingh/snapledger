import { z } from "zod";

import {
  CURRENCY_DEFAULTS,
  FORM_VALIDATION_MESSAGES,
} from "@/lib/constants/transactions";

export const transactionTypeSchema = z.enum(["expense", "income"]);
export const transactionSourceSchema = z.enum([
  "manual",
  "receipt_ai",
  "sms_ai",
]);

const transactionBaseSchema = z.object({
  type: transactionTypeSchema.default("expense"),
  amount: z.coerce
    .number()
    .finite(FORM_VALIDATION_MESSAGES.amountPositive)
    .positive(FORM_VALIDATION_MESSAGES.amountPositive),
  currency: z
    .string()
    .trim()
    .length(3, FORM_VALIDATION_MESSAGES.currencyLength)
    .default(CURRENCY_DEFAULTS.code),
  merchant: z
    .string()
    .trim()
    .min(1, FORM_VALIDATION_MESSAGES.merchantRequired)
    .max(150, FORM_VALIDATION_MESSAGES.merchantMaxLength),
  category: z
    .string()
    .trim()
    .min(1, FORM_VALIDATION_MESSAGES.categoryRequired)
    .max(60),
  transaction_date: z.string().min(1, FORM_VALIDATION_MESSAGES.dateRequired),
  notes: z
    .string()
    .max(500, FORM_VALIDATION_MESSAGES.notesMaxLength)
    .nullable()
    .optional(),
  source: transactionSourceSchema.default("manual"),
  is_verified: z.boolean().default(true),
  ai_confidence: z.number().min(0).max(1).nullable().optional(),
  receipt_url: z.string().max(500).nullable().optional(),
});

export const transactionCreateSchema = transactionBaseSchema.extend({
  user_id: z.string().uuid(FORM_VALIDATION_MESSAGES.userIdInvalid),
});

export const transactionUpdateSchema = transactionBaseSchema.partial();

export const transactionReadSchema = transactionBaseSchema.extend({
  id: z.string().uuid(),
  user_id: z.string().uuid(),
  created_at: z.string(),
});

export const transactionListResponseSchema = z.object({
  items: z.array(transactionReadSchema),
  total: z.number().int().nonnegative(),
});

export type TransactionType = z.infer<typeof transactionTypeSchema>;
export type TransactionSource = z.infer<typeof transactionSourceSchema>;
export type TransactionCreate = z.infer<typeof transactionCreateSchema>;
export type TransactionUpdate = z.infer<typeof transactionUpdateSchema>;
export type TransactionRead = z.infer<typeof transactionReadSchema>;
export type TransactionListResponse = z.infer<
  typeof transactionListResponseSchema
>;
