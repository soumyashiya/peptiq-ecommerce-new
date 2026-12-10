'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  AuthLayout,
  AuthField,
  AuthError,
  PasswordToggle,
  authInput,
  authIcons,
} from '@/components/auth/AuthLayout';
import { apiFetch, ApiError } from '@/lib/api';

/**
 * Second half of the password-reset flow: /forgot-password mails a link, this
 * reads the token out of it and sets the new password.
 *
 * The token is the only credential `POST /api/auth/reset-password` accepts —
 * there is no session involved — so every call here passes `auth: false`, and
 * `/reset-password` has to sit in `AuthGate`'s public list or the emailed link
 * bounces the visitor to /login, which is the one page they cannot reach.
 *
 * See user-order-api-new.md §POST /api/auth/reset-password.
 */

/** The service rejects anything shorter with a 400. */
const MIN_LENGTH = 6;
const REDIRECT_MS = 2600;

type ResetResponse = { success?: boolean; message?: string };

/**
 * `dead` covers both "no token in the URL" and "the service rejected the
 * token". Tokens last an hour and work once, so in either case the only way
 * forward is a fresh link — showing a form the visitor can only fail at again
 * would be the crueller option.
 */
type Phase = 'form' | 'dead' | 'done';

const SignInFooter = () => (
  <>
    Remembered it?{' '}
    <Link href="/login" className="font-semibold text-ink transition-opacity hover:opacity-70">
      Sign in
    </Link>
  </>
);

const Arrow = () => (
  <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">
    →
  </span>
);

export function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = (searchParams?.get('token') ?? '').trim();

  const [phase, setPhase] = useState<Phase>(token ? 'form' : 'dead');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  /*
   * Success walks the visitor over to /login on its own, but the button under
   * the message is the real control: a redirect on a timer is not something a
   * keyboard or screen-reader user should have to race.
   */
  useEffect(() => {
    if (phase !== 'done') return;
    const t = setTimeout(() => router.replace('/login'), REDIRECT_MS);
    return () => clearTimeout(t);
  }, [phase, router]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    /* Checked here as well as server-side so the common two mistakes cost a
       keystroke rather than a round trip. */
    if (password.length < MIN_LENGTH) {
      setError(`Your new password needs at least ${MIN_LENGTH} characters.`);
      return;
    }
    if (password !== confirm) {
      setError('The two passwords do not match — retype them to continue.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch<ResetResponse>('/api/auth/reset-password', {
        method: 'POST',
        json: { token, password },
        auth: false,
      });
      /* The service answers 200 `{ success: true }`; an explicit false is not
         documented but is cheaper to handle than to be surprised by. */
      if (res?.success === false) {
        setError(res.message || 'Could not update your password. Please try again.');
        return;
      }
      setPhase('done');
    } catch (e) {
      const err = e as ApiError;

      /* 400 calling the token invalid or expired means the link is spent, so no
         retry on this page can ever succeed — swap the form out rather than
         invite a second go. Matched on "invalid|expired" rather than "token"
         so the missing-field 400 ("Token and password are required") stays out
         of this branch: that one is a client bug, and showing an expired-link
         screen for it would send the visitor off for a link they already have. */
      if (err.status === 400 && /invalid|expired/i.test(err.message)) {
        setPhase('dead');
        return;
      }
      if (err.status === 429) {
        setError('Too many attempts. Wait 15 minutes, then try again.');
        return;
      }
      /* Any other 400 is the service's own password rule; its wording is more
         specific than ours would be. */
      setError(err.message || 'Could not update your password. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (phase === 'dead') {
    return (
      <AuthLayout
        title="This reset link has expired"
        subtitle="Reset links last one hour and can only be used once. Request a fresh one and we'll email it straight over."
        footer={<SignInFooter />}
      >
        <Link href="/forgot-password" className="btn-primary group w-full">
          Send a new link
          <Arrow />
        </Link>
      </AuthLayout>
    );
  }

  if (phase === 'done') {
    return (
      <AuthLayout
        title="Password updated"
        subtitle="Your new password is active. Sign in with it to pick up where you left off."
        footer={<SignInFooter />}
      >
        <div className="space-y-5">
          <p
            role="status"
            className="flex items-start gap-2.5 rounded-2xl bg-[#F1F9E3] px-4 py-3 text-micro font-medium text-[#2E5214]"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
              className="mt-px flex-none"
            >
              <path d="m4 12.5 5 5L20 7" />
            </svg>
            Taking you to sign in…
          </p>
          <Link href="/login" className="btn-primary group w-full">
            Sign in now
            <Arrow />
          </Link>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Set a new password"
      subtitle="Choose a password you haven't used here before. You'll sign in with it straight after."
      footer={<SignInFooter />}
    >
      <form onSubmit={onSubmit} className="space-y-5" noValidate>
        <AuthField
          label="New password"
          icon={authIcons.lock}
          aside={
            <span className="text-micro font-medium text-muted">
              At least {MIN_LENGTH} characters
            </span>
          }
        >
          <input
            type={showPw ? 'text' : 'password'}
            required
            minLength={MIN_LENGTH}
            autoComplete="new-password"
            autoFocus
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className={`${authInput} pr-20`}
          />
          <PasswordToggle shown={showPw} onToggle={() => setShowPw((v) => !v)} />
        </AuthField>

        <AuthField label="Confirm new password" icon={authIcons.lock}>
          <input
            type={showConfirm ? 'text' : 'password'}
            required
            minLength={MIN_LENGTH}
            autoComplete="new-password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder="••••••••"
            className={`${authInput} pr-20`}
          />
          <PasswordToggle shown={showConfirm} onToggle={() => setShowConfirm((v) => !v)} />
        </AuthField>

        {error && <AuthError>{error}</AuthError>}

        <button type="submit" disabled={submitting} className="btn-primary group w-full disabled:opacity-60">
          {submitting ? 'Updating…' : 'Update password'}
          {!submitting && <Arrow />}
        </button>
      </form>
    </AuthLayout>
  );
}
