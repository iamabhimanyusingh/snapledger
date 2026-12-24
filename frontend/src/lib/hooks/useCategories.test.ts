import { renderHook, waitFor } from "@testing-library/react";

import { useCategories } from "@/lib/hooks/useCategories";
import { listCategories } from "@/lib/services/settings";

jest.mock("@/lib/services/settings", () => ({
  listCategories: jest.fn(),
}));

const mockedListCategories = listCategories as jest.MockedFunction<
  typeof listCategories
>;

describe("useCategories", () => {
  it("returns category names from API when loaded", async () => {
    mockedListCategories.mockResolvedValueOnce({
      items: [
        {
          id: "11111111-1111-4111-8111-111111111111",
          user_id: "22222222-2222-4222-8222-222222222222",
          name: "Software & Tools",
          type: "expense",
          color: "#8B5CF6",
          created_at: "2026-12-01T00:00:00Z",
        },
      ],
      total: 1,
    });

    const { result } = renderHook(() => useCategories(["Fallback"]));
    expect(result.current.loading).toBe(true);

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });
    expect(result.current.categoryNames).toEqual(["Software & Tools"]);
  });

  it("falls back to provided names when API returns empty or fails", async () => {
    mockedListCategories.mockRejectedValueOnce(new Error("offline"));

    const { result } = renderHook(() => useCategories(["Bills", "Travel"]));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });
    expect(result.current.categories).toEqual([]);
    expect(result.current.categoryNames).toEqual(["Bills", "Travel"]);
  });
});
