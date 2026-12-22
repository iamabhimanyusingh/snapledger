import { apiFetch } from "@/lib/api";
import { API_ENDPOINTS, API_ERRORS } from "@/lib/constants/api";
import {
  smartParseDraftSchema,
  type SmartParseDraft,
} from "@/lib/schemas/smart-parse";

export async function parseSmartText(
  rawText: string,
): Promise<SmartParseDraft> {
  const data = await apiFetch<unknown>(API_ENDPOINTS.smartParseText, {
    method: "POST",
    body: { raw_text: rawText },
  });

  const parsed = smartParseDraftSchema.safeParse(data);
  if (!parsed.success) {
    throw new Error(API_ERRORS.invalidResponse);
  }
  return parsed.data;
}

export async function parseSmartReceipt(file: File): Promise<SmartParseDraft> {
  const formData = new FormData();
  formData.append("file", file);

  const data = await apiFetch<unknown>(API_ENDPOINTS.smartParseReceipt, {
    method: "POST",
    body: formData,
  });

  const parsed = smartParseDraftSchema.safeParse(data);
  if (!parsed.success) {
    throw new Error(API_ERRORS.invalidResponse);
  }
  return parsed.data;
}
