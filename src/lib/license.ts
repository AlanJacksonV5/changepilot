interface ActivationResult {
  activated: boolean;
  error?: string | null;
  instance?: { id?: string };
  meta?: {
    store_id?: string | number;
    product_id?: string | number;
    variant_id?: string | number;
  };
}

interface ProductIds {
  storeId: string;
  productId: string;
  variantId: string;
}

const PRODUCT_CONFIGURATION_ERROR =
  "License activation is not configured for this store. Add the Lemon Squeezy store, product, and variant IDs.";

function readProductIds(): ProductIds {
  return {
    storeId: (import.meta.env.VITE_LEMONSQUEEZY_STORE_ID || "").trim(),
    productId: (import.meta.env.VITE_LEMONSQUEEZY_PRODUCT_ID || "").trim(),
    variantId: (import.meta.env.VITE_LEMONSQUEEZY_VARIANT_ID || "").trim(),
  };
}

export function isLicenseActivationConfigured(): boolean {
  const product = readProductIds();
  return Boolean(product.storeId && product.productId && product.variantId);
}

function configuredProduct(): ProductIds {
  const product = readProductIds();

  if (!product.storeId || !product.productId || !product.variantId) {
    throw new Error(PRODUCT_CONFIGURATION_ERROR);
  }

  return product;
}

function matchesProduct(result: ActivationResult, expected: ProductIds): boolean {
  const meta = result.meta;
  if (!meta) return false;

  return (
    String(meta.store_id ?? "").trim() === expected.storeId &&
    String(meta.product_id ?? "").trim() === expected.productId &&
    String(meta.variant_id ?? "").trim() === expected.variantId
  );
}

export async function activateLicense(licenseKey: string): Promise<string | undefined> {
  const expectedProduct = configuredProduct();
  const apiUrl =
    import.meta.env.VITE_LICENSE_API_URL ||
    "https://api.lemonsqueezy.com/v1/licenses";

  let response: Response;
  try {
    response = await fetch(`${apiUrl.replace(/\/$/, "")}/activate`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        license_key: licenseKey.trim(),
        instance_name: `ChangePilot web - ${navigator.platform || "browser"}`,
      }),
    });
  } catch {
    throw new Error(
      "Could not reach the license server. Check your connection and try again.",
    );
  }

  let result: ActivationResult;
  try {
    result = (await response.json()) as ActivationResult;
  } catch {
    throw new Error("The license server returned an invalid response.");
  }

  if (!response.ok || !result.activated) {
    throw new Error(result.error || "That license key could not be activated.");
  }

  if (!matchesProduct(result, expectedProduct)) {
    throw new Error("This license key is not valid for the ChangePilot Pro product.");
  }

  return result.instance?.id;
}
