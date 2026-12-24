import { fireEvent, render, screen } from "@testing-library/react";

import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { THEME_CONFIG, THEME_LABELS } from "@/lib/constants/theme";

describe("ThemeProvider & ThemeToggle", () => {
  beforeEach(() => {
    document.documentElement.classList.remove("dark");
    window.localStorage.clear();
  });

  it("toggles between light and dark mode and persists to localStorage", () => {
    render(
      <ThemeProvider>
        <ThemeToggle />
      </ThemeProvider>,
    );

    const toggle = screen.getByRole("button", {
      name: THEME_LABELS.switchToDark,
    });
    fireEvent.click(toggle);

    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(window.localStorage.getItem(THEME_CONFIG.storageKey)).toBe("dark");
    expect(
      screen.getByRole("button", { name: THEME_LABELS.switchToLight }),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: THEME_LABELS.switchToLight }),
    );
    expect(document.documentElement.classList.contains("dark")).toBe(false);
    expect(window.localStorage.getItem(THEME_CONFIG.storageKey)).toBe("light");
  });

  it("supports compact toggle mode", () => {
    render(
      <ThemeProvider>
        <ThemeToggle compact />
      </ThemeProvider>,
    );
    expect(
      screen.getByRole("button", { name: THEME_LABELS.switchToDark }),
    ).toBeInTheDocument();
  });
});
