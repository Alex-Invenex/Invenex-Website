'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { contactInfo } from '@/lib/constants';

export function WhatsAppButton() {
  const path = usePathname();
  // step aside where WhatsApp is already offered in the page: the footer and the homepage contact section
  const [away, setAway] = useState(false);
  useEffect(() => {
    const seen = new Set<Element>();
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)));
      setAway(seen.size > 0);
    });
    document.querySelectorAll('footer.v2-foot, #contact').forEach((el) => io.observe(el));
    return () => {
      io.disconnect();
      setAway(false);
    };
  }, [path]);
  const message = encodeURIComponent(
    "Hi! I'm interested in learning more about your services."
  );
  // Remove all non-digit characters from phone number for wa.me URL
  const phoneNumber = contactInfo.whatsapp.replace(/\D/g, '');
  const whatsappUrl = `https://wa.me/${phoneNumber}?text=${message}`;

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      data-testid="whatsapp-button"
      aria-hidden={away || undefined}
      tabIndex={away ? -1 : undefined}
      className={`fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 w-12 h-12 sm:w-14 sm:h-14 transition-[transform,opacity] duration-500 ${away ? 'translate-y-6 opacity-0 pointer-events-none' : ''} bg-[#0E0E0E] rounded-full flex items-center justify-center shadow-[0_10px_30px_-10px_rgba(0,0,0,.45)] hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0E0E0E] focus-visible:ring-offset-2 focus-visible:ring-offset-white`}
      aria-label="Contact us on WhatsApp"
    >
      {/* Pulse animation */}
      <span
        data-testid="whatsapp-pulse"
        className="absolute inset-0 rounded-full bg-[#0E0E0E] animate-ping opacity-20 motion-reduce:hidden"
      />

      {/* WhatsApp Icon */}
      <svg
        className="w-6 h-6 sm:w-7 sm:h-7 text-white relative z-10"
        fill="currentColor"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
      </svg>
    </a>
  );
}
