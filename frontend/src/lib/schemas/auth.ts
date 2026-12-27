import { z } from "zod";

import { AUTH_VALIDATION_MESSAGES } from "@/lib/constants/auth";
import { NumberValues } from "@/lib/constants/numbers";

export const loginSchema = z.object({
  email: z.string().trim().email(AUTH_VALIDATION_MESSAGES.emailInvalid),
  password: z
    .string()
    .min(NumberValues.one, AUTH_VALIDATION_MESSAGES.passwordRequired),
});

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(NumberValues.one, AUTH_VALIDATION_MESSAGES.nameRequired)
      .max(NumberValues.oneTwenty, AUTH_VALIDATION_MESSAGES.nameMaxLength),
    email: z.string().trim().email(AUTH_VALIDATION_MESSAGES.emailInvalid),
    password: z
      .string()
      .min(NumberValues.eight, AUTH_VALIDATION_MESSAGES.passwordMinLength)
      .max(NumberValues.oneTwentyEight)
      .regex(/[A-Z]/, AUTH_VALIDATION_MESSAGES.passwordStrength)
      .regex(/[a-z]/, AUTH_VALIDATION_MESSAGES.passwordStrength)
      .regex(/\d/, AUTH_VALIDATION_MESSAGES.passwordStrength)
      .regex(/[^A-Za-z0-9]/, AUTH_VALIDATION_MESSAGES.passwordStrength),
    confirmPassword: z
      .string()
      .min(NumberValues.one, AUTH_VALIDATION_MESSAGES.passwordRequired),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: AUTH_VALIDATION_MESSAGES.passwordsMismatch,
    path: ["confirmPassword"],
  });

export const userReadSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(NumberValues.one),
  email: z.string().email(),
  avatar_url: z.string().nullable().optional(),
  is_verified: z.boolean().default(true),
  created_at: z.string(),
});

export const registerResponseSchema = z.object({
  message: z.string().min(NumberValues.one),
  email: z.string().email(),
  requires_verification: z.boolean().default(true),
});

export const verifyOtpSchema = z.object({
  email: z.string().trim().email(AUTH_VALIDATION_MESSAGES.emailInvalid),
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, AUTH_VALIDATION_MESSAGES.otpCodeInvalid),
});

export const resendOtpSchema = z.object({
  email: z.string().trim().email(AUTH_VALIDATION_MESSAGES.emailInvalid),
});

export const messageResponseSchema = z.object({
  message: z.string().min(NumberValues.one),
});

export const tokenResponseSchema = z.object({
  access_token: z.string().min(NumberValues.one),
  token_type: z.literal("bearer"),
  user: userReadSchema,
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type VerifyOtpInput = z.infer<typeof verifyOtpSchema>;
export type ResendOtpInput = z.infer<typeof resendOtpSchema>;
export type UserRead = z.infer<typeof userReadSchema>;
export type RegisterResponse = z.infer<typeof registerResponseSchema>;
export type MessageResponse = z.infer<typeof messageResponseSchema>;
export type TokenResponse = z.infer<typeof tokenResponseSchema>;
