'use client'

import { usePageTransition } from './page-transition-context'
import { cn } from '@/lib/utils'

interface TransitionOverlayProps {
  className?: string
}

/**
 * TransitionOverlay - the white wipe between pages
 *
 * On exit a white sheet rises from the bottom and covers the page (0.3 s,
 * matching exitDuration); once the next page is in, it lifts off the top
 * (0.4 s, matching enterDuration). Keyframes live in (site)/v2-site.css.
 * Not rendered under reduced motion: the provider then navigates instantly.
 */
export function TransitionOverlay({ className }: TransitionOverlayProps) {
  const { state, isTransitioning } = usePageTransition()

  if (!isTransitioning) return null

  return (
    <div
      data-transition-overlay
      data-state={state}
      className={cn('fixed inset-0 z-[9998] pointer-events-none bg-white', className)}
      style={{
        animation:
          state === 'exiting'
            ? 'v2-wipe-in 0.3s cubic-bezier(0.7, 0, 0.3, 1) both'
            : 'v2-wipe-out 0.4s cubic-bezier(0.7, 0, 0.3, 1) both',
      }}
      aria-hidden="true"
    />
  )
}

/**
 * TransitionContent - Wrapper for page content with exit/enter animations
 *
 * Applies fade and slide animations to wrapped content during transitions.
 * Use this to wrap the main content area for animated transitions.
 */
interface TransitionContentProps {
  children: React.ReactNode
  className?: string
}

export function TransitionContent({
  children,
  className,
}: TransitionContentProps) {
  const { state } = usePageTransition()

  return (
    <div
      data-transition-content
      className={cn(
        'transition-all duration-300 ease-out',
        state === 'exiting' && 'opacity-0 translate-y-4 scale-[0.99]',
        state === 'entering' && 'opacity-0 translate-y-4',
        state === 'idle' && 'opacity-100 translate-y-0 scale-100',
        className
      )}
    >
      {children}
    </div>
  )
}
