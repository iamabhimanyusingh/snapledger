import { render, screen, waitFor } from "@testing-library/react";

import InvoicesPage from "@/app/invoices/page";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { listInvoices } from "@/lib/services/invoices";

jest.mock("@/lib/services/invoices", () => ({
  listInvoices: jest.fn(),
  createInvoice: jest.fn(),
  updateInvoice: jest.fn(),
  deleteInvoice: jest.fn(),
}));

const mockedListInvoices = listInvoices as jest.MockedFunction<
  typeof listInvoices
>;

describe("InvoicesPage", () => {
  it("loads and renders invoices and detail preview", async () => {
    mockedListInvoices.mockResolvedValueOnce({
      items: [
        {
          id: "11111111-1111-4111-8111-111111111111",
          user_id: "22222222-2222-4222-8222-222222222222",
          invoice_number: "INV-2026-099",
          client_name: "Kora Labs",
          amount: 18000,
          tax_rate: 0,
          currency: "INR",
          status: "sent",
          issue_date: "2026-12-01",
          due_date: "2026-12-20",
          created_at: "2026-12-01T00:00:00Z",
        },
      ],
      total: 1,
    });

    render(
      <ThemeProvider>
        <InvoicesPage />
      </ThemeProvider>,
    );

    await waitFor(() => {
      expect(screen.getAllByText("INV-2026-099").length).toBeGreaterThanOrEqual(
        1,
      );
    });
    expect(screen.getByText("Invoice Detail Preview")).toBeInTheDocument();
  });
});
