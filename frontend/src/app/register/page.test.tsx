import { fireEvent, render, screen, waitFor } from "@testing-library/react";

import RegisterPage from "@/app/register/page";
import { useAuth } from "@/components/auth/AuthProvider";
import { ThemeProvider } from "@/components/theme/ThemeProvider";

jest.mock("@/components/auth/AuthProvider", () => ({
  useAuth: jest.fn(),
}));

const mockedUseAuth = useAuth as jest.MockedFunction<typeof useAuth>;

describe("RegisterPage", () => {
  it("validates inputs and calls register on matching passwords", async () => {
    const register = jest.fn().mockResolvedValue({
      message: "Verification code sent.",
      email: "john@example.com",
      requires_verification: true,
    });
    mockedUseAuth.mockReturnValue({
      user: null,
      token: null,
      loading: false,
      login: jest.fn(),
      register,
      verifyOtp: jest.fn(),
      logout: jest.fn(),
      updateUser: jest.fn(),
    });

    render(
      <ThemeProvider>
        <RegisterPage />
      </ThemeProvider>,
    );

    fireEvent.change(screen.getByLabelText(/Full Name/i), {
      target: { value: "John Doe" },
    });
    fireEvent.change(screen.getByLabelText(/Email/i), {
      target: { value: "john@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/^Password$/i), {
      target: { value: "Password123!" },
    });
    fireEvent.change(screen.getByLabelText(/Confirm Password/i), {
      target: { value: "Password123!" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Create Account/i }));

    await waitFor(() => {
      expect(register).toHaveBeenCalledWith({
        name: "John Doe",
        email: "john@example.com",
        password: "Password123!",
      });
    });
  });
});
