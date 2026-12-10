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

const COUNTRIES = [
  'United Kingdom',
  'Ireland',
  'Germany',
  'France',
  'Netherlands',
  'Spain',
  'Italy',
  'United States',
  'Canada',
  'Other',
];

export default function RegisterPage() {
  const router = useRouter();
  const next = '/';
  const { user, hydrated, signup } = useAuth();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [repeat, setRepeat] = useState('');
  const [dob, setDob] = useState('');
  const [nationality, setNationality] = useState('');
  const [country, setCountry] = useState('United Kingdom');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (hydrated && user) router.replace(next);
  }, [hydrated, user, next, router]);

  const mismatch = repeat.length > 0 && password !== repeat;

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password !== repeat) {
      setError('Passwords do not match.');
      return;
    }
    setSubmitting(true);
    const res = await signup({
      name: `${firstName} ${lastName}`.trim(),
      email,
      password,
      date_of_birth: dob,
      nationality,
      country_of_residence: country,
    });
    setSubmitting(false);
    if (res.ok) router.replace(next);
    else setError(res.error);
  };

  // Two-up rows collapse to one column at `lg`, where the brand panel halves
  // the form column, and pair up again from `xl`.
  const pair = 'grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-4 lg:grid-cols-1 lg:gap-5 xl:grid-cols-2 xl:gap-4';

  return (
    <AuthLayout
      title="Create account"
      subtitle={`Join ${brand.name} to order, track deliveries and keep every batch report in one place.`}
      footer={
        <>
          Already have an account?{' '}
          <Link href="/login" className="font-semibold text-ink transition-opacity hover:opacity-70">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} className="space-y-5">
        <div className={pair}>
          <AuthField label="First name" icon={authIcons.user}>
            <input
              type="text"
              required
              autoComplete="given-name"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              placeholder="Jane"
              className={authInput}
            />
          </AuthField>
          <AuthField label="Last name" icon={authIcons.user}>
            <input
              type="text"
              required
              autoComplete="family-name"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              placeholder="Doe"
              className={authInput}
            />
          </AuthField>
        </div>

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

        <div className={pair}>
          <AuthField label="Date of birth" icon={authIcons.calendar}>
            <input
              type="date"
              required
              autoComplete="bday"
              value={dob}
              onChange={(e) => setDob(e.target.value)}
              max={new Date().toISOString().slice(0, 10)}
              className={`${authInput} pr-4`}
            />
          </AuthField>
          <AuthField label="Nationality" icon={authIcons.flag}>
            <input
              type="text"
              required
              value={nationality}
              onChange={(e) => setNationality(e.target.value)}
              placeholder="British"
              className={authInput}
            />
          </AuthField>
        </div>

        <AuthField label="Country of residence" icon={authIcons.globe}>
          {/* Chevron comes from the site-wide <select> rule in globals.css. */}
          <select
            required
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            className={`${authInput} pr-11 [background-position:right_1.25rem_center]`}
          >
            {COUNTRIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </AuthField>

        <div className={pair}>
          <AuthField label="Password" icon={authIcons.lock}>
            <input
              type={showPw ? 'text' : 'password'}
              required
              minLength={6}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="6+ characters"
              className={`${authInput} pr-20`}
            />
            <PasswordToggle shown={showPw} onToggle={() => setShowPw((v) => !v)} />
          </AuthField>
          <AuthField
            label="Repeat password"
            icon={authIcons.lock}
            aside={mismatch ? <span className="text-micro font-semibold text-[#A12A1C]">No match</span> : undefined}
          >
            <input
              type={showPw ? 'text' : 'password'}
              required
              minLength={6}
              autoComplete="new-password"
              value={repeat}
              onChange={(e) => setRepeat(e.target.value)}
              placeholder="••••••••"
              aria-invalid={mismatch}
              className={`${authInput} ${mismatch ? '!border-[#E0796B]' : ''}`}
            />
          </AuthField>
        </div>

        {error && <AuthError>{error}</AuthError>}

        <button type="submit" disabled={submitting} className="btn-primary group w-full disabled:opacity-60">
          {submitting ? 'Creating account…' : 'Create account'}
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
