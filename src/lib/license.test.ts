import { afterEach, describe, expect, it, vi } from "vitest";
import { activateLicense, isLicenseActivationConfigured } from "./license";

const productEnv = {
  VITE_LEMONSQUEEZY_STORE_ID: "100",
  VITE_LEMONSQUEEZY_PRODUCT_ID: "200",
  VITE_LEMONSQUEEZY_VARIANT_ID: "300",
};

function activationResponse(overrides: Record<string, unknown> = {}) {
  return new Response(
    JSON.stringify({
      activated: true,
      instance: { id: "instance-1" },
      meta: {
        store_id: 100,
        product_id: 200,
        variant_id: 300,
      },
      ...overrides,
    }),
    { status: 200, headers: { "Content-Type": "application/json" } },
  );
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("license activation", () => {
  it("exposes activation availability only when all product IDs are configured", () => {
    Object.entries(productEnv).forEach(([key, value]) => vi.stubEnv(key, value));

    expect(isLicenseActivationConfigured()).toBe(true);

    vi.stubEnv("VITE_LEMONSQUEEZY_VARIANT_ID", "");
    expect(isLicenseActivationConfigured()).toBe(false);
  });

  it("rejects activation before requesting when product IDs are missing", async () => {
    vi.stubEnv("VITE_LEMONSQUEEZY_STORE_ID", "");
    vi.stubEnv("VITE_LEMONSQUEEZY_PRODUCT_ID", "");
    vi.stubEnv("VITE_LEMONSQUEEZY_VARIANT_ID", "");
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    await expect(activateLicense("key")).rejects.toThrow(
      /activation is not configured/,
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("accepts an activated license for the configured product", async () => {
    vi.stubEnv("VITE_LEMONSQUEEZY_STORE_ID", productEnv.VITE_LEMONSQUEEZY_STORE_ID);
    vi.stubEnv("VITE_LEMONSQUEEZY_PRODUCT_ID", productEnv.VITE_LEMONSQUEEZY_PRODUCT_ID);
    vi.stubEnv("VITE_LEMONSQUEEZY_VARIANT_ID", productEnv.VITE_LEMONSQUEEZY_VARIANT_ID);
    vi.stubGlobal("navigator", { platform: "Win32" });
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(activationResponse()));

    await expect(activateLicense(" valid-key ")).resolves.toBe("instance-1");
    expect(fetchMockBody()).toContain("license_key=valid-key");
  });

  it("rejects a license from another product or variant", async () => {
    Object.entries(productEnv).forEach(([key, value]) => vi.stubEnv(key, value));
    vi.stubGlobal("navigator", { platform: "Win32" });
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        activationResponse({
          meta: { store_id: 100, product_id: 200, variant_id: 999 },
        }),
      ),
    );

    await expect(activateLicense("other-product-key")).rejects.toThrow(
      /not valid for the ChangePilot Pro product/,
    );
  });
});

function fetchMockBody(): string {
  const fetchMock = vi.mocked(fetch);
  const init = fetchMock.mock.calls[0]?.[1] as RequestInit;
  return String(init.body);
}
