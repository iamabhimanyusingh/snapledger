import { fireEvent, render, screen, waitFor } from "@testing-library/react";

import { SendInvoiceDialog } from "@/components/invoices/SendInvoiceDialog";
import { INVOICE_VALIDATION_MESSAGES } from "@/lib/constants/invoices";
import type { InvoiceRead } from "@/lib/schemas/invoice";

const sampleInvoice: InvoiceRead = {
  id: "11111111-1111-4111-8111-111111111111",
  user_id: "22222222-2222-4222-8222-222222222222",
  invoice_number: "INV-2026-042",
  client_name: "FinStack Technologies",
  client_email: "billing@finstack.example",
  amount: 25000,
  tax_rate: 18,
  currency: "INR",
  status: "draft",
  issue_date: "2026-12-01",
  due_date: "2026-12-20",
  sent_at: null,
  created_at: "2026-12-01T00:00:00Z",
};

describe("SendInvoiceDialog", () => {
  it("pre-fills recipient email and displays invoice summary", () => {
    render(
      <SendInvoiceDialog
        open
        invoice={sampleInvoice}
        onClose={jest.fn()}
        onSend={jest.fn()}
      />,
    );

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByLabelText(/Recipient Email/i)).toHaveValue(
      "billing@finstack.example",
    );
    expect(screen.getByText("INV-2026-042")).toBeInTheDocument();
    expect(screen.getByText("₹25,000")).toBeInTheDocument();
  });

  it("shows Zod validation error on invalid email and clears on edit", async () => {
    const onSend = jest.fn();
    render(
      <SendInvoiceDialog
        open
        invoice={sampleInvoice}
        onClose={jest.fn()}
        onSend={onSend}
      />,
    );

    const emailInput = screen.getByLabelText(/Recipient Email/i);
    fireEvent.change(emailInput, { target: { value: "not-an-email" } });
    fireEvent.click(screen.getByRole("button", { name: /Send Email/i }));

    expect(
      await screen.findByText(INVOICE_VALIDATION_MESSAGES.clientEmailInvalid),
    ).toBeInTheDocument();
    expect(onSend).not.toHaveBeenCalled();

    fireEvent.change(emailInput, { target: { value: "valid@example.com" } });
    expect(
      screen.queryByText(INVOICE_VALIDATION_MESSAGES.clientEmailInvalid),
    ).not.toBeInTheDocument();
  });

  it("calls onSend and closes dialog on success", async () => {
    const onSend = jest.fn().mockResolvedValue(undefined);
    const onClose = jest.fn();

    render(
      <SendInvoiceDialog
        open
        invoice={sampleInvoice}
        onClose={onClose}
        onSend={onSend}
      />,
    );

    fireEvent.change(screen.getByLabelText(/Custom Note/i), {
      target: { value: "Please pay via NEFT." },
    });
    fireEvent.click(screen.getByRole("button", { name: /Send Email/i }));

    await waitFor(() => {
      expect(onSend).toHaveBeenCalledWith(sampleInvoice.id, {
        to_email: "billing@finstack.example",
        message: "Please pay via NEFT.",
      });
    });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("displays API error message and keeps dialog open on failure", async () => {
    const onSend = jest.fn().mockRejectedValueOnce(new Error("Brevo error"));
    const onClose = jest.fn();

    render(
      <SendInvoiceDialog
        open
        invoice={sampleInvoice}
        onClose={onClose}
        onSend={onSend}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /Send Email/i }));

    expect(await screen.findByText("Brevo error")).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });
});
