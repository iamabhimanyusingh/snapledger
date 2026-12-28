import { z } from "zod";

import { INVOICE_VALIDATION_MESSAGES } from "@/lib/constants/invoices";
import { CURRENCY_DEFAULTS } from "@/lib/constants/transactions";
import { NumberValues } from "@/lib/constants/numbers";

export const invoiceStatusSchema = z.enum(["draft", "sent", "paid", "overdue"]);

export const invoiceLineItemSchema = z.object({
  description: z
    .string()
    .trim()
    .min(NumberValues.one, "Description is required.")
    .max(NumberValues.threeHundred),
  qty: z.coerce.number().finite().positive("Qty must be > 0."),
  rate: z.coerce.number().finite().nonnegative("Rate must be >= 0."),
});

const invoiceBaseSchema = z.object({
  invoice_number: z
    .string()
    .trim()
    .min(NumberValues.one, INVOICE_VALIDATION_MESSAGES.invoiceNumberRequired)
    .max(
      NumberValues.fifty,
      INVOICE_VALIDATION_MESSAGES.invoiceNumberMaxLength,
    ),
  client_name: z
    .string()
    .trim()
    .min(NumberValues.one, INVOICE_VALIDATION_MESSAGES.clientNameRequired)
    .max(
      NumberValues.oneFifty,
      INVOICE_VALIDATION_MESSAGES.clientNameMaxLength,
    ),
  client_email: z
    .string()
    .trim()
    .max(
      NumberValues.twoFiftyFive,
      INVOICE_VALIDATION_MESSAGES.clientEmailMaxLength,
    )
    .email(INVOICE_VALIDATION_MESSAGES.clientEmailInvalid)
    .nullable()
    .optional(),
  client_address: z
    .string()
    .trim()
    .max(NumberValues.fiveHundred)
    .nullable()
    .optional(),
  client_gstin: z
    .string()
    .trim()
    .max(NumberValues.thirtyTwo)
    .nullable()
    .optional(),
  amount: z.coerce
    .number()
    .finite(INVOICE_VALIDATION_MESSAGES.amountPositive)
    .positive(INVOICE_VALIDATION_MESSAGES.amountPositive),
  tax_rate: z.coerce
    .number()
    .finite()
    .min(NumberValues.zero)
    .max(NumberValues.oneHundred)
    .default(NumberValues.zero),
  currency: z
    .string()
    .trim()
    .length(NumberValues.three, INVOICE_VALIDATION_MESSAGES.currencyLength)
    .default(CURRENCY_DEFAULTS.code),
  status: invoiceStatusSchema.default("draft"),
  issue_date: z
    .string()
    .min(NumberValues.one, INVOICE_VALIDATION_MESSAGES.issueDateRequired),
  due_date: z
    .string()
    .min(NumberValues.one, INVOICE_VALIDATION_MESSAGES.dueDateRequired),
  description: z
    .string()
    .max(
      NumberValues.oneThousand,
      INVOICE_VALIDATION_MESSAGES.descriptionMaxLength,
    )
    .nullable()
    .optional(),
  line_items: z.array(invoiceLineItemSchema).nullable().optional(),
});

export const invoiceCreateSchema = invoiceBaseSchema
  .extend({
    invoice_number: z
      .string()
      .trim()
      .toUpperCase()
      .regex(
        /^INV-\d{4}-\d{4}$/,
        INVOICE_VALIDATION_MESSAGES.invoiceNumberPattern,
      ),
  })
  .refine((data) => data.due_date >= data.issue_date, {
    message: INVOICE_VALIDATION_MESSAGES.dueDateBeforeIssue,
    path: ["due_date"],
  });

export const invoiceUpdateSchema = invoiceBaseSchema
  .partial()
  .refine(
    (data) =>
      !data.invoice_number ||
      /^INV-\d{4}-\d{4}$/.test(data.invoice_number.trim().toUpperCase()),
    {
      message: INVOICE_VALIDATION_MESSAGES.invoiceNumberPattern,
      path: ["invoice_number"],
    },
  )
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
  sent_at: z.string().nullable().optional(),
  created_at: z.string(),
});

export const invoiceSendRequestSchema = z.object({
  to_email: z
    .string()
    .trim()
    .email(INVOICE_VALIDATION_MESSAGES.clientEmailInvalid)
    .max(
      NumberValues.twoFiftyFive,
      INVOICE_VALIDATION_MESSAGES.clientEmailMaxLength,
    ),
  message: z
    .string()
    .trim()
    .max(
      NumberValues.oneThousand,
      INVOICE_VALIDATION_MESSAGES.descriptionMaxLength,
    )
    .optional(),
});

export const invoiceSendResponseSchema = z.object({
  message: z.string().min(NumberValues.one),
  invoice: invoiceReadSchema,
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
export type InvoiceSendRequest = z.infer<typeof invoiceSendRequestSchema>;
export type InvoiceSendResponse = z.infer<typeof invoiceSendResponseSchema>;
