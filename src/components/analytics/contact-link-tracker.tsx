'use client';

import { useEffect } from 'react';
import { classifyContactLink, track } from '@/lib/analytics';

/**
 * One delegated click listener for the whole document: sends
 * whatsapp_click / phone_click / email_click to GA4 for any matching link,
 * wherever it is rendered. Capture phase, so handlers that stop propagation
 * (page transitions) cannot hide the click. Renders nothing.
 */
export function ContactLinkTracker() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest('a[href]');
      if (!anchor) return;
      const href = anchor.getAttribute('href');
      const eventName = classifyContactLink(href);
      if (!eventName) return;
      track(eventName, {
        link_url: href ?? undefined,
        page_path: window.location.pathname,
      });
    };

    // auxclick catches middle-click "open in new tab" on WhatsApp links.
    const onAuxClick = (event: MouseEvent) => {
      if (event.button === 1) onClick(event);
    };

    document.addEventListener('click', onClick, { capture: true });
    document.addEventListener('auxclick', onAuxClick, { capture: true });
    return () => {
      document.removeEventListener('click', onClick, { capture: true });
      document.removeEventListener('auxclick', onAuxClick, { capture: true });
    };
  }, []);

  return null;
}
