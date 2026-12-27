import { apiFetch } from "@/lib/api";
import { API_ENDPOINTS, API_ERRORS } from "@/lib/constants/api";
import {
  messageResponseSchema,
  registerResponseSchema,
  tokenResponseSchema,
  userReadSchema,
  type LoginInput,
  type MessageResponse,
  type RegisterResponse,
  type TokenResponse,
  type UserRead,
  type VerifyOtpInput,
} from "@/lib/schemas/auth";

export async function loginUser(
  payload: LoginInput,
): Promise<RegisterResponse> {
  const data = await apiFetch<unknown>(API_ENDPOINTS.authLogin, {
    method: "POST",
    body: payload,
    skipAuthRedirect: true,
  });

  const parsed = registerResponseSchema.safeParse(data);
  if (!parsed.success) {
    throw new Error(API_ERRORS.invalidResponse);
  }
  return parsed.data;
}

export async function registerUser(payload: {
  name: string;
  email: string;
  password: string;
}): Promise<RegisterResponse> {
  const data = await apiFetch<unknown>(API_ENDPOINTS.authRegister, {
    method: "POST",
    body: payload,
    skipAuthRedirect: true,
  });

  const parsed = registerResponseSchema.safeParse(data);
  if (!parsed.success) {
    throw new Error(API_ERRORS.invalidResponse);
  }
  return parsed.data;
}

export async function verifyOtpCode(
  payload: VerifyOtpInput,
): Promise<TokenResponse> {
  const data = await apiFetch<unknown>(API_ENDPOINTS.authVerifyOtp, {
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

export async function resendOtpCode(email: string): Promise<MessageResponse> {
  const data = await apiFetch<unknown>(API_ENDPOINTS.authResendOtp, {
    method: "POST",
    body: { email },
    skipAuthRedirect: true,
  });

  const parsed = messageResponseSchema.safeParse(data);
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
