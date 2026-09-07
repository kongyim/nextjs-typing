export const GA_MEASUREMENT_ID = 'G-12NT20J4Y5';

type EventParameters = Record<string, string | number | boolean | undefined>;
type Gtag = (...args: unknown[]) => void;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: Gtag;
  }
}

let initialized = false;

export function initializeAnalytics(): void {
  if (typeof window === 'undefined' || process.env.NODE_ENV !== 'production' || initialized) {
    return;
  }
  window.dataLayer = window.dataLayer || [];
  window.gtag =
    window.gtag ||
    function () {
      window.dataLayer!.push(arguments);
    };
  initialized = true;
  window.gtag('js', new Date());
  // The Google tag sends the initial page_view automatically.
  window.gtag('config', GA_MEASUREMENT_ID);
}

export function trackEvent(name: string, parameters: EventParameters = {}): void {
  if (typeof window === 'undefined' || process.env.NODE_ENV !== 'production') {
    return;
  }
  initializeAnalytics();
  window.gtag?.('event', name, { page_path: window.location.pathname, ...parameters });
}
