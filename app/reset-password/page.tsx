import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { ResetPasswordForm } from '@/components/auth/ResetPasswordForm';

/*
 * Reached only from the link in a password-reset email, so it is deliberately
 * kept out of the index and the sitemap: the URL carries a one-hour token and
 * means nothing without it.
 */
export const metadata: Metadata = {
  title: 'Set a new password',
  robots: { index: false, follow: false },
};

/*
 * `ResetPasswordForm` reads `?token=` with `useSearchParams`, which opts its
 * subtree out of static rendering — hence the boundary. The fallback is the
 * same shell with the two fields as placeholder pills, so the prerendered HTML
 * and the hydrated page are the same page at the same size rather than two.
 */
function Shell() {
  return (
    <AuthLayout
      title="Set a new password"
      subtitle="Checking your reset link…"
      footer={
        <>
          Remembered it?{' '}
          <Link href="/login" className="font-semibold text-ink transition-opacity hover:opacity-70">
            Sign in
          </Link>
        </>
      }
    >
      <div aria-hidden className="space-y-5">
        <div className="h-[3.25rem] w-full rounded-full bg-[#F4EFFE]" />
        <div className="h-[3.25rem] w-full rounded-full bg-[#F4EFFE]" />
        <div className="h-[3.5rem] w-full rounded-full bg-ink/[0.07]" />
      </div>
    </AuthLayout>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<Shell />}>
      <ResetPasswordForm />
    </Suspense>
  );
}
