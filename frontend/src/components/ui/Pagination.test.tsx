import { fireEvent, render, screen } from "@testing-library/react";

import { Pagination } from "@/components/ui/Pagination";

describe("Pagination", () => {
  it("renders zero range and disables navigation when total is 0", () => {
    render(
      <Pagination total={0} limit={10} offset={0} onPageChange={jest.fn()} />,
    );
    expect(screen.getAllByText("0", { selector: "span" })).toHaveLength(2);
    expect(screen.getByRole("button", { name: /Previous/i })).toBeDisabled();
    expect(screen.getByRole("button", { name: /Next/i })).toBeDisabled();
  });

  it("navigates between pages with exact offsets", () => {
    const onPageChange = jest.fn();
    render(
      <Pagination
        total={100}
        limit={10}
        offset={40}
        onPageChange={onPageChange}
      />,
    );

    expect(screen.getByText("41–50")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "5" })).toHaveAttribute(
      "aria-current",
      "page",
    );

    fireEvent.click(screen.getByRole("button", { name: /Previous/i }));
    expect(onPageChange).toHaveBeenCalledWith(30);

    fireEvent.click(screen.getByRole("button", { name: /Next/i }));
    expect(onPageChange).toHaveBeenCalledWith(50);

    fireEvent.click(screen.getByRole("button", { name: "1" }));
    expect(onPageChange).toHaveBeenCalledWith(0);
  });

  it("renders ellipsis when there are many pages", () => {
    render(
      <Pagination
        total={100}
        limit={10}
        offset={40}
        onPageChange={jest.fn()}
      />,
    );
    expect(screen.getAllByText("…").length).toBeGreaterThanOrEqual(2);
  });
});
