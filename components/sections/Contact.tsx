'use client';

import { useState } from 'react';
import Image from 'next/image';
import { contact, brand } from '@/lib/content';
import { apiFetch, ApiError } from '@/lib/api';
import { Reveal } from '@/components/ui/Reveal';

/**
 * Contact — a short statement and a one-field email sign-up on the left, a
 * cut-out portrait anchored to the bottom-right.
 *
 * The form posts to the same newsletter endpoint as the footer form
 * (`/api/newsletter/subscribe`, source `peptiq_contact`), so a submission is
 * real rather than a decorative success state. Direct enquiries go to the
 * research email shown under the form.
 */
type State =
  | { kind: 'idle' }
  | { kind: 'submitting' }
  | { kind: 'success'; message: string }
  | { kind: 'error'; message: string };

export function Contact() {
  const [email, setEmail] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [state, setState] = useState<State>({ kind: 'idle' });
  const busy = state.kind === 'submitting' || state.kind === 'success';

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setState({ kind: 'submitting' });
    try {
      const res = await apiFetch<{ ok: boolean; already_subscribed?: boolean }>('/api/newsletter/subscribe', {
        method: 'POST',
        json: { email: email.trim(), consent: true, source: 'peptiq_contact', website: honeypot },
        auth: false,
      });
      if (res?.ok) {
        setState({
          kind: 'success',
          message: res.already_subscribed ? "You're already on the list — thank you." : contact.joinSuccess,
        });
        setEmail('');
      } else {
        setState({ kind: 'error', message: 'Something went wrong. Please try again.' });
      }
    } catch (err) {
      setState({ kind: 'error', message: (err as ApiError).message || 'Something went wrong. Please try again.' });
    }
  };

  return (
    <section id="contact" className="scroll-mt-28 py-section-sm">
      <div className="frame">
        <div className="relative grid items-end gap-0 overflow-hidden rounded-[1.5rem] sm:rounded-[2rem] md:gap-6 bg-paper/70 ring-1 ring-line md:grid-cols-[1.05fr_1fr]">
          <Reveal className="relative z-10 self-center px-5 py-8 sm:px-10 sm:py-10 md:py-12 lg:px-16">
            <h2 className="max-w-[30ch] text-balance t-h2-sm text-ink max-sm:text-[1.375rem] max-sm:leading-[1.2]">
              {contact.statement}
            </h2>

            <form onSubmit={onSubmit} noValidate className="mt-6 max-w-md sm:mt-9">
              {/* Stacked on phones: inside the card's padding there is not room for a field and a pill side by side. */}
              <div className="flex flex-col gap-2 min-[480px]:flex-row">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={contact.emailPlaceholder}
                  aria-label="Email address"
                  disabled={busy}
                  // `flex-1` only once the row is horizontal: in the stacked
                  // column its 0% basis overrode the height and crushed the
                  // field to a sliver.
                  className="h-[3.25rem] w-full min-w-0 flex-none rounded-full min-[480px]:flex-1 border border-line bg-paper px-5 text-body text-ink outline-none transition-colors placeholder:text-muted focus:border-brand disabled:opacity-50"
                />
                <button
                  type="submit"
                  disabled={busy || !email.trim()}
                  className="btn-primary w-full flex-none !px-7 min-[480px]:w-auto disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:translate-y-0"
                >
                  {state.kind === 'submitting' ? 'Joining…' : contact.join}
                </button>
              </div>

              {/* honeypot — bots fill this, people leave it empty */}
              <input
                type="text"
                name="website"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                aria-hidden
                tabIndex={-1}
                autoComplete="off"
                className="absolute -left-[9999px] h-0 w-0 opacity-0"
              />

              {state.kind === 'success' && (
                <p role="status" className="mt-3 text-micro font-medium text-brand-teal">{state.message}</p>
              )}
              {state.kind === 'error' && (
                <p role="alert" className="mt-3 text-micro font-medium text-brand">{state.message}</p>
              )}
            </form>

            <p className="mt-6 text-micro text-muted">
              {contact.direct}{' '}
              <a href={`mailto:${brand.email}`} className="font-semibold text-ink transition-opacity hover:opacity-70">
                {brand.email}
              </a>
            </p>
            <p className="mt-2 text-micro font-normal text-muted">
              For laboratory research use only. Not for human or veterinary consumption.
            </p>
          </Reveal>

          {/*
            Cut out against the page, over a CSS glow. The asset is a
            transparent PNG with no background of its own, so it is set
            `object-contain` and bottom-aligned to stand on the section floor
            rather than being framed. If a shot with its own background is used
            here again, drop the glow and frame it instead — two glows stack
            badly.
          */}
          <div className="relative w-full self-end" style={{ height: 'clamp(18rem, 32vw, 27rem)' }}>
            <span
              aria-hidden
              className="absolute inset-x-[10%] bottom-0 top-[18%] rounded-t-full bg-[radial-gradient(circle_at_50%_40%,rgba(255,255,255,0.4)_0%,rgba(210,191,252,0.2)_50%,rgba(210,191,252,0)_75%)]"
            />
            <Image
              src={contact.image}
              alt={contact.imageAlt}
              fill
              sizes="(min-width: 768px) 45vw, 90vw"
              className="object-contain object-bottom"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
