import { fireEvent, render, screen } from "@testing-library/react";
import { Inbox } from "lucide-react";

import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorAlert } from "@/components/ui/ErrorAlert";
import { Input } from "@/components/ui/Input";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { Select } from "@/components/ui/Select";

describe("UI primitives", () => {
  it("renders Badge with text and custom className", () => {
    render(
      <Badge tone="success" className="custom">
        Paid
      </Badge>,
    );
    const badge = screen.getByText("Paid");
    expect(badge).toBeInTheDocument();
    expect(badge).toHaveClass("custom");
  });

  it("handles Button click and disabled state", () => {
    const onClick = jest.fn();
    const { rerender } = render(<Button onClick={onClick}>Save</Button>);
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(onClick).toHaveBeenCalledTimes(1);

    rerender(
      <Button disabled onClick={onClick}>
        Save
      </Button>,
    );
    expect(screen.getByRole("button", { name: "Save" })).toBeDisabled();
  });

  it("renders EmptyState with icon, copy, and optional action", () => {
    render(
      <EmptyState
        icon={<Inbox aria-hidden="true" />}
        title="Nothing here"
        description="Add your first item"
        action={<Button>Add</Button>}
      />,
    );
    expect(screen.getByText("Nothing here")).toBeInTheDocument();
    expect(screen.getByText("Add your first item")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Add" })).toBeInTheDocument();
  });

  it("renders ErrorAlert and triggers dismiss callback", () => {
    const onDismiss = jest.fn();
    render(
      <ErrorAlert
        message="Something failed"
        onDismiss={onDismiss}
        dismissLabel="Close error"
      />,
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Something failed");
    fireEvent.click(screen.getByRole("button", { name: "Close error" }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it("renders Input and Select with accessible labels and error messages", () => {
    render(
      <div>
        <Input id="vendor" label="Vendor" error="Required" />
        <Select
          id="cat"
          label="Category"
          defaultValue="travel"
          options={[
            { value: "travel", label: "Travel" },
            { value: "bills", label: "Bills" },
          ]}
        />
      </div>,
    );
    expect(screen.getByLabelText("Vendor")).toBeInTheDocument();
    expect(screen.getByText("Required")).toBeInTheDocument();
    expect(screen.getByLabelText("Category")).toHaveValue("travel");
  });

  it("updates SegmentedControl pressed state and calls onChange", () => {
    const onChange = jest.fn();
    render(
      <SegmentedControl
        ariaLabel="Filter type"
        value="all"
        onChange={onChange}
        fullWidth
        options={[
          { value: "all", label: "All" },
          { value: "expense", label: "Expense" },
        ]}
      />,
    );
    const allBtn = screen.getByRole("button", { name: "All" });
    const expenseBtn = screen.getByRole("button", { name: "Expense" });
    expect(allBtn).toHaveAttribute("aria-pressed", "true");
    expect(expenseBtn).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(expenseBtn);
    expect(onChange).toHaveBeenCalledWith("expense");
  });
});
