import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { Wordmark } from '@/components/layout/Wordmark';
import { compliance } from '@/lib/content';

/**
 * Split layout shared by /login and /register.
 *
 * Left (desktop): a bright lavender panel in the storefront's palette — the
 * display-face headline from the hero, the MOTS-C cut-out from the Spotlight
 * section floating over a lime glow, and the three trust points as lime chips.
 * Right: the form on white, with soft pill fields and the site's lime button.
 *
 * Phones get a short lavender band (wordmark + headline) above the white form,
 * so the page still carries the brand without pushing the form off-screen.
 */

const PRODUCT =
  '/new%20images/new%20arrival/Alluvi%20MOTS-C%20carton%20and%20pen%2C%20amethyst%20splash-4.png';

const POINTS = ['Janoshik tested', 'Batch documents', 'Cold-chain shipped'];

const Check = () => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="m5 12 5 5 9-10" />
  </svg>
);

export function AuthLayout({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
}) {
  return (
    <main className="min-h-[100svh] bg-paper lg:grid lg:grid-cols-2">
      {/* ── Brand panel (desktop) ── */}
      <aside className="relative hidden p-3 lg:block">
        <div className="sticky top-3 flex h-[calc(100svh-1.5rem)] flex-col overflow-hidden rounded-[2rem] bg-brand-wash p-10 xl:p-12">
          {/* lime glow under the product, soft white bloom top-right */}
          <span aria-hidden className="pointer-events-none absolute -bottom-24 left-1/2 h-[26rem] w-[26rem] -translate-x-1/2 rounded-full bg-brand-lime/70 blur-[90px]" />
          <span aria-hidden className="pointer-events-none absolute -right-20 -top-20 h-80 w-80 rounded-full bg-paper/60 blur-[80px]" />

          <div className="relative flex items-center justify-between">
            <Link href="/" aria-label="Peptiq home" className="text-ink">
              <Wordmark align="start" />
            </Link>
            <Link
              href="/"
              className="rounded-full bg-paper/60 px-4 py-2 text-label font-bold uppercase tracking-[0.06em] text-ink transition-colors hover:bg-paper"
            >
              ← Home
            </Link>
          </div>

          <h2 className="relative mt-10 font-display text-[clamp(2.5rem,3.6vw,3.75rem)] font-extrabold uppercase leading-[0.92] text-ink xl:mt-14">
            Peptides you can
            <br />
            actually verify.
          </h2>

          <ul className="relative mt-6 flex flex-wrap gap-2">
            {POINTS.map((p) => (
              <li key={p} className="flex items-center gap-2 rounded-full bg-paper/70 py-1.5 pl-1.5 pr-3.5 text-micro font-semibold text-ink">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-lime text-ink">
                  <Check />
                </span>
                {p}
              </li>
            ))}
          </ul>

          <div className="relative -mx-4 mt-4 min-h-0 flex-1">
            <Image
              src={PRODUCT}
              alt=""
              fill
              sizes="45vw"
              priority
              className="object-contain object-bottom drop-shadow-[0_30px_40px_rgba(60,30,120,0.25)]"
            />
          </div>
        </div>
      </aside>

      {/* ── Form column ── */}
      <section className="flex min-h-[100svh] flex-col">
        {/* Phones: compact brand band */}
        <div className="relative overflow-hidden bg-brand-wash px-5 pb-8 pt-5 lg:hidden">
          <span aria-hidden className="pointer-events-none absolute -bottom-20 -right-16 h-56 w-56 rounded-full bg-brand-lime/70 blur-[60px]" />
          <div className="relative flex items-center justify-between">
            <Link href="/" aria-label="Peptiq home" className="text-ink">
              <Wordmark align="start" size="sm" />
            </Link>
            <Link href="/" className="rounded-full bg-paper/60 px-3.5 py-1.5 text-label font-bold uppercase tracking-[0.06em] text-ink">
              ← Home
            </Link>
          </div>
          <p className="relative mt-6 font-display text-[clamp(1.75rem,8vw,2.25rem)] font-extrabold uppercase leading-[0.95] text-ink">
            Peptides you can
            <br />
            actually verify.
          </p>
        </div>

        <div className="-mt-4 flex flex-1 flex-col rounded-t-[1.5rem] bg-paper px-5 pb-8 pt-8 sm:px-10 lg:mt-0 lg:rounded-none lg:px-12 lg:pt-10 xl:px-20">
          <div className="mx-auto my-auto w-full max-w-[30rem] lg:py-8">
            <h1 className="t-h2 text-ink">{title}</h1>
            <p className="mt-3 text-body text-muted">{subtitle}</p>
            <div className="mt-8">{children}</div>
            <div className="mt-8 border-t border-ink/10 pt-6 text-center text-body text-muted">{footer}</div>
          </div>
          <p className="mt-8 text-center text-micro text-muted/80">{compliance.productDisclaimerShort}</p>
        </div>
      </section>
    </main>
  );
}

/* ── Field primitives shared by both forms ── */

export const authInput =
  'h-[3.25rem] w-full rounded-full border border-transparent bg-[#F4EFFE] pl-12 pr-5 text-body text-ink outline-none transition-[background-color,border-color,box-shadow] duration-200 placeholder:text-muted/60 hover:bg-[#EEE6FD] focus:border-ink focus:bg-paper focus:shadow-[0_0_0_4px_rgba(239,248,96,0.6)]';

export function AuthField({
  label,
  icon,
  aside,
  children,
}: {
  label: string;
  icon: ReactNode;
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between gap-3 px-1">
        <span className="text-micro font-semibold text-ink">{label}</span>
        {aside}
      </div>
      <label className="relative block">
        <span className="sr-only">{label}</span>
        <span aria-hidden className="pointer-events-none absolute left-[1.125rem] top-1/2 -translate-y-1/2 text-ink/40">
          {icon}
        </span>
        {children}
      </label>
    </div>
  );
}

export function AuthError({ children }: { children: ReactNode }) {
  return (
    <div role="alert" className="flex items-start gap-2.5 rounded-2xl bg-[#FFF1EF] px-4 py-3 text-micro font-medium text-[#A12A1C]">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden className="mt-px flex-none">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 8v5M12 16h.01" />
      </svg>
      {children}
    </div>
  );
}

export function PasswordToggle({ shown, onToggle }: { shown: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={shown ? 'Hide password' : 'Show password'}
      className="absolute right-2 top-1/2 h-9 -translate-y-1/2 rounded-full px-3.5 text-label font-bold uppercase tracking-[0.06em] text-ink/60 transition-colors hover:bg-paper hover:text-ink"
    >
      {shown ? 'Hide' : 'Show'}
    </button>
  );
}

const s = { width: 18, height: 18, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

export const authIcons = {
  user: (
    <svg {...s}>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20a8 8 0 0 1 16 0" />
    </svg>
  ),
  mail: (
    <svg {...s}>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </svg>
  ),
  lock: (
    <svg {...s}>
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  ),
  calendar: (
    <svg {...s}>
      <rect x="3" y="4" width="18" height="17" rx="2" />
      <path d="M3 9h18M8 2v4M16 2v4" />
    </svg>
  ),
  flag: (
    <svg {...s}>
      <path d="M4 22V4a1 1 0 0 1 1-1h13l-2 5 2 5H5" />
    </svg>
  ),
  globe: (
    <svg {...s}>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18" />
    </svg>
  ),
};
