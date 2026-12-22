import { apiFetch } from "@/lib/api";
import { API_CONFIG, API_ENDPOINTS, API_ERRORS } from "@/lib/constants/api";
import {
  transactionListResponseSchema,
  transactionReadSchema,
  type TransactionCreate,
  type TransactionListResponse,
  type TransactionRead,
  type TransactionSource,
  type TransactionType,
  type TransactionUpdate,
} from "@/lib/schemas/transaction";
import { NumberValues } from "@/lib/constants/numbers";

export interface ListTransactionsParams {
  user_id?: string;
  search?: string;
  category?: string;
  type?: TransactionType;
  source?: TransactionSource;
  date_from?: string;
  date_to?: string;
  limit?: number;
  offset?: number;
}

export async function listTransactions(
  params: ListTransactionsParams = {},
): Promise<TransactionListResponse> {
  const data = await apiFetch<unknown>(API_ENDPOINTS.transactions, {
    method: "GET",
    params: {
      user_id: params.user_id,
      search: params.search,
      category: params.category,
      type: params.type,
      source: params.source,
      date_from: params.date_from,
      date_to: params.date_to,
      limit: params.limit ?? API_CONFIG.defaultPageSize,
      offset: params.offset ?? NumberValues.zero,
    },
  });

  const parsed = transactionListResponseSchema.safeParse(data);
  if (!parsed.success) {
    throw new Error(API_ERRORS.invalidResponse);
  }
  return parsed.data;
}

export async function createTransaction(
  payload: TransactionCreate,
): Promise<TransactionRead> {
  const data = await apiFetch<unknown>(API_ENDPOINTS.transactions, {
    method: "POST",
    body: payload,
  });

  const parsed = transactionReadSchema.safeParse(data);
  if (!parsed.success) {
    throw new Error(API_ERRORS.invalidResponse);
  }
  return parsed.data;
}

export async function updateTransaction(
  id: string,
  payload: TransactionUpdate,
): Promise<TransactionRead> {
  const data = await apiFetch<unknown>(API_ENDPOINTS.transactionById(id), {
    method: "PATCH",
    body: payload,
  });

  const parsed = transactionReadSchema.safeParse(data);
  if (!parsed.success) {
    throw new Error(API_ERRORS.invalidResponse);
  }
  return parsed.data;
}

export async function deleteTransaction(id: string): Promise<void> {
  await apiFetch<void>(API_ENDPOINTS.transactionById(id), {
    method: "DELETE",
  });
}
