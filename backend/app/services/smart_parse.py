import re
from datetime import date, datetime
from decimal import Decimal, InvalidOperation
from pathlib import Path

from app.core.config import settings
from app.models.transaction import TransactionSource, TransactionType
from app.schemas.smart_parse import SmartParseDraft

MERCHANT_RULES: list[tuple[str, str, str, TransactionType | None]] = [
    # Food & Dining
    (r"\bswiggy\b", "Swiggy", "Food & Dining", TransactionType.EXPENSE),
    (r"\bzomato\b", "Zomato", "Food & Dining", TransactionType.EXPENSE),
    (r"\bzepto\b", "Zepto", "Food & Dining", TransactionType.EXPENSE),
    (r"\bblinkit\b", "Blinkit", "Food & Dining", TransactionType.EXPENSE),
    (r"\bthird\s+wave\b", "Third Wave Coffee", "Food & Dining", TransactionType.EXPENSE),
    (r"\bstarbucks\b", "Starbucks", "Food & Dining", TransactionType.EXPENSE),
    # Travel
    (r"\bindigo\b", "IndiGo Airlines", "Travel", TransactionType.EXPENSE),
    (r"\bair\s+india\b", "Air India", "Travel", TransactionType.EXPENSE),
    (r"\buber\b", "Uber", "Travel", TransactionType.EXPENSE),
    (r"\bola\b", "Ola", "Travel", TransactionType.EXPENSE),
    (r"\birctc\b", "IRCTC", "Travel", TransactionType.EXPENSE),
    # Bills
    (r"\bbescom\b", "BESCOM Electricity Bill", "Bills", TransactionType.EXPENSE),
    (r"\bjio\b", "Jio Telecom", "Bills", TransactionType.EXPENSE),
    (r"\bairtel\b", "Airtel", "Bills", TransactionType.EXPENSE),
    (r"\bact\s+fibernet\b", "ACT Fibernet", "Bills", TransactionType.EXPENSE),
    (r"\belectricity\b|\bpower\s+bill\b", "Electricity Bill", "Bills", TransactionType.EXPENSE),
    # Software
    (r"\baws\b|amazon\s+web\s+services", "AWS Cloud Services", "Software", TransactionType.EXPENSE),
    (r"\bfigma\b", "Figma", "Software", TransactionType.EXPENSE),
    (r"\badobe\b", "Adobe Creative Cloud", "Software", TransactionType.EXPENSE),
    (r"\bvercel\b", "Vercel", "Software", TransactionType.EXPENSE),
    (r"\bgithub\b", "GitHub", "Software", TransactionType.EXPENSE),
    # Income / Payment Gateways
    (r"\brazorpay\b", "Razorpay Payout", "Income", TransactionType.INCOME),
    (r"\bfinstack\b", "FinStack Technologies", "Income", TransactionType.INCOME),
    (r"\bstripe\b", "Stripe Payout", "Income", TransactionType.INCOME),
    (r"\bkora\s+labs\b", "Kora Labs", "Income", TransactionType.INCOME),
]

INCOME_KEYWORDS = re.compile(
    r"\b(credited|received|deposited|payout|refund|salary|neft\s+cr|imps\s+cr)\b",
    re.IGNORECASE,
)
EXPENSE_KEYWORDS = re.compile(
    r"\b(debited|spent|paid|purchase|charged|withdrawn|sent|autopay|bill)\b",
    re.IGNORECASE,
)

AMOUNT_PATTERN = re.compile(
    r"(?:₹|rs\.?|inr)\s*([0-9][0-9,]*(?:\.[0-9]{1,2})?)",
    re.IGNORECASE,
)
FALLBACK_AMOUNT_PATTERN = re.compile(r"\b([0-9]{1,3}(?:,[0-9]{2,3})+(?:\.[0-9]{1,2})?)\b")

DATE_PATTERNS: list[tuple[re.Pattern[str], list[str]]] = [
    (re.compile(r"\b(\d{4}-\d{2}-\d{2})\b"), ["%Y-%m-%d"]),
    (
        re.compile(
            r"\b(\d{1,2}[-/](?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[-/]\d{2,4})\b",
            re.IGNORECASE,
        ),
        ["%d-%b-%y", "%d-%b-%Y", "%d/%b/%y", "%d/%b/%Y"],
    ),
    (
        re.compile(r"\b(\d{1,2}[-/]\d{1,2}[-/]\d{2,4})\b"),
        ["%d-%m-%Y", "%d/%m/%Y", "%d-%m-%y", "%d/%m/%y"],
    ),
]

ACCOUNT_PATTERN = re.compile(r"(a/c\s*(?:no\.?\s*)?[x*]*\d{3,6})", re.IGNORECASE)
REF_PATTERN = re.compile(
    r"((?:upi\s+)?ref(?:erence)?(?:\s+no\.?)?[:\s-]*[a-z0-9]{6,20})", re.IGNORECASE
)
AT_MERCHANT_PATTERN = re.compile(
    r"\b(?:at|to|from)\s+([A-Za-z0-9][A-Za-z0-9&.\- ]{1,40}?)(?:\s+on\b|\s+via\b|\s+ref\b|[.,;]|$)",
    re.IGNORECASE,
)


