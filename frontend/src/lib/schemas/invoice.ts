import { z } from "zod";

import { INVOICE_VALIDATION_MESSAGES } from "@/lib/constants/invoices";
import { CURRENCY_DEFAULTS } from "@/lib/constants/transactions";

export const invoiceStatusSchema = z.enum(["draft", "sent", "paid", "overdue"]);

export const invoiceLineItemSchema = z.object({
  description: z.string().trim().min(1, "Description is required.").max(300),
  qty: z.coerce.number().finite().positive("Qty must be > 0."),
  rate: z.coerce.number().finite().nonnegative("Rate must be >= 0."),
});

const invoiceBaseSchema = z.object({
  invoice_number: z
    .string()
    .trim()
    .min(1, INVOICE_VALIDATION_MESSAGES.invoiceNumberRequired)
    .max(50, INVOICE_VALIDATION_MESSAGES.invoiceNumberMaxLength),
  client_name: z
    .string()
    .trim()
    .min(1, INVOICE_VALIDATION_MESSAGES.clientNameRequired)
    .max(150, INVOICE_VALIDATION_MESSAGES.clientNameMaxLength),
  client_email: z
    .string()
    .trim()
    .max(255, INVOICE_VALIDATION_MESSAGES.clientEmailMaxLength)
    .email(INVOICE_VALIDATION_MESSAGES.clientEmailInvalid)
    .nullable()
    .optional(),
  client_address: z.string().trim().max(500).nullable().optional(),
  client_gstin: z.string().trim().max(32).nullable().optional(),
  amount: z.coerce
    .number()
    .finite(INVOICE_VALIDATION_MESSAGES.amountPositive)
    .positive(INVOICE_VALIDATION_MESSAGES.amountPositive),
  tax_rate: z.coerce.number().finite().min(0).max(100).default(0),
  currency: z
    .string()
    .trim()
    .length(3, INVOICE_VALIDATION_MESSAGES.currencyLength)
    .default(CURRENCY_DEFAULTS.code),
  status: invoiceStatusSchema.default("draft"),
  issue_date: z.string().min(1, INVOICE_VALIDATION_MESSAGES.issueDateRequired),
  due_date: z.string().min(1, INVOICE_VALIDATION_MESSAGES.dueDateRequired),
  description: z
    .string()
    .max(1000, INVOICE_VALIDATION_MESSAGES.descriptionMaxLength)
    .nullable()
    .optional(),
  line_items: z.array(invoiceLineItemSchema).nullable().optional(),
});

export const invoiceCreateSchema = invoiceBaseSchema.refine(
  (data) => data.due_date >= data.issue_date,
  {
    message: INVOICE_VALIDATION_MESSAGES.dueDateBeforeIssue,
    path: ["due_date"],
  },
);

export const invoiceUpdateSchema = invoiceBaseSchema
  .partial()
  .refine(
    (data) =>
      !data.issue_date || !data.due_date || data.due_date >= data.issue_date,
    {
      message: INVOICE_VALIDATION_MESSAGES.dueDateBeforeIssue,
      path: ["due_date"],
    },
  );

export const invoiceReadSchema = invoiceBaseSchema.extend({
  id: z.string().uuid(),
  user_id: z.string().uuid(),
  created_at: z.string(),
});

export const invoiceListResponseSchema = z.object({
  items: z.array(invoiceReadSchema),
  total: z.number().int().nonnegative(),
});

export type InvoiceStatus = z.infer<typeof invoiceStatusSchema>;
export type InvoiceLineItem = z.infer<typeof invoiceLineItemSchema>;
export type InvoiceCreate = z.infer<typeof invoiceCreateSchema>;
export type InvoiceUpdate = z.infer<typeof invoiceUpdateSchema>;
export type InvoiceRead = z.infer<typeof invoiceReadSchema>;
export type InvoiceListResponse = z.infer<typeof invoiceListResponseSchema>;
