import { INVOICE_CSV_CONFIG } from "@/lib/constants/settings";
import { CSV_CONFIG, SOURCE_DISPLAY } from "@/lib/constants/transactions";
import type { InvoiceRead } from "@/lib/schemas/invoice";
import type { TransactionRead } from "@/lib/schemas/transaction";
import { NumberValues } from "@/lib/constants/numbers";

function escapeCsvCell(value: string | number | null | undefined): string {
  const stringValue =
    value === null || value === undefined ? "" : String(value);
  if (/[",\n\r]/.test(stringValue)) {
    return `"${stringValue.replace(/"/g, '""')}"`;
  }
  return stringValue;
}

function triggerCsvDownload(filename: string, lines: string[]): void {
  const blob = new Blob([lines.join("\n")], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportTransactionsToCsv(rows: TransactionRead[]): void {
  const lines = [
    CSV_CONFIG.headers.map(escapeCsvCell).join(","),
    ...rows.map((row) =>
      [
        row.transaction_date,
        row.merchant,
        row.type,
        row.category,
        SOURCE_DISPLAY[row.source].label,
        row.currency,
        row.amount.toFixed(NumberValues.two),
        row.notes ?? "",
      ]
        .map(escapeCsvCell)
        .join(","),
    ),
  ];

  triggerCsvDownload(CSV_CONFIG.filename, lines);
}

export function exportInvoicesToCsv(rows: InvoiceRead[]): void {
  const lines = [
    INVOICE_CSV_CONFIG.headers.map(escapeCsvCell).join(","),
    ...rows.map((row) =>
      [
        row.invoice_number,
        row.client_name,
        row.client_email ?? "",
        row.issue_date,
        row.due_date,
        row.status,
        row.currency,
        row.amount.toFixed(NumberValues.two),
        row.description ?? "",
      ]
        .map(escapeCsvCell)
        .join(","),
    ),
  ];

  triggerCsvDownload(INVOICE_CSV_CONFIG.filename, lines);
}
