from decimal import Decimal

from fpdf import FPDF

from app.models.invoice import Invoice


def _safe_latin1(text: str) -> str:
    return text.encode("latin-1", "replace").decode("latin-1")


def _format_pdf_amount(amount: Decimal | float, currency: str) -> str:
    code = currency.upper()
    return f"{code} {amount:,.2f}"


def generate_invoice_pdf(
    invoice: Invoice,
    *,
    sender_name: str,
    sender_email: str,
) -> bytes:
    """Generate a clean, printable invoice PDF using pure-Python fpdf2."""
    pdf = FPDF()
    pdf.set_auto_page_break(auto=True, margin=15)
    pdf.add_page()

    # Brand Header
    pdf.set_font("Helvetica", "B", 20)
    pdf.set_text_color(79, 70, 229)  # Indigo #4F46E5
    pdf.cell(100, 10, "SnapLedger")

    pdf.set_font("Helvetica", "B", 14)
    pdf.set_text_color(15, 23, 42)
    pdf.cell(0, 10, _safe_latin1(invoice.invoice_number), align="R", new_x="LMARGIN", new_y="NEXT")

    pdf.set_font("Helvetica", "", 10)
    pdf.set_text_color(100, 116, 139)
    pdf.cell(100, 6, _safe_latin1(f"From: {sender_name} ({sender_email})"))
    pdf.cell(
        0,
        6,
        _safe_latin1(f"Status: {invoice.status.value.upper()}"),
        align="R",
        new_x="LMARGIN",
        new_y="NEXT",
    )
    pdf.ln(8)

    # Meta row: Billed To + Dates
    y_start = pdf.get_y()
    pdf.set_font("Helvetica", "B", 9)
    pdf.set_text_color(100, 116, 139)
    pdf.cell(110, 5, "BILLED TO")
    pdf.cell(0, 5, "DATES", new_x="LMARGIN", new_y="NEXT")

    pdf.set_font("Helvetica", "B", 12)
    pdf.set_text_color(15, 23, 42)
    pdf.cell(110, 7, _safe_latin1(invoice.client_name))
    pdf.set_font("Helvetica", "", 10)
    pdf.cell(
        0,
        7,
        _safe_latin1(f"Issue Date: {invoice.issue_date.isoformat()}"),
        new_x="LMARGIN",
        new_y="NEXT",
    )

    if invoice.client_email:
        pdf.cell(110, 6, _safe_latin1(invoice.client_email))
    else:
        pdf.cell(110, 6, "")
    pdf.cell(
        0,
        6,
        _safe_latin1(f"Due Date: {invoice.due_date.isoformat()}"),
        new_x="LMARGIN",
        new_y="NEXT",
    )

    if invoice.client_address:
        pdf.set_text_color(71, 85, 105)
        pdf.cell(110, 6, _safe_latin1(invoice.client_address), new_x="LMARGIN", new_y="NEXT")
    if invoice.client_gstin:
        pdf.set_text_color(71, 85, 105)
        pdf.cell(
            110,
            6,
            _safe_latin1(f"GSTIN: {invoice.client_gstin}"),
            new_x="LMARGIN",
            new_y="NEXT",
        )

    pdf.set_y(max(pdf.get_y(), y_start + 24) + 6)

    # Line items table
    pdf.set_fill_color(248, 250, 252)
    pdf.set_draw_color(226, 232, 240)
    pdf.set_font("Helvetica", "B", 10)
    pdf.set_text_color(71, 85, 105)
    pdf.cell(105, 9, "Description", border="B", fill=True)
    pdf.cell(20, 9, "Qty", border="B", fill=True, align="R")
    pdf.cell(32, 9, "Rate", border="B", fill=True, align="R")
    pdf.cell(33, 9, "Line Total", border="B", fill=True, align="R", new_x="LMARGIN", new_y="NEXT")

    tax_rate = float(invoice.tax_rate or Decimal("0"))
    raw_items = invoice.line_items or []
    if not raw_items:
        tax_multiplier = 1.0 + (tax_rate / 100.0)
        subtotal_val = float(invoice.amount) / tax_multiplier if tax_multiplier > 0 else 0.0
        raw_items = [
            {
                "description": invoice.description or "Professional services",
                "qty": 1,
                "rate": round(subtotal_val, 2),
            }
        ]

    pdf.set_font("Helvetica", "", 10)
    pdf.set_text_color(15, 23, 42)
    subtotal = 0.0
    for item in raw_items:
        desc = _safe_latin1(str(item.get("description", "Item")))
        qty = float(item.get("qty", 1))
        rate = float(item.get("rate", 0))
        line_total = qty * rate
        subtotal += line_total
        pdf.cell(105, 8, desc[:60], border="B")
        pdf.cell(20, 8, f"{qty:g}", border="B", align="R")
        pdf.cell(32, 8, _format_pdf_amount(rate, invoice.currency), border="B", align="R")
        pdf.cell(
            33,
            8,
            _format_pdf_amount(line_total, invoice.currency),
            border="B",
            align="R",
            new_x="LMARGIN",
            new_y="NEXT",
        )

    tax_amount = subtotal * (tax_rate / 100.0)
    grand_total = subtotal + tax_amount

    pdf.ln(6)
    pdf.set_font("Helvetica", "", 10)
    pdf.set_text_color(71, 85, 105)
    pdf.cell(140, 7, "Subtotal", align="R")
    pdf.set_text_color(15, 23, 42)
    pdf.cell(
        50,
        7,
        _format_pdf_amount(subtotal, invoice.currency),
        align="R",
        new_x="LMARGIN",
        new_y="NEXT",
    )

    pdf.set_text_color(71, 85, 105)
    pdf.cell(140, 7, f"GST / Tax ({tax_rate:g}%)", align="R")
    pdf.set_text_color(15, 23, 42)
    pdf.cell(
        50,
        7,
        _format_pdf_amount(tax_amount, invoice.currency),
        align="R",
        new_x="LMARGIN",
        new_y="NEXT",
    )

    pdf.set_font("Helvetica", "B", 12)
    pdf.cell(140, 10, "Grand Total", border="T", align="R")
    pdf.cell(
        50,
        10,
        _format_pdf_amount(grand_total, invoice.currency),
        border="T",
        align="R",
        new_x="LMARGIN",
        new_y="NEXT",
    )

    if invoice.description:
        pdf.ln(8)
        pdf.set_font("Helvetica", "B", 9)
        pdf.set_text_color(100, 116, 139)
        pdf.cell(0, 5, "NOTES", new_x="LMARGIN", new_y="NEXT")
        pdf.set_font("Helvetica", "", 10)
        pdf.set_text_color(51, 65, 85)
        pdf.multi_cell(0, 6, _safe_latin1(invoice.description))

    return bytes(pdf.output())
