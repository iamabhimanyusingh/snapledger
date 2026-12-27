import { ApiError, apiFetch } from "@/lib/api";
import { API_ERRORS } from "@/lib/constants/api";
import { AUTH_CONFIG } from "@/lib/constants/auth";
import { HttpStatusCode } from "@/lib/constants/http";

function mockResponse(
  body: unknown,
  init: { status?: number; contentType?: string } = {},
): Response {
  const status = init.status ?? HttpStatusCode.ok;
  const contentType = init.contentType ?? "application/json";
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: new Headers({ "content-type": contentType }),
    json: jest.fn().mockResolvedValue(body),
    text: jest
      .fn()
      .mockResolvedValue(
        typeof body === "string" ? body : JSON.stringify(body),
      ),
  } as unknown as Response;
}

describe("apiFetch", () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    window.localStorage.clear();
    global.fetch = jest.fn();
  });

  afterAll(() => {
    global.fetch = originalFetch;
  });

  it("builds query params omitting empty, null, and undefined values", async () => {
    (global.fetch as jest.Mock).mockResolvedValue(mockResponse({ ok: true }));

    await apiFetch("/api/v1/transactions/", {
      params: { search: "Swiggy", empty: "", missing: undefined, nil: null },
    });

    const [url] = (global.fetch as jest.Mock).mock.calls[0];
    expect(url).toContain("/api/v1/transactions/?search=Swiggy");
    expect(url).not.toContain("empty=");
    expect(url).not.toContain("missing=");
    expect(url).not.toContain("nil=");
  });

  it("attaches Authorization Bearer header when token exists and serializes JSON body", async () => {
    window.localStorage.setItem(AUTH_CONFIG.tokenStorageKey, "jwt-token-123");
    (global.fetch as jest.Mock).mockResolvedValue(mockResponse({ id: "1" }));

    await apiFetch("/api/v1/transactions/", {
      method: "POST",
      body: { merchant: "Uber" },
    });

    const [, init] = (global.fetch as jest.Mock).mock.calls[0];
    const headers = init.headers as Headers;
    expect(headers.get("Authorization")).toBe("Bearer jwt-token-123");
    expect(headers.get("Content-Type")).toBe("application/json");
    expect(init.body).toBe(JSON.stringify({ merchant: "Uber" }));
  });

  it("does not set JSON Content-Type for FormData payloads", async () => {
    (global.fetch as jest.Mock).mockResolvedValue(mockResponse({ ok: true }));
    const formData = new FormData();
    formData.append("file", new Blob(["abc"], { type: "text/plain" }), "a.txt");

    await apiFetch("/api/v1/smart-parse/receipt", {
      method: "POST",
      body: formData,
    });

    const [, init] = (global.fetch as jest.Mock).mock.calls[0];
    expect((init.headers as Headers).get("Content-Type")).toBeNull();
    expect(init.body).toBe(formData);
  });

  it("returns undefined for 204 No Content responses", async () => {
    (global.fetch as jest.Mock).mockResolvedValue(
      mockResponse(null, { status: HttpStatusCode.noContent }),
    );

    const result = await apiFetch("/api/v1/transactions/1", {
      method: "DELETE",
    });
    expect(result).toBeUndefined();
  });

  it("throws ApiError with network error message when fetch rejects", async () => {
    (global.fetch as jest.Mock).mockRejectedValue(new Error("offline"));

    await expect(apiFetch("/health")).rejects.toMatchObject({
      name: "ApiError",
      status: HttpStatusCode.networkError,
      message: API_ERRORS.networkError,
    });
  });

  it("extracts string, array, and fallback error messages from non-OK responses", async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce(
      mockResponse(
        { detail: "Transaction not found" },
        { status: HttpStatusCode.notFound },
      ),
    );
    await expect(apiFetch("/api/v1/transactions/missing")).rejects.toThrow(
      "Transaction not found",
    );

    (global.fetch as jest.Mock).mockResolvedValueOnce(
      mockResponse(
        { detail: [{ msg: "Field required" }] },
        { status: HttpStatusCode.unprocessableEntity },
      ),
    );
    await expect(apiFetch("/api/v1/transactions/")).rejects.toThrow(
      "Field required",
    );

    (global.fetch as jest.Mock).mockResolvedValueOnce(
      mockResponse("Bad gateway", {
        status: HttpStatusCode.badGateway,
        contentType: "text/plain",
      }),
    );
    await expect(apiFetch("/health")).rejects.toThrow("Bad gateway");

    (global.fetch as jest.Mock).mockResolvedValueOnce(
      mockResponse({}, { status: HttpStatusCode.internalServerError }),
    );
    await expect(apiFetch("/health")).rejects.toThrow(
      API_ERRORS.unexpectedError,
    );
  });

  it("clears token on 401 when skipAuthRedirect is false", async () => {
    const consoleErrorSpy = jest
      .spyOn(console, "error")
      .mockImplementation(() => {});
    window.localStorage.setItem(AUTH_CONFIG.tokenStorageKey, "expired-token");
    (global.fetch as jest.Mock).mockResolvedValue(
      mockResponse(
        { detail: "Invalid token" },
        { status: HttpStatusCode.unauthorized },
      ),
    );

    await expect(apiFetch("/api/v1/auth/me")).rejects.toBeInstanceOf(ApiError);
    expect(window.localStorage.getItem(AUTH_CONFIG.tokenStorageKey)).toBeNull();
    consoleErrorSpy.mockRestore();
  });

  it("keeps token on 401 when skipAuthRedirect is true", async () => {
    window.localStorage.setItem(AUTH_CONFIG.tokenStorageKey, "keep-token");
    (global.fetch as jest.Mock).mockResolvedValue(
      mockResponse(
        { detail: "Unauthorized" },
        { status: HttpStatusCode.unauthorized },
      ),
    );

    await expect(
      apiFetch("/api/v1/auth/me", { skipAuthRedirect: true }),
    ).rejects.toThrow("Unauthorized");
    expect(window.localStorage.getItem(AUTH_CONFIG.tokenStorageKey)).toBe(
      "keep-token",
    );
  });
});
