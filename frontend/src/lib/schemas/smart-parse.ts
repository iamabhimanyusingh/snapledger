import { z } from "zod";

import {
  transactionSourceSchema,
  transactionTypeSchema,
} from "@/lib/schemas/transaction";
import { NumberValues } from "@/lib/constants/numbers";

export const smartParseTextRequestSchema = z.object({
  raw_text: z
    .string()
    .trim()
    .min(NumberValues.one)
    .max(NumberValues.fiveThousand),
});

export const smartParseDraftSchema = z.object({
  title: z.string().min(NumberValues.one).max(NumberValues.oneFifty),
  amount: z.coerce.number().finite().nonnegative(),
  currency: z.string().length(NumberValues.three).default("INR"),
  type: transactionTypeSchema,
  category: z.string().min(NumberValues.one).max(NumberValues.sixty),
  transaction_date: z.string().min(NumberValues.one),
  notes: z.string().max(NumberValues.fiveHundred).nullable().optional(),
  source: transactionSourceSchema,
  ai_confidence: z.number().min(NumberValues.zero).max(NumberValues.one),
});

export type SmartParseTextRequest = z.infer<typeof smartParseTextRequestSchema>;
export type SmartParseDraft = z.infer<typeof smartParseDraftSchema>;
