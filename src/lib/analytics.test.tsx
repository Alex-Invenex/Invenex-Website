import { afterEach, describe, expect, it, vi } from 'vitest';
import { render } from '@testing-library/react';
import { classifyContactLink, track, trackLead } from './analytics';
import { ContactLinkTracker } from '@/components/analytics/contact-link-tracker';

afterEach(() => {
  delete window.gtag;
  document.body.innerHTML = '';
});

describe('classifyContactLink', () => {
  it.each([
    ['https://wa.me/919207640042?text=Hi', 'whatsapp_click'],
    ['http://wa.me/919207640042', 'whatsapp_click'],
    ['https://api.whatsapp.com/send?phone=919207640042', 'whatsapp_click'],
    ['whatsapp://send?phone=919207640042', 'whatsapp_click'],
    ['tel:+919207640042', 'phone_click'],
    ['TEL:+919207640042', 'phone_click'],
    ['mailto:hello@invenexsolutions.com', 'email_click'],
    ['  mailto:info@invenex.in', 'email_click'],
  ])('%s -> %s', (href, expected) => {
    expect(classifyContactLink(href)).toBe(expected);
  });

  it.each([
    [null],
    [undefined],
    [''],
    ['/contact'],
    ['#pricing'],
    ['https://invenexsolutions.com/wa.me'],
    ['https://notwa.me/123'],
    ['https://www.whatsapp.com/'],
    ['https://example.com/?u=tel:123'],
  ])('%s -> null', (href) => {
    expect(classifyContactLink(href)).toBeNull();
  });
});

describe('track', () => {
  it('is a no-op when gtag is missing', () => {
    expect(() => track('generate_lead', { form_name: 'quote' })).not.toThrow();
  });

  it('calls gtag with the event and params', () => {
    const gtag = vi.fn();
    window.gtag = gtag;
    track('phone_click', { link_url: 'tel:1' });
    expect(gtag).toHaveBeenCalledWith('event', 'phone_click', { link_url: 'tel:1' });
  });

  it('swallows errors thrown by gtag', () => {
    window.gtag = () => {
      throw new Error('blocked');
    };
    expect(() => track('email_click')).not.toThrow();
  });

  it('trackLead sends generate_lead with form_name and page_path', () => {
    const gtag = vi.fn();
    window.gtag = gtag;
    trackLead('quote');
    expect(gtag).toHaveBeenCalledWith('event', 'generate_lead', {
      form_name: 'quote',
      page_path: window.location.pathname,
    });
  });
});

describe('ContactLinkTracker', () => {
  function clickLink(href: string, inner = false) {
    const a = document.createElement('a');
    a.setAttribute('href', href);
    // Keep jsdom from attempting navigation.
    a.addEventListener('click', (e) => e.preventDefault());
    const span = document.createElement('span');
    a.appendChild(span);
    document.body.appendChild(a);
    (inner ? span : a).dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
  }

  it('sends the matching event for contact links, including clicks on children', () => {
    const gtag = vi.fn();
    window.gtag = gtag;
    render(<ContactLinkTracker />);

    clickLink('https://wa.me/919207640042', true);
    clickLink('tel:+919207640042');
    clickLink('mailto:hello@invenexsolutions.com');
    clickLink('/contact');

    expect(gtag.mock.calls).toEqual([
      ['event', 'whatsapp_click', { link_url: 'https://wa.me/919207640042', page_path: '/' }],
      ['event', 'phone_click', { link_url: 'tel:+919207640042', page_path: '/' }],
      ['event', 'email_click', { link_url: 'mailto:hello@invenexsolutions.com', page_path: '/' }],
    ]);
  });

  it('still records clicks when a handler stops propagation', () => {
    const gtag = vi.fn();
    window.gtag = gtag;
    render(<ContactLinkTracker />);
    const a = document.createElement('a');
    a.setAttribute('href', 'tel:+1');
    a.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
    });
    document.body.appendChild(a);
    a.click();
    expect(gtag).toHaveBeenCalledWith('event', 'phone_click', { link_url: 'tel:+1', page_path: '/' });
  });

  it('removes its listener on unmount', () => {
    const gtag = vi.fn();
    window.gtag = gtag;
    const { unmount } = render(<ContactLinkTracker />);
    unmount();
    clickLink('tel:+1');
    expect(gtag).not.toHaveBeenCalled();
  });
});
