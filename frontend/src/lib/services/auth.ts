import { apiFetch } from "@/lib/api";
import { API_ENDPOINTS, API_ERRORS } from "@/lib/constants/api";
import {
  tokenResponseSchema,
  userReadSchema,
  type LoginInput,
  type TokenResponse,
  type UserRead,
} from "@/lib/schemas/auth";

export async function loginUser(payload: LoginInput): Promise<TokenResponse> {
  const data = await apiFetch<unknown>(API_ENDPOINTS.authLogin, {
    method: "POST",
    body: payload,
    skipAuthRedirect: true,
  });

  const parsed = tokenResponseSchema.safeParse(data);
  if (!parsed.success) {
    throw new Error(API_ERRORS.invalidResponse);
  }
  return parsed.data;
}

export async function registerUser(payload: {
  name: string;
  email: string;
  password: string;
}): Promise<TokenResponse> {
  const data = await apiFetch<unknown>(API_ENDPOINTS.authRegister, {
    method: "POST",
    body: payload,
    skipAuthRedirect: true,
  });

  const parsed = tokenResponseSchema.safeParse(data);
  if (!parsed.success) {
    throw new Error(API_ERRORS.invalidResponse);
  }
  return parsed.data;
}

export async function getCurrentUser(): Promise<UserRead> {
  const data = await apiFetch<unknown>(API_ENDPOINTS.authMe, {
    method: "GET",
    skipAuthRedirect: true,
  });

  const parsed = userReadSchema.safeParse(data);
  if (!parsed.success) {
    throw new Error(API_ERRORS.invalidResponse);
  }
  return parsed.data;
}
