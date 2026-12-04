/**
 * GA4 event helpers.
 *
 * gtag is loaded by the root layout in production only. Everything here is
 * safe to call during SSR, in dev, or when an ad blocker has removed gtag:
 * it becomes a no-op and never throws.
 *
 * Event names follow GA4's recommended names so they can be marked as key
 * events in the GA4 admin (generate_lead) or used as custom key events
 * (whatsapp_click, phone_click, email_click).
 */

export type ContactLinkEvent = 'whatsapp_click' | 'phone_click' | 'email_click';

type GtagParams = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    gtag?: (command: 'event', eventName: string, params?: GtagParams) => void;
  }
}

/** Send a GA4 event if gtag is present. No-op otherwise; never throws. */
export function track(event: string, params: GtagParams = {}): void {
  try {
    if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
    window.gtag('event', event, params);
  } catch {
    // Analytics must never break the page.
  }
}

/**
 * Classify a link href as a contact action, or null if it is not one.
 * Matches wa.me, api.whatsapp.com and whatsapp:// links, tel: and mailto:.
 */
export function classifyContactLink(href: string | null | undefined): ContactLinkEvent | null {
  if (!href) return null;
  const value = href.trim().toLowerCase();

  if (value.startsWith('tel:')) return 'phone_click';
  if (value.startsWith('mailto:')) return 'email_click';
  if (value.startsWith('whatsapp:')) return 'whatsapp_click';

  if (value.startsWith('http://') || value.startsWith('https://') || value.startsWith('//')) {
    try {
      const host = new URL(value, 'https://invenexsolutions.com').hostname;
      if (host === 'wa.me' || host === 'api.whatsapp.com' || host === 'www.wa.me') {
        return 'whatsapp_click';
      }
    } catch {
      return null;
    }
  }
  return null;
}

/**
 * Record a successfully submitted form as a GA4 lead. Call only after the
 * server action has confirmed success.
 */
export function trackLead(formName: string): void {
  track('generate_lead', {
    form_name: formName,
    page_path: typeof window === 'undefined' ? undefined : window.location.pathname,
  });
}
