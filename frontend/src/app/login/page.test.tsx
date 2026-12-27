import { fireEvent, render, screen, waitFor } from "@testing-library/react";

import LoginPage from "@/app/login/page";
import { useAuth } from "@/components/auth/AuthProvider";
import { ThemeProvider } from "@/components/theme/ThemeProvider";

jest.mock("@/components/auth/AuthProvider", () => ({
  useAuth: jest.fn(),
}));

const mockedUseAuth = useAuth as jest.MockedFunction<typeof useAuth>;

describe("LoginPage", () => {
  it("validates credentials and calls login on valid submit", async () => {
    const login = jest.fn().mockResolvedValue({
      message: "Verification code sent.",
      email: "john@example.com",
      requires_verification: true,
    });
    mockedUseAuth.mockReturnValue({
      user: null,
      token: null,
      loading: false,
      login,
      register: jest.fn(),
      verifyOtp: jest.fn(),
      logout: jest.fn(),
      updateUser: jest.fn(),
    });

    render(
      <ThemeProvider>
        <LoginPage />
      </ThemeProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: /Sign In/i }));
    await waitFor(() => {
      expect(screen.getAllByRole("alert").length).toBeGreaterThanOrEqual(1);
    });
    expect(login).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText(/Email/i), {
      target: { value: "john@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/^Password$/i), {
      target: { value: "password123" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Sign In/i }));

    await waitFor(() => {
      expect(login).toHaveBeenCalledWith({
        email: "john@example.com",
        password: "password123",
      });
    });
  });
});
