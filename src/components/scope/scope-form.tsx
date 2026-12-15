'use client';

import { useRef, useState } from 'react';
import { timelineOptions } from '@/lib/scope-catalog';
import { contactInfo } from '@/lib/constants';
import { submitScopeRequest } from '@/lib/actions/scope';
import { ArrowIcon } from '@/components/v2/icons';

interface ScopeFormProps {
  selectedTracks: string[];
  selectedFeatures: string[];
  onSuccess: () => void;
}

type Errors = Partial<Record<'name' | 'email' | 'form', string>>;

/**
 * Step 03, the details we need alongside the selection, in the white kit's
 * fields. Selections ride along as hidden JSON of IDs; the server resolves the
 * labels. Target go-live is a pick-one pill row and stays optional.
 */
export function ScopeForm({ selectedTracks, selectedFeatures, onSuccess }: ScopeFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrors({});

    const formData = new FormData(e.currentTarget);
    const name = String(formData.get('name') || '').trim();
    const email = String(formData.get('email') || '').trim();

    const nextErrors: Errors = {};
    if (!name) nextErrors.name = 'Name is required';
    if (!email) nextErrors.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) nextErrors.email = 'Invalid email address';
    if (selectedFeatures.length === 0) nextErrors.form = 'Select at least one feature before sending.';

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      if (nextErrors.name) nameRef.current?.focus();
      else if (nextErrors.email) emailRef.current?.focus();
      return;
    }

    // IDs only, never labels.
    formData.set('tracks', JSON.stringify(selectedTracks));
    formData.set('features', JSON.stringify(selectedFeatures));

    setIsLoading(true);
    try {
      const result = await submitScopeRequest(formData);
      if (result.success) {
        onSuccess();
      } else {
        setErrors({ form: result.error || 'Something went wrong. Please try again.' });
      }
    } catch {
      setErrors({ form: 'Something went wrong. Please try again.' });
    } finally {
      setIsLoading(false);
    }
  };

  const errProps = (k: 'name' | 'email') =>
    errors[k] ? { 'aria-invalid': true as const, 'aria-describedby': `scope-${k}-err` } : {};

  return (
    <form onSubmit={handleSubmit} noValidate data-testid="scope-form" className="form bp-form" aria-busy={isLoading}>
      {/* Honeypot: off-screen, never focusable */}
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
          <label htmlFor="scope-name">
            Your name <span className="opt">(required)</span>
          </label>
          <input ref={nameRef} id="scope-name" name="name" placeholder="Jane Doe" autoComplete="name" {...errProps('name')} />
          {errors.name && (
            <p className="err" id="scope-name-err">
              {errors.name}
            </p>
          )}
        </div>
        <div className="fld" data-error={errors.email ? '' : undefined}>
          <label htmlFor="scope-email">
            Email <span className="opt">(required)</span>
          </label>
          <input
            ref={emailRef}
            id="scope-email"
            name="email"
            type="email"
            inputMode="email"
            placeholder="you@company.com"
            autoComplete="email"
            {...errProps('email')}
          />
          {errors.email && (
            <p className="err" id="scope-email-err">
              {errors.email}
            </p>
          )}
        </div>
        <div className="fld">
          <label htmlFor="scope-phone">Phone / WhatsApp</label>
          <input id="scope-phone" name="phone" type="tel" placeholder="+91 92076 40042" autoComplete="tel" />
        </div>
        <div className="fld">
          <label htmlFor="scope-company">Company</label>
          <input id="scope-company" name="company" placeholder="Your company" autoComplete="organization" />
        </div>
      </div>

      <fieldset className="fld bp-set">
        <legend className="lb">Target go-live</legend>
        <div className="pills">
          {timelineOptions.map((t) => (
            <label key={t.value}>
              <input type="radio" name="timeline" value={t.value} />
              {t.label}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="fld">
        <label htmlFor="scope-existing-url">Existing website or app</label>
        <input id="scope-existing-url" name="existingUrl" placeholder="yourcompany.com, or leave blank" />
      </div>

      <div className="fld">
        <label htmlFor="scope-notes">Anything else we should know</label>
        <textarea
          id="scope-notes"
          name="notes"
          rows={4}
          placeholder="Existing systems, integrations, anything you want built that isn't listed above…"
        />
      </div>

      {errors.form && (
        <p className="note bad" role="alert">
          {errors.form}{' '}
          <a href={`mailto:${contactInfo.email}`}>Or email us directly.</a>
        </p>
      )}

      <div className="send">
        <button type="submit" className="btn btn-pri bp-go" disabled={isLoading} data-testid="scope-submit">
          {isLoading ? (
            <>
              <svg className="bp-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity=".3" strokeWidth="2.5" />
                <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
              </svg>
              Sending…
            </>
          ) : (
            <>
              Send my requirements <ArrowIcon />
            </>
          )}
        </button>
        <small>
          We reply within two working days with pricing and a delivery timeline built against exactly this list.
          Nothing you have not ticked will appear in the quote.
        </small>
      </div>
    </form>
  );
}
