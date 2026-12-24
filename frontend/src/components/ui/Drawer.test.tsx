import { fireEvent, render, screen } from "@testing-library/react";

import { Drawer } from "@/components/ui/Drawer";

describe("Drawer", () => {
  it("renders nothing when closed", () => {
    const { container } = render(
      <Drawer
        open={false}
        title="Add"
        closeAriaLabel="Close drawer"
        onClose={jest.fn()}
      >
        <p>Body</p>
      </Drawer>,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it("locks body scroll, renders content & footer, and closes on Escape or button click", () => {
    const onClose = jest.fn();
    const { unmount } = render(
      <Drawer
        open
        title="Edit Item"
        subtitle="Update details"
        closeAriaLabel="Close drawer"
        onClose={onClose}
        footer={<button type="button">Save</button>}
      >
        <p>Drawer content</p>
      </Drawer>,
    );

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText("Update details")).toBeInTheDocument();
    expect(screen.getByText("Drawer content")).toBeInTheDocument();
    expect(document.body.style.overflow).toBe("hidden");

    fireEvent.click(screen.getByRole("button", { name: "Close drawer" }));
    expect(onClose).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(window, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(2);

    unmount();
    expect(document.body.style.overflow).toBe("");
  });
});
