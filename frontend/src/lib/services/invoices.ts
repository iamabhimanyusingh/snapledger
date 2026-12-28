import { apiFetch } from "@/lib/api";
import { API_CONFIG, API_ENDPOINTS, API_ERRORS } from "@/lib/constants/api";
import {
  invoiceListResponseSchema,
  invoiceReadSchema,
  invoiceSendResponseSchema,
  type InvoiceCreate,
  type InvoiceListResponse,
  type InvoiceRead,
  type InvoiceSendRequest,
  type InvoiceSendResponse,
  type InvoiceStatus,
  type InvoiceUpdate,
} from "@/lib/schemas/invoice";
import { NumberValues } from "@/lib/constants/numbers";

export interface ListInvoicesParams {
  user_id?: string;
  status?: InvoiceStatus;
  search?: string;
  limit?: number;
  offset?: number;
}

export async function listInvoices(
  params: ListInvoicesParams = {},
): Promise<InvoiceListResponse> {
  const data = await apiFetch<unknown>(API_ENDPOINTS.invoices, {
    method: "GET",
    params: {
      user_id: params.user_id,
      status: params.status,
      search: params.search,
      limit: params.limit ?? API_CONFIG.invoicesPageSize,
      offset: params.offset ?? NumberValues.zero,
    },
  });

  const parsed = invoiceListResponseSchema.safeParse(data);
  if (!parsed.success) {
    throw new Error(API_ERRORS.invalidResponse);
  }
  return parsed.data;
}

export async function createInvoice(
  payload: InvoiceCreate,
): Promise<InvoiceRead> {
  const data = await apiFetch<unknown>(API_ENDPOINTS.invoices, {
    method: "POST",
    body: payload,
  });

  const parsed = invoiceReadSchema.safeParse(data);
  if (!parsed.success) {
    throw new Error(API_ERRORS.invalidResponse);
  }
  return parsed.data;
}

export async function updateInvoice(
  id: string,
  payload: InvoiceUpdate,
): Promise<InvoiceRead> {
  const data = await apiFetch<unknown>(API_ENDPOINTS.invoiceById(id), {
    method: "PATCH",
    body: payload,
  });

  const parsed = invoiceReadSchema.safeParse(data);
  if (!parsed.success) {
    throw new Error(API_ERRORS.invalidResponse);
  }
  return parsed.data;
}

export async function markInvoicePaid(id: string): Promise<InvoiceRead> {
  return updateInvoice(id, { status: "paid" });
}

export async function deleteInvoice(id: string): Promise<void> {
  await apiFetch<void>(API_ENDPOINTS.invoiceById(id), {
    method: "DELETE",
  });
}

export async function sendInvoiceEmail(
  id: string,
  payload: InvoiceSendRequest,
): Promise<InvoiceSendResponse> {
  const data = await apiFetch<unknown>(API_ENDPOINTS.invoiceSendById(id), {
    method: "POST",
    body: {
      to_email: payload.to_email,
      message: payload.message?.trim() ? payload.message.trim() : undefined,
    },
  });

  const parsed = invoiceSendResponseSchema.safeParse(data);
  if (!parsed.success) {
    throw new Error(API_ERRORS.invalidResponse);
  }
  return parsed.data;
}
