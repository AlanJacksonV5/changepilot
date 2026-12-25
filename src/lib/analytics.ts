declare global {
  interface Window {
    plausible?: (event: string, options?: { props?: Record<string, string> }) => void;
  }
}

export function initializeAnalytics(): void {
  const domain = import.meta.env.VITE_PLAUSIBLE_DOMAIN;
  const src = import.meta.env.VITE_PLAUSIBLE_SRC;
  if (!domain || !src || document.querySelector('script[data-domain]')) return;

  const script = document.createElement("script");
  script.defer = true;
  script.dataset.domain = domain;
  script.src = src;
  document.head.appendChild(script);
}

export function trackEvent(
  event: string,
  props?: Record<string, string | number | boolean>,
): void {
  if (!window.plausible) return;
  const stringProps = props
    ? Object.fromEntries(
        Object.entries(props).map(([key, value]) => [key, String(value)]),
      )
    : undefined;
  window.plausible(event, { props: stringProps });
}
