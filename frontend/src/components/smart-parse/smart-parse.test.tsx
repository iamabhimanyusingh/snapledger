import { fireEvent, render, screen, waitFor } from "@testing-library/react";

import { NeedsReviewList } from "@/components/smart-parse/NeedsReviewList";
import { ParsedReviewForm } from "@/components/smart-parse/ParsedReviewForm";
import { ParseInputPanel } from "@/components/smart-parse/ParseInputPanel";
import { PARSE_INPUT_COPY } from "@/lib/constants/smart-parse";
import { useCategories } from "@/lib/hooks/useCategories";
import type { SmartParseDraft } from "@/lib/schemas/smart-parse";
import type { TransactionRead } from "@/lib/schemas/transaction";

jest.mock("@/lib/hooks/useCategories", () => ({
  useCategories: jest.fn(),
}));

const mockedUseCategories = useCategories as jest.MockedFunction<
  typeof useCategories
>;

const draft: SmartParseDraft = {
  title: "Swiggy",
  amount: 450,
  currency: "INR",
  type: "expense",
  category: "Custom Food",
  transaction_date: "2026-12-21",
  notes: "UPI Ref: 123456",
  source: "sms_ai",
  ai_confidence: 0.92,
};

const unverifiedTx: TransactionRead = {
  id: "11111111-1111-4111-8111-111111111111",
  user_id: "22222222-2222-4222-8222-222222222222",
  type: "expense",
  amount: 450,
  currency: "INR",
  merchant: "Swiggy",
  category: "Food & Dining",
  transaction_date: "2026-12-21",
  source: "sms_ai",
  is_verified: false,
  created_at: "2026-12-21T00:00:00Z",
};

describe("ParseInputPanel", () => {
  it("validates empty SMS and switches between SMS and Receipt modes", () => {
    const onModeChange = jest.fn();
    const onExtract = jest.fn();
    render(
      <ParseInputPanel
        mode="sms"
        onModeChange={onModeChange}
        rawText=""
        onRawTextChange={jest.fn()}
        selectedFile={null}
        onFileSelect={jest.fn()}
        extracting={false}
        onExtract={onExtract}
      />,
    );

    fireEvent.click(
      screen.getByRole("button", { name: PARSE_INPUT_COPY.extractButton }),
    );
    expect(
      screen.getByText(PARSE_INPUT_COPY.emptySmsError),
    ).toBeInTheDocument();
    expect(onExtract).not.toHaveBeenCalled();

    fireEvent.click(
      screen.getByRole("tab", { name: PARSE_INPUT_COPY.tabReceipt }),
    );
    expect(onModeChange).toHaveBeenCalledWith("receipt");
  });

  it("calls onExtract when SMS text is provided", () => {
    const onExtract = jest.fn();
    render(
      <ParseInputPanel
        mode="sms"
        onModeChange={jest.fn()}
        rawText="Rs. 450 spent at Swiggy"
        onRawTextChange={jest.fn()}
        selectedFile={null}
        onFileSelect={jest.fn()}
        extracting={false}
        onExtract={onExtract}
      />,
    );

    fireEvent.click(
      screen.getByRole("button", { name: PARSE_INPUT_COPY.extractButton }),
    );
    expect(onExtract).toHaveBeenCalledTimes(1);
  });
});

describe("ParsedReviewForm", () => {
  beforeEach(() => {
    mockedUseCategories.mockReturnValue({
      categories: [],
      categoryNames: ["Food & Dining", "Bills"],
      loading: false,
    });
  });

  it("renders empty state when draft is null", () => {
    render(
      <ParsedReviewForm
        draft={null}
        extracting={false}
        savingMode={null}
        submitError={null}
        onSave={jest.fn()}
        onDiscard={jest.fn()}
      />,
    );
    expect(screen.getByText("No draft extracted yet")).toBeInTheDocument();
  });

  it("preserves extracted category and saves verified/draft entries", async () => {
    const onSave = jest.fn().mockResolvedValue(undefined);
    const onDiscard = jest.fn();
    render(
      <ParsedReviewForm
        draft={draft}
        extracting={false}
        savingMode={null}
        submitError={null}
        onSave={onSave}
        onDiscard={onDiscard}
      />,
    );

    expect(screen.getByText("92% confidence")).toBeInTheDocument();
    expect(screen.getByLabelText("Category")).toHaveValue("Custom Food");

    fireEvent.click(screen.getByRole("button", { name: /Confirm & Save/i }));
    await waitFor(() => {
      expect(onSave).toHaveBeenCalledWith(
        expect.objectContaining({
          merchant: "Swiggy",
          category: "Custom Food",
        }),
        true,
      );
    });

    fireEvent.click(screen.getByRole("button", { name: /Discard/i }));
    expect(onDiscard).toHaveBeenCalledTimes(1);
  });
});

describe("NeedsReviewList", () => {
  it("renders empty state and handles one-click verify", () => {
    const onVerify = jest.fn();
    const { rerender } = render(
      <NeedsReviewList
        items={[]}
        loading={false}
        verifyingId={null}
        onVerify={onVerify}
      />,
    );
    expect(screen.getByText("All caught up")).toBeInTheDocument();

    rerender(
      <NeedsReviewList
        items={[unverifiedTx]}
        loading={false}
        verifyingId={null}
        onVerify={onVerify}
      />,
    );
    fireEvent.click(
      screen.getAllByRole("button", { name: /Verify transaction Swiggy/i })[0],
    );
    expect(onVerify).toHaveBeenCalledWith(unverifiedTx);
  });
});
