import { fireEvent, render, screen, waitFor } from "@testing-library/react";

import SettingsPage from "@/app/settings/page";
import { useAuth } from "@/components/auth/AuthProvider";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { getSettings, listCategories } from "@/lib/services/settings";

jest.mock("@/components/auth/AuthProvider", () => ({
  useAuth: jest.fn(),
}));
jest.mock("@/lib/services/settings", () => ({
  getSettings: jest.fn(),
  updateSettings: jest.fn(),
  listCategories: jest.fn(),
  createCategory: jest.fn(),
  updateCategory: jest.fn(),
  deleteCategory: jest.fn(),
  uploadAvatar: jest.fn(),
  removeAvatar: jest.fn(),
}));

const mockedUseAuth = useAuth as jest.MockedFunction<typeof useAuth>;
const mockedGetSettings = getSettings as jest.MockedFunction<
  typeof getSettings
>;
const mockedListCategories = listCategories as jest.MockedFunction<
  typeof listCategories
>;

const uuid = "11111111-1111-4111-8111-111111111111";

describe("SettingsPage", () => {
  it("loads settings/categories and switches between tabs", async () => {
    mockedUseAuth.mockReturnValue({
      user: {
        id: uuid,
        name: "John Doe",
        email: "john@example.com",
        avatar_url: null,
        is_verified: true,
        created_at: "2026-12-01T00:00:00Z",
      },
      token: "tok",
      loading: false,
      login: jest.fn(),
      register: jest.fn(),
      verifyOtp: jest.fn(),
      logout: jest.fn(),
      updateUser: jest.fn(),
    });
    mockedGetSettings.mockResolvedValueOnce({
      id: uuid,
      name: "John Doe",
      email: "john@example.com",
      avatar_url: null,
      default_currency: "INR",
      monthly_budget: 80000,
      current_month_spend: 10000,
    });
    mockedListCategories.mockResolvedValueOnce({
      items: [
        {
          id: uuid,
          user_id: uuid,
          name: "Food & Dining",
          type: "expense",
          color: "#4F46E5",
          created_at: "2026-12-01T00:00:00Z",
        },
      ],
      total: 1,
    });

    render(
      <ThemeProvider>
        <SettingsPage />
      </ThemeProvider>,
    );

    await waitFor(() => {
      expect(screen.getByText("Food & Dining")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: "Profile" }));
    expect(screen.getByText("John Doe")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Monthly Budget" }));
    expect(screen.getByText("Monthly Budget & Currency")).toBeInTheDocument();
  });
});
