// Thin, single-init wrapper around Google Analytics 4 (gtag.js), mirroring
// the Meta Pixel wrapper in metaPixel.ts. Every tracking call funnels through
// pageView()/event() below so there is exactly one place that talks to
// gtag(), and one guarded place that injects the script - no page can
// accidentally double-initialize it or double-count a page_view.
//
// send_page_view is set to false on init: GA4Tracker.tsx fires page_view
// explicitly on every route change (including the first), so gtag's own
// automatic page_view on config never runs alongside it.

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

// Public by nature (visible in every page's network requests), so a
// hardcoded fallback is safe. VITE_GA4_MEASUREMENT_ID can override it
// without a code change if the property ID ever changes.
const GA4_ID = import.meta.env.VITE_GA4_MEASUREMENT_ID || 'G-BJ0L1QYF32';

// Google Ads account + "Book appointment" conversion action (Google Ads → Goals →
// Conversions). Public by nature, like the GA4 ID. The conversion is sent from
// BookingConfirmed.tsx after a successful booking.
const ADS_ID = 'AW-18635427429';
const ADS_BOOKING_CONVERSION = `${ADS_ID}/vsLjCLylic0dEOWciLZF`;

let initialized = false;

export function initGA4(): void {
  if (initialized || typeof window === 'undefined') return;
  if (!GA4_ID) return;

  initialized = true;

  window.dataLayer = window.dataLayer || [];
  // gtag.js only runs commands pushed as an `arguments` object; a plain array
  // (e.g. from ...rest) is silently ignored, so nothing would ever be sent.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  function gtag(..._args: unknown[]) {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  }
  window.gtag = gtag;

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA4_ID}`;
  document.head.appendChild(script);

  gtag('js', new Date());
  gtag('config', GA4_ID, { send_page_view: false });
  // Load the Google Ads destination on the same gtag.js. Page views still come only
  // from GA4Tracker (which reaches every configured destination), so no duplicates.
  gtag('config', ADS_ID, { send_page_view: false });
}

/**
 * Reports one completed booking to Google Ads. transaction_id makes Google Ads
 * ignore repeats of the same booking (e.g. the customer refreshing the page).
 */
export function adsBookingConversion(bookingRef: string, value?: number): void {
  window.gtag?.('event', 'conversion', {
    send_to: ADS_BOOKING_CONVERSION,
    transaction_id: bookingRef,
    ...(value && value > 0 ? { value, currency: 'AUD' } : {}),
  });
}

export function pageView(path: string, title?: string): void {
  if (!GA4_ID) return;
  window.gtag?.('event', 'page_view', {
    page_path: path,
    page_title: title,
    page_location: window.location.href,
  });
}

export function event(name: string, params?: Record<string, unknown>): void {
  if (!GA4_ID) return;
  window.gtag?.('event', name, params);
}
