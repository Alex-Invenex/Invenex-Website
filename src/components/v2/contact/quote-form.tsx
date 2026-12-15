'use client'

import { useRef, useState } from 'react'
import { referralSources } from '@/lib/constants'
import { getBudgetBands } from '@/lib/pricing'
import { useCurrency } from '@/components/providers/currency-provider'
import { submitQuoteRequest } from '@/lib/actions/contact'
import { TurnstileWidget, type TurnstileHandle } from '@/components/forms/turnstile-widget'
import { ArrowIcon } from '../icons'

/*
 * The /contact enquiry form, in the white kit's fields (.form/.fgrid/.fld/.pills).
 * Same fields, checks and server action as before: name, email, what you are
 * building, a budget band in the visitor's currency and how they heard of us,
 * plus the honeypot, the fill-time stamp and the Turnstile check. Budget and
 * source are pick-one pills; both start empty so nobody is filed under a band
 * they never chose.
 */

/**
 * Goal-gradient progress (copy deck §11 / P2): the form opens 20% done, never
 * 0%, and a successful send moves it to step 2 of 2 at 100%.
 */
function FormProgress({ step, percent }: { step: 1 | 2; percent: 20 | 100 }) {
  return (
    <div className="cx-prog" data-testid="quote-form-progress">
      <span>
        Step {step} of 2, you&apos;re {percent}% done
      </span>
      <div className="cx-bar" aria-hidden="true">
        <i style={{ width: `${percent}%` }} data-testid="quote-form-progress-bar" />
      </div>
    </div>
  )
}

type Errors = Partial<Record<'name' | 'email' | 'description' | 'budget' | 'source' | 'form', string>>

