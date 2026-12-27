import { fireEvent, render, screen, waitFor } from "@testing-library/react";

import { AuthProvider, useAuth } from "@/components/auth/AuthProvider";
import { AUTH_CONFIG } from "@/lib/constants/auth";
import {
  getCurrentUser,
  loginUser,
  registerUser,
  verifyOtpCode,
} from "@/lib/services/auth";

jest.mock("@/lib/services/auth", () => ({
  getCurrentUser: jest.fn(),
  loginUser: jest.fn(),
  registerUser: jest.fn(),
  verifyOtpCode: jest.fn(),
}));

const mockedGetCurrentUser = getCurrentUser as jest.MockedFunction<
  typeof getCurrentUser
>;
const mockedLoginUser = loginUser as jest.MockedFunction<typeof loginUser>;
const mockedRegisterUser = registerUser as jest.MockedFunction<
  typeof registerUser
>;
const mockedVerifyOtpCode = verifyOtpCode as jest.MockedFunction<
  typeof verifyOtpCode
>;

const mockUser = {
  id: "11111111-1111-4111-8111-111111111111",
  name: "John Doe",
  email: "john@example.com",
  avatar_url: null,
  is_verified: true,
  created_at: "2026-12-01T00:00:00Z",
};

function Consumer() {
  const { user, loading, login, register, logout, updateUser } = useAuth();
  if (loading) {
    return <p>loading</p>;
  }
  return (
    <div>
      <p data-testid="user-name">{user?.name ?? "guest"}</p>
      <p data-testid="user-avatar">{user?.avatar_url ?? "none"}</p>
      <button
        type="button"
        onClick={() => login({ email: "john@example.com", password: "secret" })}
      >
        Login
      </button>
      <button
        type="button"
        onClick={() =>
          register({
            name: "John Doe",
            email: "john@example.com",
            password: "password123",
          })
        }
      >
        Register
      </button>
      <button
        type="button"
        onClick={() => updateUser({ avatar_url: "data:image/png;base64,abc" })}
      >
        SetAvatar
      </button>
      <button type="button" onClick={logout}>
        Logout
      </button>
    </div>
  );
}

describe("AuthProvider", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("hydrates existing user from stored token and supports updateUser + logout", async () => {
    window.localStorage.setItem(AUTH_CONFIG.tokenStorageKey, "tok-123");
    mockedGetCurrentUser.mockResolvedValueOnce(mockUser);

    render(
      <AuthProvider>
        <Consumer />
      </AuthProvider>,
    );

    await waitFor(() => {
      expect(screen.getByTestId("user-name")).toHaveTextContent("John Doe");
    });

    fireEvent.click(screen.getByRole("button", { name: "SetAvatar" }));
    expect(screen.getByTestId("user-avatar")).toHaveTextContent(
      "data:image/png;base64,abc",
    );

    fireEvent.click(screen.getByRole("button", { name: "Logout" }));
    expect(screen.getByTestId("user-name")).toHaveTextContent("guest");
    expect(window.localStorage.getItem(AUTH_CONFIG.tokenStorageKey)).toBeNull();
  });

  it("supports login and register OTP initiation without storing token yet", async () => {
    const otpInitiation = {
      message: "Verification code sent.",
      email: "john@example.com",
      requires_verification: true,
    };
    mockedLoginUser.mockResolvedValueOnce(otpInitiation);
    mockedRegisterUser.mockResolvedValueOnce(otpInitiation);
    mockedVerifyOtpCode.mockResolvedValueOnce({
      access_token: "otp-tok",
      token_type: "bearer",
      user: { ...mockUser, name: "Jane Doe" },
    });

    render(
      <AuthProvider>
        <Consumer />
      </AuthProvider>,
    );

    await waitFor(() => {
      expect(screen.getByTestId("user-name")).toHaveTextContent("guest");
    });

    fireEvent.click(screen.getByRole("button", { name: "Login" }));
    await waitFor(() => {
      expect(mockedLoginUser).toHaveBeenCalledTimes(1);
    });
    expect(window.localStorage.getItem(AUTH_CONFIG.tokenStorageKey)).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Register" }));
    await waitFor(() => {
      expect(mockedRegisterUser).toHaveBeenCalledTimes(1);
    });
  });

  it("clears invalid token when hydration fails", async () => {
    window.localStorage.setItem(AUTH_CONFIG.tokenStorageKey, "bad-tok");
    mockedGetCurrentUser.mockRejectedValueOnce(new Error("401"));

    render(
      <AuthProvider>
        <Consumer />
      </AuthProvider>,
    );

    await waitFor(() => {
      expect(screen.getByTestId("user-name")).toHaveTextContent("guest");
    });
    expect(window.localStorage.getItem(AUTH_CONFIG.tokenStorageKey)).toBeNull();
  });
});
