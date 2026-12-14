'use client'

import { isLightPage } from '@/lib/v2/light-pages'
import { SmartLink } from '../smart-link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { useCallback, useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { contactInfo } from '@/lib/constants'
import { MEGA_SERVICES, NAV_LINKS } from '@/lib/v2/home-data'
import { onScroll, startScroll, stopScroll } from '@/lib/v2/scroll'
import { ArrowIcon, ChevronIcon } from '../icons'

/*
 * The redesigned navbar, in two forms:
 * - 'hero': sits inside the homepage hero frame (pill links, Services picture mega-menu)
 * - 'bar':  the compact fixed nav on every page, plus the phone menu sheet.
 *   On the homepage it slides down only when you scroll back up past the hero;
 *   on every other page it is always shown.
 * The hero's menu button opens the bar's phone menu through a window event.
 */

const MENU_EVENT = 'v2:menu'
const WHATSAPP = `https://wa.me/${contactInfo.whatsapp.replace(/\D/g, '')}`

function useHref() {
  const home = usePathname() === '/'
  return useCallback((h: string) => (h.startsWith('#') ? (home ? h : '/' + h) : h), [home])
}

function Logo({ withWhite }: { withWhite?: boolean }) {
  return (
    <SmartLink className="logo" href="/" aria-label="Invenex Solutions home">
      <Image className="lk" src="/home/brand/logo-ink.png" alt="Invenex" width={88} height={46} priority />
      {withWhite && <Image className="lw" src="/home/brand/logo-white.png" alt="" width={88} height={46} priority />}
    </SmartLink>
  )
}

function MenuButton({ expanded }: { expanded: boolean }) {
  return (
    <button
      className="menu"
      type="button"
      aria-label="Open menu"
      aria-expanded={expanded}
      aria-controls="mm"
      onClick={(e) => window.dispatchEvent(new CustomEvent(MENU_EVENT, { detail: e.currentTarget }))}
    >
      <i />
      <i />
    </button>
  )
}

/*
 * The Services mega menu opens on hover or keyboard focus (CSS). Escape
 * dismisses it and returns focus to the trigger; it stays shut until the
 * pointer or focus leaves and comes back.
 */
function ServicesMenu({ trigger, children }: { trigger: string; children: React.ReactNode }) {
  const [hover, setHover] = useState(false)
  const [focus, setFocus] = useState(false)
  const [shut, setShut] = useState(false)
  const link = useRef<HTMLAnchorElement>(null)
  const open = (hover || focus) && !shut
  return (
    <div
      className={'has-mega' + (shut ? ' shut' : '')}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => {
        setHover(false)
        if (!focus) setShut(false)
      }}
      onFocus={() => setFocus(true)}
      onBlur={(e) => {
        if (e.currentTarget.contains(e.relatedTarget as Node | null)) return
        setFocus(false)
        setShut(false)
      }}
      onKeyDown={(e) => {
        if (e.key !== 'Escape' || shut) return
        e.stopPropagation()
        setShut(true)
        link.current?.focus()
      }}
    >
      <SmartLink ref={link} href={trigger} aria-haspopup="true" aria-expanded={open}>
        Services
        <ChevronIcon />
      </SmartLink>
      <div className="mega">{children}</div>
    </div>
  )
}

function HeroNav() {
  const href = useHref()
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const h = (e: Event) => setOpen((e as CustomEvent<boolean | HTMLElement>).detail !== false)
    window.addEventListener(MENU_EVENT, h)
    return () => window.removeEventListener(MENU_EVENT, h)
  }, [])
  return (
    <header className="nav">
      <Logo withWhite />
      <nav className="pill" aria-label="Main">
        <SmartLink href="/portfolio">Work</SmartLink>
        <ServicesMenu trigger={href('#services')}>
            {MEGA_SERVICES.map((s) => (
              <SmartLink className="t" href={s.href} key={s.title}>
                <div className="im">
                  <Image src={s.img} alt="" width={400} height={500} sizes="170px" />
                </div>
                <b>{s.title}</b>
                <small>{s.sub}</small>
              </SmartLink>
            ))}
            <div className="side">
              <p>Ongoing</p>
              <SmartLink href="/services/social-media">
                Social Media Marketing <ArrowIcon />
              </SmartLink>
              <SmartLink href="/services/digital-strategy">
                Digital Strategy <ArrowIcon />
              </SmartLink>
              <SmartLink href="/pricing">
                Pricing <ArrowIcon />
              </SmartLink>
            </div>
        </ServicesMenu>
        <SmartLink href={href('#products')}>Products</SmartLink>
        <SmartLink href={href('#process')}>Process</SmartLink>
        <SmartLink href="/careers">Careers</SmartLink>
      </nav>
      <div className="nr">
        <SmartLink className="btn btn-pri" href={href('#contact')}>
          Start a project
        </SmartLink>
        <MenuButton expanded={open} />
      </div>
    </header>
  )
}

