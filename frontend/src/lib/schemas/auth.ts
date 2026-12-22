import { z } from "zod";

import { AUTH_VALIDATION_MESSAGES } from "@/lib/constants/auth";

export const loginSchema = z.object({
  email: z.string().trim().email(AUTH_VALIDATION_MESSAGES.emailInvalid),
  password: z.string().min(1, AUTH_VALIDATION_MESSAGES.passwordRequired),
});

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, AUTH_VALIDATION_MESSAGES.nameRequired)
      .max(120, AUTH_VALIDATION_MESSAGES.nameMaxLength),
    email: z.string().trim().email(AUTH_VALIDATION_MESSAGES.emailInvalid),
    password: z
      .string()
      .min(8, AUTH_VALIDATION_MESSAGES.passwordMinLength)
      .max(128),
    confirmPassword: z
      .string()
      .min(1, AUTH_VALIDATION_MESSAGES.passwordRequired),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: AUTH_VALIDATION_MESSAGES.passwordsMismatch,
    path: ["confirmPassword"],
  });

export const userReadSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1),
  email: z.string().email(),
  created_at: z.string(),
});

export const tokenResponseSchema = z.object({
  access_token: z.string().min(1),
  token_type: z.literal("bearer"),
  user: userReadSchema,
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type UserRead = z.infer<typeof userReadSchema>;
export type TokenResponse = z.infer<typeof tokenResponseSchema>;