export function QuoteForm() {
  const { currency } = useCurrency()
  // Highest first, per currency (§4.1 / P2): anchors every answer upward.
  const budgetBands = getBudgetBands(currency)

  const [isLoading, setIsLoading] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const [errors, setErrors] = useState<Errors>({})
  const nameRef = useRef<HTMLInputElement>(null)
  const emailRef = useRef<HTMLInputElement>(null)
  const descriptionRef = useRef<HTMLTextAreaElement>(null)
  const budgetRef = useRef<HTMLInputElement>(null)
  const sourceRef = useRef<HTMLInputElement>(null)
  const turnstileRef = useRef<TurnstileHandle>(null)
  // When the form appeared, so the server can drop implausibly fast fills.
  const [mountedAt] = useState(() => Date.now())

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsLoading(true)
    setErrors({})

    const formData = new FormData(e.currentTarget)
    formData.set('form-elapsed-ms', String(Date.now() - mountedAt))
    const data = Object.fromEntries(formData)
    const text = (k: string) => (typeof data[k] === 'string' ? (data[k] as string).trim() : '')

    const next: Errors = {}
    if (!text('name')) next.name = 'Name is required'
    if (!text('email')) next.email = 'Email is required'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text('email'))) next.email = 'Invalid email address'
    if (!text('description')) next.description = "Please tell us what you're building"
    if (!text('budget')) next.budget = 'Please pick a budget range'
    if (!text('source')) next.source = 'Please tell us how you heard about us'

    if (Object.keys(next).length > 0) {
      setErrors(next)
      setIsLoading(false)
      // focus the first field that needs attention
      if (next.name) nameRef.current?.focus()
      else if (next.email) emailRef.current?.focus()
      else if (next.description) descriptionRef.current?.focus()
      else if (next.budget) budgetRef.current?.focus()
      else if (next.source) sourceRef.current?.focus()
      return
    }

    try {
      const result = await submitQuoteRequest(formData)
      if (result.success) {
        setIsSuccess(true)
      } else {
        setErrors({ form: result.error || 'Something went wrong. Please try again.' })
        turnstileRef.current?.reset()
      }
    } catch {
      setErrors({ form: 'Something went wrong. Please try again.' })
      turnstileRef.current?.reset()
    } finally {
      setIsLoading(false)
    }
  }

  if (isSuccess) {
    return (
      <div className="cx-done" role="status">
        <FormProgress step={2} percent={100} />
        <span className="cx-tick" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
        </span>
        <h3>Got it.</h3>
        <p>You&apos;ll hear from a founder within one working day.</p>
      </div>
    )
  }

  // ids follow the old Input component's pattern ("Your Name" -> "your-name"),
  // which the accessibility tests look for
  const FIELD_ID = { name: 'your-name', email: 'email-address', description: 'what-are-you-trying-to-build' } as const
  const errProps = (k: keyof typeof FIELD_ID) =>
    errors[k] ? { 'aria-invalid': true as const, 'aria-describedby': `${FIELD_ID[k]}-err` } : {}

  return (
    <form onSubmit={handleSubmit} className="form cx-form" data-testid="quote-form" noValidate aria-busy={isLoading}>
      <FormProgress step={1} percent={20} />

      {/* Which currency the budget pills were shown in, so the team email
          shows the label the visitor picked. */}
      <input type="hidden" name="currency" value={currency} />

      {/* Honeypot: off-screen, never focusable. Same field as the scope form. */}
      <input
        type="text"
        name="company-website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, opacity: 0 }}
      />

      <div className="fgrid">
        <div className="fld" data-error={errors.name ? '' : undefined}>
          <label htmlFor="your-name">Your Name</label>
          <input ref={nameRef} id="your-name" name="name" placeholder="John Doe" autoComplete="name" required {...errProps('name')} />
          {errors.name && (
            <p className="err" id="your-name-err">
              {errors.name}
            </p>
          )}
        </div>
        <div className="fld" data-error={errors.email ? '' : undefined}>
          <label htmlFor="email-address">Email Address</label>
          <input
            ref={emailRef}
            id="email-address"
            name="email"
            type="email"
            inputMode="email"
            placeholder="john@example.com"
            autoComplete="email"
            required
            {...errProps('email')}
          />
          {errors.email && (
            <p className="err" id="email-address-err">
              {errors.email}
            </p>
          )}
        </div>
      </div>

      <div className="fld" data-error={errors.description ? '' : undefined}>
        <label htmlFor="what-are-you-trying-to-build">What are you trying to build?</label>
        <textarea
          ref={descriptionRef}
          id="what-are-you-trying-to-build"
          name="description"
          rows={5}
          placeholder="A few lines about your business and what you need. A new website, an online store, an app, something else."
          required
          {...errProps('description')}
        />
        {errors.description && (
          <p className="err" id="what-are-you-trying-to-build-err">
            {errors.description}
          </p>
        )}
      </div>

      {/* Bands run highest first to anchor upward (§4.1 / P2), but nothing is
          pre-picked: a default would tag every enquiry with the top band. */}
      <fieldset className="fld cx-set" data-error={errors.budget ? '' : undefined} aria-describedby={errors.budget ? 'qf-budget-err' : undefined}>
        <legend className="lb" id="qf-budget-l">Budget</legend>
        <div className="pills" role="radiogroup" aria-labelledby="qf-budget-l" aria-required="true" aria-invalid={errors.budget ? true : undefined}>
          {budgetBands.map((b, i) => (
            <label key={b.value}>
              <input ref={i === 0 ? budgetRef : undefined} type="radio" name="budget" value={b.value} />
              {b.label}
            </label>
          ))}
        </div>
        {errors.budget && (
          <p className="err" id="qf-budget-err">
            {errors.budget}
          </p>
        )}
      </fieldset>

      {/* Required (§4.1 / P2): the only reliable channel signal the business gets. */}
      <fieldset className="fld cx-set" data-error={errors.source ? '' : undefined} aria-describedby={errors.source ? 'qf-source-err' : undefined}>
        <legend className="lb" id="qf-source-l">How did you hear about us?</legend>
        <div className="pills" role="radiogroup" aria-labelledby="qf-source-l" aria-required="true" aria-invalid={errors.source ? true : undefined}>
          {referralSources.map((s, i) => (
            <label key={s.value}>
              <input ref={i === 0 ? sourceRef : undefined} type="radio" name="source" value={s.value} />
              {s.label}
            </label>
          ))}
        </div>
        {errors.source && (
          <p className="err" id="qf-source-err">
            {errors.source}
          </p>
        )}
      </fieldset>

      <TurnstileWidget ref={turnstileRef} />

      {errors.form && (
        <p className="note bad" role="alert">
          {errors.form}
        </p>
      )}

      <div className="send">
        <button type="submit" className="btn btn-pri cx-go" disabled={isLoading}>
          {isLoading ? (
            <>
              <svg className="cx-spin animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity=".3" strokeWidth="2.5" />
                <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
              </svg>
              Sending...
            </>
          ) : (
            <>
              Send it <ArrowIcon />
            </>
          )}
        </button>
        <small>A founder reads every message and replies within one working day.</small>
      </div>
    </form>
  )
}