def _extract_amount(text: str) -> tuple[Decimal, bool]:
    match = AMOUNT_PATTERN.search(text) or FALLBACK_AMOUNT_PATTERN.search(text)
    if not match:
        return Decimal("0.00"), False

    raw_number = match.group(1).replace(",", "")
    try:
        value = Decimal(raw_number).quantize(Decimal("0.01"))
    except InvalidOperation:
        return Decimal("0.00"), False
    return value, value > 0


def _extract_date(text: str) -> tuple[date, bool]:
    for pattern, formats in DATE_PATTERNS:
        match = pattern.search(text)
        if not match:
            continue
        candidate = match.group(1)
        for fmt in formats:
            try:
                return datetime.strptime(candidate, fmt).date(), True
            except ValueError:
                continue
    return date.today(), False


def _extract_type(text: str) -> tuple[TransactionType, bool]:
    has_income = bool(INCOME_KEYWORDS.search(text))
    has_expense = bool(EXPENSE_KEYWORDS.search(text))

    if has_income and not has_expense:
        return TransactionType.INCOME, True
    if has_expense and not has_income:
        return TransactionType.EXPENSE, True
    if has_income and has_expense:
        income_pos = INCOME_KEYWORDS.search(text)
        expense_pos = EXPENSE_KEYWORDS.search(text)
        if income_pos and expense_pos and income_pos.start() < expense_pos.start():
            return TransactionType.INCOME, True
        return TransactionType.EXPENSE, True
    return TransactionType.EXPENSE, False


def _extract_merchant_and_category(
    text: str,
    detected_type: TransactionType,
) -> tuple[str, str, TransactionType | None, bool]:
    for pattern, merchant, category, implied_type in MERCHANT_RULES:
        if re.search(pattern, text, re.IGNORECASE):
            resolved_category = "Income" if detected_type == TransactionType.INCOME else category
            return merchant, resolved_category, implied_type, True

    fallback_match = AT_MERCHANT_PATTERN.search(text)
    if fallback_match:
        cleaned = re.sub(r"\s+", " ", fallback_match.group(1)).strip(" -.")
        if cleaned and not cleaned.lower().startswith("a/c"):
            category = "Income" if detected_type == TransactionType.INCOME else "Other"
            return cleaned[:150], category, None, False

    category = "Income" if detected_type == TransactionType.INCOME else "Other"
    return "Unrecognized Merchant", category, None, False


def _extract_notes(text: str) -> str | None:
    parts: list[str] = []
    account_match = ACCOUNT_PATTERN.search(text)
    if account_match:
        parts.append(account_match.group(1).strip())
    ref_match = REF_PATTERN.search(text)
    if ref_match:
        parts.append(ref_match.group(1).strip())
    if not parts:
        snippet = re.sub(r"\s+", " ", text).strip()
        return snippet[:200] if snippet else None
    return " · ".join(parts)[:500]


def _parse_with_heuristics(raw_text: str, source: TransactionSource) -> SmartParseDraft:
    amount, found_amount = _extract_amount(raw_text)
    tx_type, found_type = _extract_type(raw_text)
    merchant, category, implied_type, known_merchant = _extract_merchant_and_category(
        raw_text, tx_type
    )
    if not found_type and implied_type is not None:
        tx_type = implied_type
        found_type = True
    if tx_type == TransactionType.INCOME:
        category = "Income"

    tx_date, found_date = _extract_date(raw_text)
    notes = _extract_notes(raw_text)

    confidence = 0.35
    if found_amount:
        confidence += 0.25
    if found_type:
        confidence += 0.14
    if known_merchant:
        confidence += 0.15
    if found_date:
        confidence += 0.07
    confidence = round(min(confidence, 0.96), 2)

    return SmartParseDraft(
        title=merchant,
        amount=amount,
        currency="INR",
        type=tx_type,
        category=category,
        transaction_date=tx_date,
        notes=notes,
        source=source,
        ai_confidence=confidence,
    )


def _parse_with_llm(raw_text: str, source: TransactionSource) -> SmartParseDraft | None:
    """Extension hook for plugging in an LLM provider (e.g. Gemini/OpenAI) via AI_API_KEY."""
    if not settings.AI_API_KEY:
        return None
    # Returning None falls back to deterministic heuristics until a provider SDK is wired up.
    return None


def parse_text(
    raw_text: str,
    source: TransactionSource = TransactionSource.SMS_AI,
) -> SmartParseDraft:
    llm_draft = _parse_with_llm(raw_text, source)
    if llm_draft is not None:
        return llm_draft
    return _parse_with_heuristics(raw_text, source)


def parse_receipt(filename: str, content_type: str, content: bytes) -> SmartParseDraft:
    if content_type == "text/plain":
        decoded = content.decode("utf-8", errors="ignore").strip()
        if decoded:
            return parse_text(decoded, source=TransactionSource.RECEIPT_AI)

    stem = Path(filename or "receipt").stem
    cleaned_title = re.sub(r"[_-]+", " ", stem).strip() or "Uploaded Receipt"
    size_kb = max(1, round(len(content) / 1024))

    return SmartParseDraft(
        title=cleaned_title.title()[:150],
        amount=Decimal("0.00"),
        currency="INR",
        type=TransactionType.EXPENSE,
        category="Other",
        transaction_date=date.today(),
        notes=(
            f"Uploaded file: {filename or 'receipt'} ({size_kb} KB). "
            "OCR/LLM key not configured — please enter or verify the details."
        )[:500],
        source=TransactionSource.RECEIPT_AI,
        ai_confidence=0.42,
    )
