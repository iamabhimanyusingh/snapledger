import { fireEvent, render, screen, waitFor } from "@testing-library/react";

import { useAuth } from "@/components/auth/AuthProvider";
import { AppShell } from "@/components/layout/AppShell";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { AUTH_ACTIONS } from "@/lib/constants/auth";
import { listTransactions } from "@/lib/services/transactions";

jest.mock("@/components/auth/AuthProvider", () => ({
  useAuth: jest.fn(),
}));

jest.mock("@/lib/services/transactions", () => ({
  listTransactions: jest.fn(),
}));

const mockedUseAuth = useAuth as jest.MockedFunction<typeof useAuth>;
const mockedListTransactions = listTransactions as jest.MockedFunction<
  typeof listTransactions
>;

describe("AppShell", () => {
  it("renders sidebar nav, user profile, pending review badge, and sign out", async () => {
    const logout = jest.fn();
    mockedUseAuth.mockReturnValue({
      user: {
        id: "11111111-1111-4111-8111-111111111111",
        name: "John Doe",
        email: "john@example.com",
        avatar_url: null,
        created_at: "2026-12-01T00:00:00Z",
      },
      token: "tok",
      loading: false,
      login: jest.fn(),
      register: jest.fn(),
      logout,
      updateUser: jest.fn(),
    });
    mockedListTransactions.mockResolvedValueOnce({
      items: [
        {
          id: "22222222-2222-4222-8222-222222222222",
          user_id: "11111111-1111-4111-8111-111111111111",
          type: "expense",
          amount: 200,
          currency: "INR",
          merchant: "Swiggy",
          category: "Food & Dining",
          transaction_date: "2026-12-20",
          source: "sms_ai",
          is_verified: false,
          created_at: "2026-12-20T00:00:00Z",
        },
      ],
      total: 1,
    });

    render(
      <ThemeProvider>
        <AppShell>
          <div>Workspace Content</div>
        </AppShell>
      </ThemeProvider>,
    );

    expect(screen.getByText("Workspace Content")).toBeInTheDocument();
    expect(screen.getByText("John Doe")).toBeInTheDocument();
    expect(screen.getByText("JD")).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText("1")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: AUTH_ACTIONS.signOut }));
    expect(logout).toHaveBeenCalledTimes(1);
  });

  it("renders guest sign-in prompt when unauthenticated", () => {
    mockedUseAuth.mockReturnValue({
      user: null,
      token: null,
      loading: false,
      login: jest.fn(),
      register: jest.fn(),
      logout: jest.fn(),
      updateUser: jest.fn(),
    });

    render(
      <ThemeProvider>
        <AppShell>
          <div>Guest View</div>
        </AppShell>
      </ThemeProvider>,
    );

    expect(screen.getByText("Not signed in")).toBeInTheDocument();
  });
});
