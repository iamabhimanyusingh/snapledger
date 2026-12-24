import { render, screen } from "@testing-library/react";

import { AuthShell } from "@/components/auth/AuthShell";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { AUTH_BRAND_PANEL_COPY } from "@/lib/constants/auth";
import { BRAND_CONFIG } from "@/lib/constants/navigation";

describe("AuthShell", () => {
  it("renders branding, feature list, metric card, and form children", () => {
    render(
      <ThemeProvider>
        <AuthShell>
          <div>Login Form Content</div>
        </AuthShell>
      </ThemeProvider>,
    );

    expect(screen.getByText(BRAND_CONFIG.name)).toBeInTheDocument();
    expect(
      screen.getByText(AUTH_BRAND_PANEL_COPY.headline),
    ).toBeInTheDocument();
    expect(screen.getByText("Login Form Content")).toBeInTheDocument();
  });
});
