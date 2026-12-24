import { exportInvoicesToCsv, exportTransactionsToCsv } from "@/lib/utils/csv";
import type { InvoiceRead } from "@/lib/schemas/invoice";
import type { TransactionRead } from "@/lib/schemas/transaction";

const sampleTransaction: TransactionRead = {
  id: "11111111-1111-4111-8111-111111111111",
  user_id: "22222222-2222-4222-8222-222222222222",
  type: "expense",
  amount: 450.5,
  currency: "INR",
  merchant: 'Swiggy, "Express"',
  category: "Food & Dining",
  transaction_date: "2026-12-20",
  notes: "Line 1\nLine 2",
  source: "sms_ai",
  is_verified: true,
  ai_confidence: 0.92,
  receipt_url: null,
  created_at: "2026-12-20T10:00:00Z",
};

const sampleInvoice: InvoiceRead = {
  id: "33333333-3333-4333-8333-333333333333",
  user_id: "22222222-2222-4222-8222-222222222222",
  invoice_number: "INV-2026-001",
  client_name: "Acme Corp, Inc.",
  client_email: null,
  client_address: null,
  client_gstin: null,
  amount: 50000,
  tax_rate: 18,
  currency: "INR",
  status: "sent",
  issue_date: "2026-12-01",
  due_date: "2026-12-15",
  description: null,
  line_items: null,
  created_at: "2026-12-01T10:00:00Z",
};

describe("CSV export utilities", () => {
  let clickSpy: jest.SpyInstance;
  let capturedContents: string[];
  const originalBlob = global.Blob;

  beforeEach(() => {
    capturedContents = [];
    global.Blob = class MockBlob extends originalBlob {
      constructor(parts?: BlobPart[], options?: BlobPropertyBag) {
        super(parts, options);
        capturedContents.push((parts ?? []).map(String).join(""));
      }
    };
    clickSpy = jest
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(() => {});
  });

  afterEach(() => {
    global.Blob = originalBlob;
    clickSpy.mockRestore();
  });

  it("escapes commas, quotes, and newlines when exporting transactions", () => {
    exportTransactionsToCsv([sampleTransaction]);

    expect(clickSpy).toHaveBeenCalledTimes(1);
    expect(URL.createObjectURL).toHaveBeenCalledTimes(1);
    expect(URL.revokeObjectURL).toHaveBeenCalledTimes(1);

    const text = capturedContents[0];
    expect(text).toContain("Date,Title / Vendor,Type,Category,Source");
    expect(text).toContain('"Swiggy, ""Express"""');
    expect(text).toContain("AI SMS");
    expect(text).toContain("450.50");
    expect(text).toContain('"Line 1\nLine 2"');
  });

  it("handles null optional fields when exporting invoices", () => {
    exportInvoicesToCsv([sampleInvoice]);

    expect(clickSpy).toHaveBeenCalledTimes(1);
    const text = capturedContents[0];
    expect(text).toContain("Invoice #,Client Name,Client Email");
    expect(text).toContain('"Acme Corp, Inc."');
    expect(text).toContain("50000.00");
  });
});
