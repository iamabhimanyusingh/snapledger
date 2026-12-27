import {
  loginSchema,
  registerResponseSchema,
  registerSchema,
  resendOtpSchema,
  tokenResponseSchema,
  userReadSchema,
  verifyOtpSchema,
} from "@/lib/schemas/auth";

const validUuid = "11111111-1111-4111-8111-111111111111";

describe("auth schemas", () => {
  it("validates login credentials and trims email", () => {
    const result = loginSchema.safeParse({
      email: "  user@example.com ",
      password: "secret",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.email).toBe("user@example.com");
    }
  });

  it("rejects invalid email or empty password on login", () => {
    expect(
      loginSchema.safeParse({ email: "invalid", password: "secret" }).success,
    ).toBe(false);
    expect(
      loginSchema.safeParse({ email: "a@b.com", password: "" }).success,
    ).toBe(false);
  });

  it("validates registration and enforces matching passwords + min length", () => {
    expect(
      registerSchema.safeParse({
        name: "John Doe",
        email: "john@example.com",
        password: "password123",
        confirmPassword: "password123",
      }).success,
    ).toBe(true);

    expect(
      registerSchema.safeParse({
        name: "John Doe",
        email: "john@example.com",
        password: "short",
        confirmPassword: "short",
      }).success,
    ).toBe(false);

    const mismatch = registerSchema.safeParse({
      name: "John Doe",
      email: "john@example.com",
      password: "password123",
      confirmPassword: "password456",
    });
    expect(mismatch.success).toBe(false);
  });

  it("validates userReadSchema and tokenResponseSchema with optional avatar_url", () => {
    const user = {
      id: validUuid,
      name: "John Doe",
      email: "john@example.com",
      avatar_url: null,
      created_at: "2026-12-01T00:00:00Z",
    };
    expect(userReadSchema.safeParse(user).success).toBe(true);
    expect(
      tokenResponseSchema.safeParse({
        access_token: "abc.def.ghi",
        token_type: "bearer",
        user,
      }).success,
    ).toBe(true);
  });

  it("validates OTP verification and register response schemas", () => {
    expect(
      verifyOtpSchema.safeParse({ email: "john@example.com", code: "123456" })
        .success,
    ).toBe(true);
    expect(
      verifyOtpSchema.safeParse({ email: "john@example.com", code: "12ab56" })
        .success,
    ).toBe(false);
    expect(
      verifyOtpSchema.safeParse({ email: "john@example.com", code: "123" })
        .success,
    ).toBe(false);
    expect(
      resendOtpSchema.safeParse({ email: "john@example.com" }).success,
    ).toBe(true);
    expect(
      registerResponseSchema.safeParse({
        message: "Code sent",
        email: "john@example.com",
        requires_verification: true,
      }).success,
    ).toBe(true);
  });
});
