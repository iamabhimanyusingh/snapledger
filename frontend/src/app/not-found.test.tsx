import { render, screen } from "@testing-library/react";

import NotFound from "@/app/not-found";
import { NOT_FOUND_COPY } from "@/lib/constants/not-found";

describe("NotFound page", () => {
  it("renders 404 copy and navigation links", () => {
    render(<NotFound />);
    expect(screen.getByRole("status")).toHaveTextContent(NOT_FOUND_COPY.badge);
    expect(
      screen.getByRole("heading", { name: NOT_FOUND_COPY.title }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: NOT_FOUND_COPY.primaryActionLabel }),
    ).toHaveAttribute("href", "/");
    expect(
      screen.getByRole("link", { name: NOT_FOUND_COPY.secondaryActionLabel }),
    ).toHaveAttribute("href", "/transactions");
    expect(
      screen.getByRole("link", { name: NOT_FOUND_COPY.footerLinkLabel }),
    ).toHaveAttribute("href", "/smart-parse");
  });
});
