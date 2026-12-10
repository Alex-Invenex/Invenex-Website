'use client'

import type { AnchorHTMLAttributes, ReactNode, Ref } from 'react'
import { TransitionLink } from '@/components/transitions'

/*
 * One link for the redesign: routes inside the site go through the page
 * transition (a client-side navigation with the white wipe); in-page anchors,
 * external sites, mail and phone links stay plain anchors.
 */
type Props = AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; children: ReactNode; ref?: Ref<HTMLAnchorElement> }

export function SmartLink({ href, children, ref, ...rest }: Props) {
  if (/^(https?:|mailto:|tel:|#)/.test(href)) {
    return (
      <a ref={ref} href={href} {...rest}>
        {children}
      </a>
    )
  }
  return (
    <TransitionLink ref={ref} href={href} {...rest}>
      {children}
    </TransitionLink>
  )
}