function BarNav() {
  const href = useHref()
  const pathname = usePathname()
  const home = pathname === '/'
  // the redesigned pages are light; every other page keeps the dark-page nav
  const light = isLightPage(pathname)
  const inWork = pathname.startsWith('/portfolio')
  const navLink = (l: { title: string; href: string }, onClick?: () => void) =>
    l.title === 'Work' ? (
      <SmartLink href="/portfolio" key={l.title} aria-current={inWork ? 'page' : undefined} onClick={onClick}>
        {l.title}
      </SmartLink>
    ) : (
      <SmartLink href={href(l.href)} key={l.title} onClick={onClick}>
        {l.title}
      </SmartLink>
    )
  const [open, setOpen] = useState(false)
  const [shown, setShown] = useState(!home)
  const sheet = useRef<HTMLDivElement>(null)
  const opener = useRef<HTMLElement | null>(null)
  const contact = home ? '#contact' : '/contact'

  // reset when moving between the homepage and other pages (state adjusted
  // during render, as React recommends, rather than in an effect)
  const [wasHome, setWasHome] = useState(home)
  if (wasHome !== home) {
    setWasHome(home)
    setShown(!home)
  }

  // homepage: slide in when scrolling up anywhere past the hero. Away from the
  // homepage the bar always shows (see the class below): the old page's scroll
  // listener can still fire once as Next scrolls the new page to the top.
  useEffect(() => {
    if (!home) return
    return onScroll((y, dir) => {
      const pin = document.getElementById('pin')
      const past = pin ? y > pin.offsetHeight - window.innerHeight * 0.4 : y > window.innerHeight
      setShown(past && dir < 0)
    })
  }, [home])

  const close = useCallback(() => setOpen(false), [])

  // tell the hero's menu button too, so its aria-expanded drops back to false
  useEffect(() => {
    if (!open) window.dispatchEvent(new CustomEvent(MENU_EVENT, { detail: false }))
  }, [open])

  useEffect(() => {
    const h = (e: Event) => {
      const d = (e as CustomEvent<boolean | HTMLElement>).detail
      if (d === false) return setOpen(false)
      if (d instanceof HTMLElement) opener.current = d
      setOpen(true)
    }
    window.addEventListener(MENU_EVENT, h)
    return () => window.removeEventListener(MENU_EVENT, h)
  }, [])

  // open: lock scroll, roll the sheet down, links rise in, focus the first link; close: unlock, focus back
  useEffect(() => {
    const mm = sheet.current
    if (!mm) return
    if (!open) return
    stopScroll()
    mm.querySelector<HTMLElement>('nav a')?.focus()
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let tl: gsap.core.Timeline | null = null
    if (!reduce) {
      tl = gsap
        .timeline()
        .fromTo(mm, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.7, ease: 'expo.inOut' })
        .from(mm.querySelectorAll('nav a, .mc'), { yPercent: 60, opacity: 0, duration: 0.8, ease: 'expo.out', stagger: 0.05 }, 0.3)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') return setOpen(false)
      if (e.key !== 'Tab') return
      const f = [...mm.querySelectorAll<HTMLElement>('a,button')]
      const first = f[0]
      const last = f[f.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      tl?.kill()
      gsap.set(mm, { clearProps: 'clipPath' })
      startScroll()
      ;(opener.current ?? mm.ownerDocument.querySelector<HTMLElement>('#fx .menu'))?.focus()
      opener.current = null
    }
  }, [open])

  return (
    <>
      <header className={'nav fx' + (!home || shown ? ' show' : '') + (light ? '' : ' pg-dark')} id="fx">
        <SmartLink className="logo" href="/" aria-label="Invenex Solutions home">
          <Image src="/home/brand/logo-ink.png" alt="" width={88} height={46} />
        </SmartLink>
        <nav className="pill" aria-label="Quick links">
          {NAV_LINKS.map((l) => navLink(l))}
        </nav>
        <div className="nr">
          <SmartLink className="btn btn-pri" href={contact}>
            Start a project
          </SmartLink>
          <MenuButton expanded={open} />
        </div>
      </header>
      <div
        ref={sheet}
        className={'mm' + (open ? ' open' : '')}
        id="mm"
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        aria-hidden={!open}
      >
        <div className="tp">
          <Image src="/home/brand/logo-ink.png" alt="Invenex" width={88} height={46} />
          <button className="x" type="button" aria-label="Close menu" onClick={close}>
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <path d="M3 3l10 10M13 3L3 13" />
            </svg>
          </button>
        </div>
        <nav aria-label="Menu links">
          {[...NAV_LINKS, { title: 'Contact', href: '#contact' }].map((l) => navLink(l, close))}
        </nav>
        <div className="mc">
          <SmartLink className="btn btn-pri" href={contact} onClick={close}>
            Start a project
          </SmartLink>
          <a className="btn btn-line" href={WHATSAPP} target="_blank" rel="noopener noreferrer">
            WhatsApp us
          </a>
        </div>
      </div>
    </>
  )
}

export function SiteNav({ variant }: { variant: 'hero' | 'bar' }) {
  if (variant === 'hero') return <HeroNav />
  return (
    <div className="v2">
      <BarNav />
    </div>
  )
}
