export type Attribution = {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
};

const KEYS = ["utm_source", "utm_medium", "utm_campaign"] as const;
const VALID_VALUE = /^[A-Za-z0-9][A-Za-z0-9._-]{0,79}$/;

function cleanValue(value: string | null): string | undefined {
  const trimmed = value?.trim();
  return trimmed && VALID_VALUE.test(trimmed) ? trimmed : undefined;
}

export function readAttribution(search: string): Attribution {
  const params = new URLSearchParams(search);
  const attribution: Attribution = {};

  for (const key of KEYS) {
    const value = cleanValue(params.get(key));
    if (value) attribution[key] = value;
  }

  return attribution.utm_source ? attribution : {};
}

export function resolveAttribution(search: string, fallback: Attribution): Attribution {
  const current = readAttribution(search);
  return current.utm_source ? current : fallback;
}

export function attributionLabel(attribution: Attribution): string {
  return [
    attribution.utm_source,
    attribution.utm_medium,
    attribution.utm_campaign,
  ].filter(Boolean).join(" / ");
}

function updateQuery(
  url: string,
  values: Record<string, string | undefined>,
  onlyIfMissing = false,
): string {
  const hashIndex = url.indexOf("#");
  const hash = hashIndex >= 0 ? url.slice(hashIndex) : "";
  const withoutHash = hashIndex >= 0 ? url.slice(0, hashIndex) : url;
  const queryIndex = withoutHash.indexOf("?");
  const path = queryIndex >= 0 ? withoutHash.slice(0, queryIndex) : withoutHash;
  const params = new URLSearchParams(queryIndex >= 0 ? withoutHash.slice(queryIndex + 1) : "");

  for (const [key, value] of Object.entries(values)) {
    if (!value || (onlyIfMissing && params.has(key))) continue;
    params.set(key, value);
  }

  const query = params.toString();
  return `${path}${query ? `?${query}` : ""}${hash}`;
}

export function withAttribution(url: string, attribution: Attribution): string {
  return updateQuery(url, attribution);
}

export function withIssueSource(url: string, attribution: Attribution): string {
  const source = attributionLabel(attribution);
  return source ? updateQuery(url, { source }, true) : url;
}
