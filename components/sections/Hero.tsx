'use client';

import { useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, useScroll, useTransform } from 'framer-motion';
import { hero, stats } from '@/lib/content';
import { useSafeReducedMotion } from '@/components/ui/useSafeReducedMotion';

// The headline is the text LCP candidate and is masked out until it slides in,
// so the entrance is kept short — the stagger still reads, but LCP lands ~1.2s earlier.
const lineVariants = {
  hidden: { y: '110%' },
  show: (i: number) => ({
    y: '0%',
    transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.1 + i * 0.08 },
  }),
};

const fadeUp = (delay: number) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1], delay },
});

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useSafeReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end start'],
  });

  // Layered parallax: image drifts down, text lifts and fades.
  const imageY = useTransform(scrollYProgress, [0, 1], ['0%', '18%']);
  const imageScale = useTransform(scrollYProgress, [0, 1], [1, 1.12]);
  const textY = useTransform(scrollYProgress, [0, 1], ['0%', '-20%']);
  const fade = useTransform(scrollYProgress, [0, 0.6], [1, 0]);

  // `.hero` carries the base colour and the ::after scrim — see globals.css.
  return (
    /*
     * `min-h`, not `h`, and the copy is in normal flow (bottom-aligned by the
     * flex column) rather than absolutely pinned. With a fixed height and an
     * absolute copy block, any phone where the copy is taller than the
     * viewport pushed the headline UP under the fixed header. Now the section
     * simply grows to fit, and the top padding always clears the header.
     */
    /*
     * Phones get a stacked layout: a landscape photo can't fill a portrait
     * screen without cropping away one of the two subjects and then burying
     * the rest under the copy. Below `sm` the photo is an in-flow 4:5 block
     * under the header (both faces and both products in frame, nothing on
     * top of it), fading into black where the copy begins. From `sm` it is
     * the full-bleed background again. The ::after scrim is phones-off
     * because its left-hand darkening is for a copy column that isn't there.
     */
    <section
      ref={ref}
      id="top"
      className="hero flex flex-col pt-[6.5rem] max-sm:after:hidden sm:min-h-[100svh] sm:justify-end sm:pt-0"
    >

      <motion.div
        style={{ y: reduce ? 0 : imageY, scale: reduce ? 1 : imageScale }}
        className="relative aspect-[4/5] w-full sm:absolute sm:inset-0 sm:aspect-auto"
      >
        {/*
          Scale-only entrance: a transparent element is not a paint, so fading the
          LCP image in would defer LCP past the whole 1.6s ease and waste `priority`.
        */}
        <motion.div
          // `initial` must not depend on `reduce`: it is null on the server and
          // true on a reduced-motion client, so a conditional initial style
          // fails hydration. Reduced motion zeroes the duration instead.
          initial={{ scale: 1.08 }}
          animate={{ scale: 1 }}
          transition={{ duration: reduce ? 0 : 1.6, ease: [0.22, 1, 0.36, 1] }}
          className="relative h-full w-full"
        >
          <Image
            src={hero.image}
            alt=""
            fill
            priority
            sizes="100vw"
            quality={95}
            /*
             * Lower percentage shows more of the image's LEFT, which pushes the
             * subjects further right in frame and keeps the copy column clear.
             * At 70% the product box collided with the headline.
             */
            /*
             * No opacity, filter or blend — matching the reference site, where
             * the image is untouched and ALL the darkening comes from the
             * .hero::after scrim. Fading the image dulls the subject too;
             * a scrim only darkens where the copy sits.
             */
            /*
             * Phones are portrait, so the 42% desktop crop lands on the empty
             * wall left of the models and the copy then covers what little is
             * left. On phones the copy sits in the bottom half instead, and the
             * crop moves right so the faces fill the top half above it.
             */
            className="object-cover object-[88%_center] sm:object-[60%_center] md:object-[42%_center]"
          />
          {/* Phones only: the photo's bottom edge dissolves into the black
              the copy sits on, so the stack reads as one piece. */}
          <span
            aria-hidden
            className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black via-black/60 to-transparent sm:hidden"
          />
        </motion.div>
      </motion.div>

      {/*
        Outer element owns the scroll-linked parallax/fade; the inner
        `.hero-content` owns the one-shot entrance. Keeping them on separate
        elements is deliberate — see the note on `.hero-content` in globals.css.
      */}
      <motion.div
        style={{ y: reduce ? 0 : textY, opacity: fade }}
        // Header is 32px ticker + 72px bar on mobile, 32 + 84 from md.
        // Phones: pulled up into the photo's fade. From `sm`: header is
        // 32px ticker + 72px bar, 32 + 84 from md.
        className="frame relative z-[1] -mt-16 pb-10 sm:mt-0 sm:pb-12 sm:pt-32 md:pb-20 md:pt-44"
      >
       <div className="hero-content">
        <span className="inline-flex max-w-full items-center gap-2 rounded-full bg-brand-lime px-3.5 py-1.5 text-[0.6875rem] font-semibold sm:py-[7px] sm:text-label uppercase tracking-[0.06em] text-ink sm:px-5 md:text-micro">
          <span aria-hidden className="text-brand">✦</span>
          {hero.footerLeft}
          {/* Second half only where it fits on one line with the first. */}
          <span className="hidden sm:inline"> · {hero.footerRight}</span>
        </span>

        {/* One step smaller on phones (40px vs the token's 44px floor), so the
            two lines set as three rather than four. */}
        <h1 className="mt-3 max-w-5xl t-display uppercase max-sm:pr-2 max-sm:text-[clamp(1.875rem,9vw,2.5rem)] max-sm:[text-wrap:balance] sm:mt-4 text-paper [text-shadow:0_2px_24px_rgba(0,0,0,0.18)]">
          {/* Fixed two-line break from `sm`; on phones the words flow and
              `text-balance` evens the lines instead of orphaning "CAN". */}
          {[hero.line1, hero.line2].map((line, i) => (
            <span key={line} className="sm:block">
              {i > 0 && <span className="sm:hidden"> </span>}
              {line}
            </span>
          ))}
        </h1>

        <p
          className="mt-3 max-w-[32rem] t-lead text-paper/85 max-sm:text-[0.75rem] max-sm:font-medium max-sm:leading-[1.6] max-sm:tracking-[0.02em] sm:mt-7 md:mt-10"
        >
          {hero.kicker}
        </p>

        {/*
          These two were a hand-copied duplicate of `.btn-primary` /
          `.btn-secondary`, and the duplicate is exactly what went stale: the
          shared classes moved to the `btn` token while the hero kept a literal
          13→14px pair, so the hero CTA and every section CTA stopped being the
          same object. They now use the shared classes, which is the only way
          that stays true through a scale change.

          The secondary overrides colour only, because it sits on a photograph
          and the default ink border would disappear into it. Those overrides
          are utilities, emitted after the components layer, so they win at
          equal specificity.
        */}
        {/* Two equal columns on phones (short secondary label), so the pair
            costs one row of height instead of two; natural widths from `sm`. */}
        <div className="mt-5 grid grid-cols-2 gap-2.5 sm:mt-8 sm:flex sm:flex-wrap sm:items-center sm:gap-3 md:mt-10 md:gap-4">
          <Link href={hero.primaryCta.href} className="btn-primary group w-full whitespace-nowrap max-sm:!px-3 max-sm:!py-3.5 sm:w-auto sm:min-w-[15rem]">
            {hero.primaryCta.label}
            <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">
              →
            </span>
          </Link>
          <Link
            href={hero.secondaryCta.href}
            className="btn-secondary w-full whitespace-nowrap text-center max-sm:!px-3 max-sm:!py-3.5 border-paper/40 text-paper sm:w-auto hover:border-paper hover:bg-paper hover:text-ink"
          >
            <span className="sm:hidden">{hero.secondaryCta.shortLabel}</span>
            <span className="hidden sm:inline">{hero.secondaryCta.label}</span>
          </Link>
        </div>

        {/* Hidden on phones: three wrapped stat lines pushed the photo off the
            screen, and the TrustStrip directly below carries the same proof. */}
        <ul
          className="mt-10 hidden flex-wrap items-center gap-x-3 gap-y-2 text-micro font-semibold text-paper sm:flex md:mt-14"
        >
          {stats.items.slice(0, 3).map((s, i) => (
            <li key={s.caption} className="flex items-center gap-3">
              {i > 0 && <span aria-hidden className="text-paper/40">•</span>}
              <span className="flex items-center gap-1.5">
                {i === 0 && (
                  <svg aria-hidden width="14" height="14" viewBox="0 0 24 24" fill="none" className="text-brand-lime">
                    <path d="M12 2.5 14.6 5l3.5-.4.6 3.5 3 1.9-1.4 3.2 1.4 3.2-3 1.9-.6 3.5-3.5-.4L12 23.5 9.4 21l-3.5.4-.6-3.5-3-1.9L3.7 12.8 2.3 9.6l3-1.9.6-3.5 3.5.4Z" fill="currentColor" />
                    <path d="m8.5 12.5 2.3 2.3 4.7-4.8" className="stroke-ink" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
                <span className="text-brand-lime">
                  {s.value}
                  {s.suffix}
                </span>{' '}
                {s.caption}
              </span>
            </li>
          ))}
        </ul>
       </div>
      </motion.div>
    </section>
  );
}
