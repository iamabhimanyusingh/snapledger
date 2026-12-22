import { apiFetch } from "@/lib/api";
import { API_ENDPOINTS, API_ERRORS } from "@/lib/constants/api";
import {
  categoryListResponseSchema,
  categoryReadSchema,
  settingsReadSchema,
  type CategoryCreate,
  type CategoryListResponse,
  type CategoryRead,
  type CategoryUpdate,
  type SettingsRead,
  type SettingsUpdate,
} from "@/lib/schemas/settings";

export async function listCategories(): Promise<CategoryListResponse> {
  const data = await apiFetch<unknown>(API_ENDPOINTS.categories, {
    method: "GET",
  });
  const parsed = categoryListResponseSchema.safeParse(data);
  if (!parsed.success) {
    throw new Error(API_ERRORS.invalidResponse);
  }
  return parsed.data;
}

export async function createCategory(
  payload: CategoryCreate,
): Promise<CategoryRead> {
  const data = await apiFetch<unknown>(API_ENDPOINTS.categories, {
    method: "POST",
    body: payload,
  });
  const parsed = categoryReadSchema.safeParse(data);
  if (!parsed.success) {
    throw new Error(API_ERRORS.invalidResponse);
  }
  return parsed.data;
}

export async function updateCategory(
  id: string,
  payload: CategoryUpdate,
): Promise<CategoryRead> {
  const data = await apiFetch<unknown>(API_ENDPOINTS.categoryById(id), {
    method: "PATCH",
    body: payload,
  });
  const parsed = categoryReadSchema.safeParse(data);
  if (!parsed.success) {
    throw new Error(API_ERRORS.invalidResponse);
  }
  return parsed.data;
}

export async function deleteCategory(id: string): Promise<void> {
  await apiFetch<void>(API_ENDPOINTS.categoryById(id), {
    method: "DELETE",
  });
}

export async function getSettings(): Promise<SettingsRead> {
  const data = await apiFetch<unknown>(API_ENDPOINTS.settings, {
    method: "GET",
  });
  const parsed = settingsReadSchema.safeParse(data);
  if (!parsed.success) {
    throw new Error(API_ERRORS.invalidResponse);
  }
  return parsed.data;
}

export async function updateSettings(
  payload: SettingsUpdate,
): Promise<SettingsRead> {
  const data = await apiFetch<unknown>(API_ENDPOINTS.settings, {
    method: "PATCH",
    body: payload,
  });
  const parsed = settingsReadSchema.safeParse(data);
  if (!parsed.success) {
    throw new Error(API_ERRORS.invalidResponse);
  }
  return parsed.data;
}

export async function uploadAvatar(file: File): Promise<SettingsRead> {
  const formData = new FormData();
  formData.append("file", file);
  const data = await apiFetch<unknown>(API_ENDPOINTS.settingsAvatar, {
    method: "POST",
    body: formData,
  });
  const parsed = settingsReadSchema.safeParse(data);
  if (!parsed.success) {
    throw new Error(API_ERRORS.invalidResponse);
  }
  return parsed.data;
}

export async function removeAvatar(): Promise<SettingsRead> {
  const data = await apiFetch<unknown>(API_ENDPOINTS.settingsAvatar, {
    method: "DELETE",
  });
  const parsed = settingsReadSchema.safeParse(data);
  if (!parsed.success) {
    throw new Error(API_ERRORS.invalidResponse);
  }
  return parsed.data;
}
