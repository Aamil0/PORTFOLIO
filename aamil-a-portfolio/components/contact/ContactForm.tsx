'use client';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react';
import { useAudio } from '@/components/audio/AudioProvider';
import { Alert, ArrowUpRight, Check } from '@/components/ui/Icons';
import { PROFILE } from '@/lib/profile';

type FormValues = {
  name: string;
  email: string;
  subject: string;
  message: string;
  website: string;
};

type FieldName = 'name' | 'email' | 'subject' | 'message';
type FieldErrors = Partial<Record<FieldName, string>>;
type Status = 'idle' | 'submitting' | 'success' | 'error';

const INITIAL: FormValues = {
  name: '',
  email: '',
  subject: '',
  message: '',
  website: '',
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validate(values: FormValues): FieldErrors {
  const errors: FieldErrors = {};
  if (values.name.trim().length < 2) errors.name = 'Please enter your name (at least 2 characters).';
  if (!EMAIL_PATTERN.test(values.email.trim())) errors.email = 'Please enter a valid email address.';
  if (values.subject.trim().length < 2) errors.subject = 'Please add a short subject.';
  if (values.message.trim().length < 10) errors.message = 'Please write a message of at least 10 characters.';
  return errors;
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p className="field__error" id={id}>
      {message}
    </p>
  );
}

