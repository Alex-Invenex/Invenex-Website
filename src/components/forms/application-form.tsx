'use client';

import { useEffect, useRef, useState } from 'react';
import { ResumeDrop } from '@/components/v2/careers/resume-drop';
import { SmartLink } from '@/components/v2/smart-link';
import { ArrowIcon } from '@/components/v2/icons';
import { submitJobApplication } from '@/lib/actions/application';

/*
 * Job application form (Dec 2026 redesign: the inner-page kit's fields).
 * Logic unchanged: client checks for name, email, phone and resume, then the
 * submitJobApplication server action with the job slug and title appended;
 * its error shows above the button, success replaces the form.
 */

interface ApplicationFormProps {
  jobSlug: string;
  jobTitle: string;
}

export function ApplicationForm({ jobSlug, jobTitle }: ApplicationFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const done = useRef<HTMLHeadingElement>(null);

  // Bring the confirmation into view (and to screen readers) once it replaces the form
  useEffect(() => {
    if (isSuccess) done.current?.focus();
  }, [isSuccess]);

  const validateEmail = (email: string): boolean => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const validatePhone = (phone: string): boolean => {
    // Accept common phone formats: +91 98765 43210, (123) 456-7890, 123-456-7890, etc.
    // Requires at least 7 digits (international minimum)
    const digitsOnly = phone.replace(/\D/g, '');
    return digitsOnly.length >= 7 && digitsOnly.length <= 15;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setErrors({});

    const formData = new FormData(e.currentTarget);
    const name = formData.get('name') as string;
    const email = formData.get('email') as string;
    const phone = formData.get('phone') as string;

    // Client-side validation
    const newErrors: Record<string, string> = {};
    if (!name?.trim()) newErrors.name = 'Name is required';
    if (!email?.trim()) {
      newErrors.email = 'Email is required';
    } else if (!validateEmail(email)) {
      newErrors.email = 'Invalid email address';
    }
    if (!phone?.trim()) {
      newErrors.phone = 'Phone is required';
    } else if (!validatePhone(phone)) {
      newErrors.phone = 'Invalid phone number format';
    }
    if (!resumeFile) newErrors.resume = 'Resume is required';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      setIsLoading(false);
      // Take keyboard and screen reader users to the first problem
      const first = ['name', 'email', 'phone'].find((k) => newErrors[k]);
      if (first) (e.currentTarget.elements.namedItem(first) as HTMLInputElement | null)?.focus();
      return;
    }

    // Add file and job info to form data
    formData.append('jobSlug', jobSlug);
    formData.append('jobTitle', jobTitle);
    if (resumeFile) {
      formData.append('resume', resumeFile);
    }

    try {
      const result = await submitJobApplication(formData);
      if (result.success) {
        setIsSuccess(true);
      } else {
        setErrors({ form: result.error });
      }
    } catch {
      setErrors({ form: 'Something went wrong. Please try again.' });
    } finally {
      setIsLoading(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="cr-done" data-testid="success-message" role="status">
        <span className="tick" aria-hidden="true">
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M4.5 10.5l3.5 3.5 7.5-8" />
          </svg>
        </span>
        <h2 ref={done} tabIndex={-1}>
          Application submitted!
        </h2>
        <p>
          Thanks for applying for {jobTitle}! We&apos;ll review your application and get back to you within a week.
        </p>
        <div className="act">
          <SmartLink className="btn btn-ink" href="/careers#positions">
            See other roles <ArrowIcon />
          </SmartLink>
          <SmartLink className="btn btn-line" href="/portfolio">
            Look at our work
          </SmartLink>
        </div>
      </div>
    );
  }

  const field = (key: string) => ({
    'aria-invalid': errors[key] ? ('true' as const) : undefined,
    'aria-describedby': errors[key] ? `app-${key}-err` : undefined,
  });

  return (
    <form onSubmit={handleSubmit} className="form cr-form" data-testid="application-form" noValidate aria-busy={isLoading}>
      <div className="fld" data-error={errors.name ? '' : undefined}>
        <label htmlFor="app-name">Full name</label>
        <input id="app-name" name="name" autoComplete="name" placeholder="John Doe" required {...field('name')} />
        {errors.name && (
          <p className="err" id="app-name-err">
            {errors.name}
          </p>
        )}
      </div>

      <div className="fgrid">
        <div className="fld" data-error={errors.email ? '' : undefined}>
          <label htmlFor="app-email">Email</label>
          <input id="app-email" name="email" type="email" autoComplete="email" placeholder="john@example.com" required {...field('email')} />
          {errors.email && (
            <p className="err" id="app-email-err">
              {errors.email}
            </p>
          )}
        </div>
        <div className="fld" data-error={errors.phone ? '' : undefined}>
          <label htmlFor="app-phone">Phone number</label>
          <input id="app-phone" name="phone" type="tel" autoComplete="tel" placeholder="+91 98765 43210" required {...field('phone')} />
          {errors.phone && (
            <p className="err" id="app-phone-err">
              {errors.phone}
            </p>
          )}
        </div>
      </div>

      <ResumeDrop
        label="Resume (PDF or DOC, max 5MB)"
        accept=".pdf,.doc,.docx"
        maxSize={5 * 1024 * 1024}
        onFileSelect={setResumeFile}
        error={errors.resume}
      />

      <div className="fld">
        <label htmlFor="app-portfolio">
          Portfolio URL <span className="opt">(optional)</span>
        </label>
        <input id="app-portfolio" name="portfolio" type="url" autoComplete="url" placeholder="https://your-portfolio.com" />
      </div>

      <div className="fld">
        <label htmlFor="app-cover">
          Cover letter <span className="opt">(optional)</span>
        </label>
        <textarea id="app-cover" name="coverLetter" rows={4} placeholder="Tell us why you're interested in this role..." />
      </div>

      {errors.form && (
        <p className="note bad" role="alert" data-testid="form-error">
          {errors.form}
        </p>
      )}

      <div className="send">
        <button type="submit" className="btn btn-pri" disabled={isLoading}>
          {isLoading ? (
            <>
              <span className="cr-spin" aria-hidden="true" /> Submitting...
            </>
          ) : (
            <>
              Submit application <ArrowIcon />
            </>
          )}
        </button>
        <small>
          By applying you agree to our <SmartLink href="/privacy">privacy policy</SmartLink>.
        </small>
      </div>
    </form>
  );
}
