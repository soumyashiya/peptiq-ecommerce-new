'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useAuth } from '@/components/auth/AuthProvider';
import {
  AuthLayout,
  AuthField,
  AuthError,
  PasswordToggle,
  authInput,
  authIcons,
} from '@/components/auth/AuthLayout';
import { brand } from '@/lib/content';

export default function LoginPage() {
  const router = useRouter();
  const next = '/';
  const { user, hydrated, login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (hydrated && user) router.replace(next);
  }, [hydrated, user, next, router]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const res = await login(email, password);
    setSubmitting(false);
    if (res.ok) router.replace(next);
    else setError(res.error);
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to access your orders, batch documents and account details."
      footer={
        <>
          New to {brand.name}?{' '}
          <Link href="/register" className="font-semibold text-ink transition-opacity hover:opacity-70">
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} className="space-y-5">
        <AuthField label="Email address" icon={authIcons.mail}>
          <input
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@lab.com"
            className={authInput}
          />
        </AuthField>

        <AuthField
          label="Password"
          icon={authIcons.lock}
          aside={
            <Link href="/forgot-password" className="text-micro font-semibold text-muted transition-colors hover:text-ink">
              Forgot password?
            </Link>
          }
        >
          <input
            type={showPw ? 'text' : 'password'}
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className={`${authInput} pr-20`}
          />
          <PasswordToggle shown={showPw} onToggle={() => setShowPw((v) => !v)} />
        </AuthField>

        <label className="flex cursor-pointer items-center gap-3 px-1 text-micro font-medium text-muted">
          <input
            type="checkbox"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
            className="h-[18px] w-[18px] rounded accent-ink"
          />
          Keep me signed in on this device
        </label>

        {error && <AuthError>{error}</AuthError>}

        <button type="submit" disabled={submitting} className="btn-primary group w-full disabled:opacity-60">
          {submitting ? 'Signing in…' : 'Sign in'}
          {!submitting && (
            <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">
              →
            </span>
          )}
        </button>
      </form>
    </AuthLayout>
  );
}
