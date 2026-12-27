import { fireEvent, render, screen, waitFor } from "@testing-library/react";

import VerifyEmailPage from "@/app/verify-email/page";
import { useAuth } from "@/components/auth/AuthProvider";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import {
  AUTH_VALIDATION_MESSAGES,
  VERIFY_EMAIL_COPY,
} from "@/lib/constants/auth";
import { resendOtpCode } from "@/lib/services/auth";

let mockSearchParams = new URLSearchParams();

jest.mock("next/navigation", () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    refresh: jest.fn(),
    back: jest.fn(),
    prefetch: jest.fn(),
  }),
  usePathname: () => "/verify-email",
  useSearchParams: () => mockSearchParams,
}));

jest.mock("@/components/auth/AuthProvider", () => ({
  useAuth: jest.fn(),
}));

jest.mock("@/lib/services/auth", () => ({
  resendOtpCode: jest.fn(),
}));

const mockedUseAuth = useAuth as jest.MockedFunction<typeof useAuth>;
const mockedResendOtpCode = resendOtpCode as jest.MockedFunction<
  typeof resendOtpCode
>;

describe("VerifyEmailPage", () => {
  const verifyOtp = jest.fn();

  beforeEach(() => {
    mockSearchParams = new URLSearchParams("email=john%40example.com");
    verifyOtp.mockReset();
    mockedUseAuth.mockReturnValue({
      user: null,
      token: null,
      loading: false,
      login: jest.fn(),
      register: jest.fn(),
      verifyOtp,
      logout: jest.fn(),
      updateUser: jest.fn(),
    });
  });

  it("shows validation error for short or invalid OTP code", async () => {
    render(
      <ThemeProvider>
        <VerifyEmailPage />
      </ThemeProvider>,
    );

    fireEvent.change(screen.getByLabelText(VERIFY_EMAIL_COPY.codeLabel), {
      target: { value: "123" },
    });
    fireEvent.click(
      screen.getByRole("button", { name: VERIFY_EMAIL_COPY.verifyButton }),
    );

    expect(
      await screen.findByText(AUTH_VALIDATION_MESSAGES.otpCodeInvalid),
    ).toBeInTheDocument();
    expect(verifyOtp).not.toHaveBeenCalled();
  });

  it("submits valid 6-digit OTP and displays resend cooldown disabled state", async () => {
    verifyOtp.mockResolvedValueOnce(undefined);

    render(
      <ThemeProvider>
        <VerifyEmailPage />
      </ThemeProvider>,
    );

    expect(
      screen.getByRole("button", { name: /Resend code in 60s/i }),
    ).toBeDisabled();

    fireEvent.change(screen.getByLabelText(VERIFY_EMAIL_COPY.codeLabel), {
      target: { value: "123456" },
    });
    fireEvent.click(
      screen.getByRole("button", { name: VERIFY_EMAIL_COPY.verifyButton }),
    );

    await waitFor(() => {
      expect(verifyOtp).toHaveBeenCalledWith({
        email: "john@example.com",
        code: "123456",
      });
    });
  });

  it("displays API error when verifyOtp rejects", async () => {
    verifyOtp.mockRejectedValueOnce(new Error("Invalid verification code."));

    render(
      <ThemeProvider>
        <VerifyEmailPage />
      </ThemeProvider>,
    );

    fireEvent.change(screen.getByLabelText(VERIFY_EMAIL_COPY.codeLabel), {
      target: { value: "654321" },
    });
    fireEvent.click(
      screen.getByRole("button", { name: VERIFY_EMAIL_COPY.verifyButton }),
    );

    expect(
      await screen.findByText("Invalid verification code."),
    ).toBeInTheDocument();
  });

  it("allows resending when no initial cooldown is active", async () => {
    mockSearchParams = new URLSearchParams();
    mockedResendOtpCode.mockResolvedValueOnce({
      message: "A new verification code has been sent to your email.",
    });

    render(
      <ThemeProvider>
        <VerifyEmailPage />
      </ThemeProvider>,
    );

    fireEvent.change(screen.getByLabelText(VERIFY_EMAIL_COPY.emailLabel), {
      target: { value: "john@example.com" },
    });
    fireEvent.click(
      screen.getByRole("button", { name: VERIFY_EMAIL_COPY.resendButton }),
    );

    await waitFor(() => {
      expect(mockedResendOtpCode).toHaveBeenCalledWith("john@example.com");
    });
    expect(
      await screen.findByText(
        "A new verification code has been sent to your email.",
      ),
    ).toBeInTheDocument();
  });
});
