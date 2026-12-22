import { z } from "zod";

import {
  transactionSourceSchema,
  transactionTypeSchema,
} from "@/lib/schemas/transaction";

export const smartParseTextRequestSchema = z.object({
  raw_text: z.string().trim().min(1).max(5000),
});

export const smartParseDraftSchema = z.object({
  title: z.string().min(1).max(150),
  amount: z.coerce.number().finite().nonnegative(),
  currency: z.string().length(3).default("INR"),
  type: transactionTypeSchema,
  category: z.string().min(1).max(60),
  transaction_date: z.string().min(1),
  notes: z.string().max(500).nullable().optional(),
  source: transactionSourceSchema,
  ai_confidence: z.number().min(0).max(1),
});

export type SmartParseTextRequest = z.infer<typeof smartParseTextRequestSchema>;
export type SmartParseDraft = z.infer<typeof smartParseDraftSchema>;
