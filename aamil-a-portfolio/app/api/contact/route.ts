import { NextResponse } from 'next/server';
import { PROFILE } from '@/lib/profile';

export const runtime = 'nodejs';

const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 5;
const MIN_FILL_TIME_MS = 1800;
const MAX_FILL_AGE_MS = 6 * 60 * 60 * 1000;
const MAX_BODY_BYTES = 16_000;

type RateEntry = { count: number; resetAt: number };
const rateLimit = new Map<string, RateEntry>();

function fail(status: number, error: string, code: string, fields?: Record<string, string>) {
  return NextResponse.json(
    { ok: false, error, code, ...(fields ? { fields } : {}) },
    { status, headers: { 'Cache-Control': 'no-store' } },
  );
}

function getClientKey(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  const ip =
    request.headers.get('x-nf-client-connection-ip') ||
    (forwarded ? forwarded.split(',')[0]?.trim() : null) ||
    request.headers.get('x-real-ip') ||
    'unknown';
  return ip.slice(0, 80);
}

function clean(value: unknown, max: number): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, max);
}

function oneLine(value: unknown, max: number): string {
  return clean(value, max).replace(/[\r\n\t]+/g, ' ');
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
}

export async function POST(request: Request) {
  // Same-origin check. This blocks casual cross-site form abuse.
  const origin = request.headers.get('origin');
  if (origin) {
    try {
      const originHost = new URL(origin).host;
      const forwardedHost = request.headers.get('x-forwarded-host')?.split(',')[0]?.trim();
      const host = forwardedHost || request.headers.get('host');
      if (host && originHost !== host) {
        return fail(403, 'This request could not be verified.', 'ORIGIN_NOT_ALLOWED');
      }
    } catch {
      return fail(403, 'This request could not be verified.', 'ORIGIN_NOT_ALLOWED');
    }
  }

  const clientKey = getClientKey(request);
  const now = Date.now();
  const entry = rateLimit.get(clientKey);

  if (rateLimit.size > 1000) {
    rateLimit.forEach((value, key) => {
      if (value.resetAt < now) rateLimit.delete(key);
    });
  }

  if (entry && entry.resetAt > now && entry.count >= MAX_REQUESTS) {
    const retryAfter = Math.ceil((entry.resetAt - now) / 1000);
    return NextResponse.json(
      {
        ok: false,
        error: 'Too many messages in a short time. Please wait a few minutes and try again.',
        code: 'RATE_LIMITED',
      },
      { status: 429, headers: { 'Cache-Control': 'no-store', 'Retry-After': String(retryAfter) } },
    );
  }

  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) {
    return fail(413, 'The message is too large.', 'PAYLOAD_TOO_LARGE');
  }

  let body: Record<string, unknown>;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return fail(400, 'Invalid request.', 'INVALID_BODY');
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return fail(400, 'Invalid request.', 'INVALID_BODY');
  }

  // Honeypot: real visitors never see or fill this field.
  if (clean(body.website, 200).length > 0) {
    return fail(422, 'Your message could not be verified. Please email directly instead.', 'SPAM_DETECTED');
  }

  // Time trap: forms submitted almost instantly are usually automated.
  const startedAt = typeof body.startedAt === 'number' ? body.startedAt : Number.NaN;
  if (!Number.isFinite(startedAt)) {
    return fail(422, 'The form session expired. Please reload the page and try again.', 'FORM_TIMING');
  }
  const elapsed = now - startedAt;
  if (elapsed < MIN_FILL_TIME_MS) {
    return fail(422, 'Please take a moment to finish your message, then send it again.', 'FORM_TOO_FAST');
  }
  if (elapsed > MAX_FILL_AGE_MS) {
    return fail(422, 'The form session expired. Please reload the page and try again.', 'FORM_TIMING');
  }

  const name = oneLine(body.name, 80);
  const email = oneLine(body.email, 160).toLowerCase();
  const subject = oneLine(body.subject, 120);
  const message = clean(body.message, 3000);

  const fields: Record<string, string> = {};
  if (name.length < 2) fields.name = 'Please enter your name (at least 2 characters).';
  if (!isEmail(email)) fields.email = 'Please enter a valid email address.';
  if (subject.length < 2) fields.subject = 'Please add a short subject.';
  if (message.length < 10) fields.message = 'Please write a message of at least 10 characters.';

  if (Object.keys(fields).length > 0) {
    return fail(422, 'Please check the highlighted fields.', 'VALIDATION_ERROR', fields);
  }

  const apiKey = process.env.RESEND_API_KEY;
  const toEmail = process.env.CONTACT_TO_EMAIL || PROFILE.email;
  const fromEmail = process.env.CONTACT_FROM_EMAIL;

  if (!apiKey || !fromEmail) {
    return fail(
      503,
      `Email delivery is not set up yet. Please email ${PROFILE.email} directly for now.`,
      'EMAIL_NOT_CONFIGURED',
    );
  }

  // Count this attempt against the rate limit before calling the provider.
  if (entry && entry.resetAt > now) {
    entry.count += 1;
  } else {
    rateLimit.set(clientKey, { count: 1, resetAt: now + WINDOW_MS });
  }

  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safeSubject = escapeHtml(subject);
  const safeMessage = escapeHtml(message).replace(/\n/g, '<br />');

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        reply_to: email,
        subject: `Portfolio message: ${subject}`,
        html: `
          <div style="font-family:Arial,Helvetica,sans-serif;line-height:1.6;color:#111;max-width:640px">
            <p style="margin:0 0 20px;font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#777">Portfolio contact form</p>
            <p><strong>From:</strong> ${safeName} &lt;${safeEmail}&gt;</p>
            <p><strong>Subject:</strong> ${safeSubject}</p>
            <hr style="border:none;border-top:1px solid #ddd;margin:20px 0" />
            <p style="white-space:normal">${safeMessage}</p>
          </div>
        `,
        text: `Portfolio contact form\n\nFrom: ${name} <${email}>\nSubject: ${subject}\n\n${message}\n`,
      }),
      signal: AbortSignal.timeout(12_000),
    });

    if (!response.ok) {
      return fail(
        502,
        `The message could not be delivered right now. Please try again or email ${PROFILE.email} directly.`,
        'DELIVERY_FAILED',
      );
    }

    return NextResponse.json({ ok: true }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return fail(
      502,
      `The message could not be delivered right now. Please try again or email ${PROFILE.email} directly.`,
      'DELIVERY_FAILED',
    );
  }
}

export function GET() {
  return NextResponse.json(
    { ok: false, error: 'Use POST to send a message.' },
    { status: 405, headers: { Allow: 'POST', 'Cache-Control': 'no-store' } },
  );
}