export function ContactForm() {
  const { play } = useAudio();
  const [values, setValues] = useState<FormValues>(INITIAL);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<Status>('idle');
  const [serverMessage, setServerMessage] = useState<string | null>(null);
  const startedAtRef = useRef(0);
  const successRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    startedAtRef.current = Date.now();
    return () => {
      if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    };
  }, []);

  useEffect(() => {
    if (status === 'success') {
      successRef.current?.focus({ preventScroll: false });
    }
  }, [status]);

  const update =
    (field: keyof FormValues) =>
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const value = event.target.value;
      setValues((previous) => ({ ...previous, [field]: value }));
      if (field !== 'website' && errors[field]) {
        setErrors((previous) => ({ ...previous, [field]: undefined }));
      }
      if (status === 'error') {
        setStatus('idle');
        setServerMessage(null);
      }
    };

  const handleBlur = (field: FieldName) => {
    if (values[field].trim().length === 0 && !errors[field]) return;
    const next = validate(values);
    setErrors((previous) => ({ ...previous, [field]: next[field] }));
  };

  const resetForm = useCallback(() => {
    setValues(INITIAL);
    setErrors({});
    setServerMessage(null);
    setStatus('idle');
    startedAtRef.current = Date.now();
    window.setTimeout(() => document.getElementById('contact-name')?.focus(), 60);
  }, []);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === 'submitting') return;

    const nextErrors = validate(values);
    setErrors(nextErrors);
    setServerMessage(null);

    const firstError = (Object.keys(nextErrors) as FieldName[]).find((key) => nextErrors[key]);
    if (firstError) {
      play('error');
      setStatus('idle');
      document.getElementById(`contact-${firstError}`)?.focus();
      return;
    }

    setStatus('submitting');
    play('click');

    const controller = new AbortController();
    let timedOut = false;
    if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    timeoutRef.current = window.setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, 16_000);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          name: values.name.trim(),
          email: values.email.trim(),
          subject: values.subject.trim(),
          message: values.message.trim(),
          website: values.website,
          startedAt: startedAtRef.current || Date.now(),
        }),
      });

      const payload: unknown = await response.json().catch(() => null);
      const data =
        payload && typeof payload === 'object'
          ? (payload as {
              ok?: boolean;
              error?: string;
              fields?: Record<string, unknown>;
            })
          : null;

      if (!response.ok || !data?.ok) {
        if (data?.fields) {
          const mapped: FieldErrors = {};
          (['name', 'email', 'subject', 'message'] as FieldName[]).forEach((field) => {
            const value = data.fields?.[field];
            if (typeof value === 'string') mapped[field] = value;
          });
          setErrors((previous) => ({ ...previous, ...mapped }));
        }
        setServerMessage(
          data?.error ||
            `The message could not be sent. Please try again or email ${PROFILE.email} directly.`,
        );
        setStatus('error');
        play('error');
        return;
      }

      setValues(INITIAL);
      setErrors({});
      setServerMessage(null);
      setStatus('success');
      startedAtRef.current = Date.now();
      play('success');
    } catch {
      setServerMessage(
        timedOut
          ? `The request took too long. Please try again or email ${PROFILE.email} directly.`
          : `The message could not be sent. Check your connection and try again, or email ${PROFILE.email} directly.`,
      );
      setStatus('error');
      play('error');
    } finally {
      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    }
  };

  if (status === 'success') {
    return (
      <div
        className="contact-form contact-form--success glass"
        role="status"
        aria-live="polite"
        ref={successRef}
        tabIndex={-1}
      >
        <span className="contact-form__success-mark" aria-hidden="true">
          <Check width={28} height={28} />
        </span>
        <p className="eyebrow">MESSAGE ACCEPTED</p>
        <h3>Thank you for reaching out.</h3>
        <p>
          Your message was accepted by the server and passed to the email service. A reply will go
          to the email address you shared.
        </p>
        <div className="contact-form__success-actions">
          <button type="button" className="btn btn--primary" onClick={resetForm} data-sound="tap">
            <span>Send another message</span>
            <ArrowUpRight width={17} height={17} />
          </button>
          <a href={`mailto:${PROFILE.email}`} className="text-link">
            Or email directly
            <ArrowUpRight width={15} height={15} />
          </a>
        </div>
      </div>
    );
  }

  const submitting = status === 'submitting';

  return (
    <form className="contact-form glass" onSubmit={onSubmit} noValidate aria-label="Contact form">
      <div className="contact-form__head">
        <p className="eyebrow">SEND A MESSAGE</p>
        <h3>Tell me what you want to build.</h3>
        <p>Fields marked with an asterisk are required. Your details are used only to reply.</p>
      </div>

      {status === 'error' && serverMessage ? (
        <div className="form-alert" role="alert">
          <span className="form-alert__icon" aria-hidden="true">
            <Alert width={19} height={19} />
          </span>
          <div>
            <strong>Your message was not sent.</strong>
            <p>{serverMessage}</p>
            <a href={`mailto:${PROFILE.email}`} className="form-alert__link">
              Email {PROFILE.email}
              <ArrowUpRight width={14} height={14} />
            </a>
          </div>
        </div>
      ) : null}

      <div className="form-row">
        <div className="field">
          <label htmlFor="contact-name">
            Name <span aria-hidden="true">*</span>
          </label>
          <input
            id="contact-name"
            name="name"
            type="text"
            autoComplete="name"
            placeholder="Your name"
            value={values.name}
            onChange={update('name')}
            onBlur={() => handleBlur('name')}
            maxLength={80}
            required
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'contact-name-error' : undefined}
            disabled={submitting}
          />
          <FieldError id="contact-name-error" message={errors.name} />
        </div>

        <div className="field">
          <label htmlFor="contact-email">
            Email <span aria-hidden="true">*</span>
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            placeholder="you@example.com"
            value={values.email}
            onChange={update('email')}
            onBlur={() => handleBlur('email')}
            maxLength={160}
            required
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'contact-email-error' : undefined}
            disabled={submitting}
          />
          <FieldError id="contact-email-error" message={errors.email} />
        </div>
      </div>

      <div className="field">
        <label htmlFor="contact-subject">
          Subject <span aria-hidden="true">*</span>
        </label>
        <input
          id="contact-subject"
          name="subject"
          type="text"
          autoComplete="off"
          placeholder="What is this about?"
          value={values.subject}
          onChange={update('subject')}
          onBlur={() => handleBlur('subject')}
          maxLength={120}
          required
          aria-invalid={Boolean(errors.subject)}
          aria-describedby={errors.subject ? 'contact-subject-error' : undefined}
          disabled={submitting}
        />
        <FieldError id="contact-subject-error" message={errors.subject} />
      </div>

      <div className="field">
        <div className="field__label-row">
          <label htmlFor="contact-message">
            Message <span aria-hidden="true">*</span>
          </label>
          <span className="field__count" aria-hidden="true">
            {values.message.length} / 3000
          </span>
        </div>
        <textarea
          id="contact-message"
          name="message"
          rows={6}
          placeholder="Share the idea, the problem or the question on your mind."
          value={values.message}
          onChange={update('message')}
          onBlur={() => handleBlur('message')}
          maxLength={3000}
          required
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? 'contact-message-error' : undefined}
          disabled={submitting}
        />
        <FieldError id="contact-message-error" message={errors.message} />
      </div>

      {/* Honeypot: hidden from people, ignored by assistive tech. Bots tend to fill it. */}
      <div className="hp-field" aria-hidden="true">
        <label htmlFor="contact-website">Leave this field empty</label>
        <input
          id="contact-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={values.website}
          onChange={update('website')}
        />
      </div>

      <div className="contact-form__submit">
        <button
          type="submit"
          className="btn btn--primary"
          disabled={submitting}
          aria-busy={submitting}
        >
          <span>{submitting ? 'Sending…' : 'Send message'}</span>
          {submitting ? <span className="spinner" aria-hidden="true" /> : <ArrowUpRight width={17} height={17} />}
        </button>
        <p>Sent through a secure server route. This site does not store your message in a database.</p>
      </div>
    </form>
  );
}
