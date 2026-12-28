import { fireEvent, render, screen } from "@testing-library/react";

import {
  computeInvoiceTotals,
  getInvoiceLineItems,
  InvoiceDetailPreview,
} from "@/components/invoices/InvoiceDetailPreview";
import { InvoiceHeader } from "@/components/invoices/InvoiceHeader";
import { InvoiceSummaryStrip } from "@/components/invoices/InvoiceSummaryStrip";
import { InvoiceTable } from "@/components/invoices/InvoiceTable";
import { InvoiceTabs } from "@/components/invoices/InvoiceTabs";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import type { InvoiceRead } from "@/lib/schemas/invoice";

const sampleInvoice: InvoiceRead = {
  id: "11111111-1111-4111-8111-111111111111",
  user_id: "22222222-2222-4222-8222-222222222222",
  invoice_number: "INV-2026-001",
  client_name: "FinStack Technologies",
  client_email: "billing@finstack.example",
  client_address: "Bengaluru",
  client_gstin: "29AABCF1234D1Z5",
  amount: 11800,
  tax_rate: 18,
  currency: "INR",
  status: "draft",
  issue_date: "2026-12-01",
  due_date: "2026-12-15",
  description: "Design retainer",
  line_items: null,
  created_at: "2026-12-01T10:00:00Z",
};

describe("InvoiceDetailPreview calculations", () => {
  it("derives subtotal & tax when no line_items are stored", () => {
    const items = getInvoiceLineItems(sampleInvoice);
    expect(items).toHaveLength(1);
    expect(items[0].rate).toBe(10000);

    const totals = computeInvoiceTotals(sampleInvoice);
    expect(totals.subtotal).toBeCloseTo(10000);
    expect(totals.taxAmount).toBeCloseTo(1800);
    expect(totals.grandTotal).toBe(11800);
  });

  it("computes totals from explicit line_items", () => {
    const withItems: InvoiceRead = {
      ...sampleInvoice,
      line_items: [
        { description: "UI Design", qty: 2, rate: 5000 },
        { description: "QA", qty: 1, rate: 2000 },
      ],
    };
    const totals = computeInvoiceTotals(withItems);
    expect(totals.subtotal).toBe(12000);
    expect(totals.taxAmount).toBeCloseTo(2160);
    expect(totals.grandTotal).toBeCloseTo(14160);
  });
});

describe("Invoice components", () => {
  it("renders InvoiceHeader and triggers create callback", () => {
    const onCreate = jest.fn();
    render(
      <ThemeProvider>
        <InvoiceHeader onCreateClick={onCreate} />
      </ThemeProvider>,
    );
    expect(screen.getByText("Invoices")).toBeInTheDocument();
    fireEvent.click(
      screen.getAllByRole("button", { name: /New Invoice|New/i })[0],
    );
    expect(onCreate).toHaveBeenCalledTimes(1);
  });

  it("renders InvoiceSummaryStrip totals", () => {
    render(
      <InvoiceSummaryStrip
        items={[
          sampleInvoice,
          {
            ...sampleInvoice,
            id: "33333333-3333-4333-8333-333333333333",
            status: "paid",
            amount: 5000,
          },
        ]}
      />,
    );
    expect(screen.getByText("₹11,800")).toBeInTheDocument();
    expect(screen.getByText("₹5,000")).toBeInTheDocument();
    expect(screen.getAllByText("1 invoice")).toHaveLength(2);
  });

  it("handles InvoiceTabs search and tab switching", () => {
    const onSearch = jest.fn();
    const onStatus = jest.fn();
    render(
      <InvoiceTabs
        search=""
        onSearchChange={onSearch}
        statusFilter="all"
        onStatusFilterChange={onStatus}
      />,
    );
    fireEvent.change(
      screen.getByPlaceholderText("Search client or invoice #..."),
      { target: { value: "FinStack" } },
    );
    expect(onSearch).toHaveBeenCalledWith("FinStack");

    fireEvent.click(screen.getByRole("tab", { name: /Paid/i }));
    expect(onStatus).toHaveBeenCalledWith("paid");
  });

  it("renders InvoiceTable empty state and populated actions", () => {
    const onCreate = jest.fn();
    const onSelect = jest.fn();
    const onEdit = jest.fn();
    const onDelete = jest.fn();
    const onDownload = jest.fn();

    const { rerender } = render(
      <InvoiceTable
        items={[]}
        selectedId={null}
        loading={false}
        busyId={null}
        onSelect={onSelect}
        onSend={jest.fn()}
        onDownloadPdf={onDownload}
        onEdit={onEdit}
        onDelete={onDelete}
        onCreateClick={onCreate}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: /New Invoice/i }));
    expect(onCreate).toHaveBeenCalledTimes(1);

    rerender(
      <InvoiceTable
        items={[sampleInvoice]}
        selectedId={sampleInvoice.id}
        loading={false}
        busyId={null}
        onSelect={onSelect}
        onSend={jest.fn()}
        onDownloadPdf={onDownload}
        onEdit={onEdit}
        onDelete={onDelete}
        onCreateClick={onCreate}
      />,
    );
    expect(screen.getAllByText("INV-2026-001").length).toBeGreaterThanOrEqual(
      1,
    );
    fireEvent.click(
      screen.getAllByRole("button", { name: /Edit invoice INV-2026-001/i })[0],
    );
    expect(onEdit).toHaveBeenCalledWith(sampleInvoice);
    fireEvent.click(
      screen.getAllByRole("button", {
        name: /Delete invoice INV-2026-001/i,
      })[0],
    );
    expect(onDelete).toHaveBeenCalledWith(sampleInvoice);
  });

  it("renders InvoiceDetailPreview and triggers action buttons", () => {
    const onMarkSent = jest.fn();
    const onMarkPaid = jest.fn();
    const onSend = jest.fn();
    const onDownload = jest.fn();

    render(
      <InvoiceDetailPreview
        invoice={sampleInvoice}
        busy={false}
        onMarkSent={onMarkSent}
        onMarkPaid={onMarkPaid}
        onSend={onSend}
        onDownloadPdf={onDownload}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: /Send to Client/i }));
    expect(onSend).toHaveBeenCalledWith(sampleInvoice);
    fireEvent.click(screen.getByRole("button", { name: /Mark as Sent/i }));
    expect(onMarkSent).toHaveBeenCalledWith(sampleInvoice);
    fireEvent.click(screen.getByRole("button", { name: /Mark as Paid/i }));
    expect(onMarkPaid).toHaveBeenCalledWith(sampleInvoice);
    fireEvent.click(screen.getByRole("button", { name: /Download PDF/i }));
    expect(onDownload).toHaveBeenCalledWith(sampleInvoice);
  });
});
