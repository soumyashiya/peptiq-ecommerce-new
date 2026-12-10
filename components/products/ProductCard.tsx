'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { type Product, supply, supplyPricing } from '@/lib/content';
import { useCart } from '@/components/cart/CartProvider';
import { formatPrice } from '@/lib/format';
import { useWishlist } from '@/components/wishlist/WishlistProvider';

/**
 * The single product card used by every rail, the shop grid and the wishlist,
 * so a change to card behaviour lands everywhere at once.
 *
 * ── The treatment ──────────────────────────────────────────────────────────
 * A white panel on the lavender page: mounted square photograph, then the name
 * on its own full-width line, what the thing is in prose, and a footer where
 * the price and the supply saving share one rule-topped row above a single
 * lime pill. All of its colours are scoped to `.product-card` in globals.css
 * and are not site tokens — see the note there.
 *
 * Reading order, which is also the buying order:
 *   image  →  name  →  what it is  →  price + saving  →  add
 *
 * ── What is deliberately not on the card ───────────────────────────────────
 * 1. STRENGTH. Every product name ends with its strength ("Retatrutide 40mg"),
 *    so the chip that used to sit under the meta line said it a second time
 *    while the meta line said it a third. The one product whose strength adds
 *    anything — the "40mg (20 / 20)" blend split — says it on its PDP, which
 *    is where a split belongs.
 *
 * 2. CATEGORY. It led the meta line in uppercase, and it is the filter tab you
 *    are already standing in on the shop, or the rail you are already in on
 *    the homepage. Dropping it lets the tagline hold one clean line.
 *
 * 3. STARS. `Product.rating` is unset across the whole catalogue on purpose
 *    (see its doc comment) — publishing an unverifiable average is exactly
 *    what this brand must not do. The row renders only when real review data
 *    exists. Populate `rating`/`reviewCount` and it appears.
 *
 * ADD TO BAG has no equivalent in the reference comp, which ends on the
 * savings box. Dropping quick-add would take the action off every rail and the
 * shop grid, so it stays — as the card's only button, with the saving demoted
 * to a line of text beside the price. It is a real button, not a hover reveal,
 * so touch and keyboard reach it without a pointer.
 */

/**
 * Default `sizes`, matching `.product-grid`'s track count at each breakpoint
 * (1 / 2 / 3 / 4 up). Grid call sites can leave `sizes` off entirely; only the
 * scroll rails, whose cards are a fixed `vw` wide, need to pass their own.
 */
const GRID_SIZES = '(min-width: 1280px) 23vw, (min-width: 1024px) 31vw, (min-width: 640px) 46vw, 92vw';

export function ProductCard({
  product,
  priority = false,
  sizes = GRID_SIZES,
  variant = 'default',
}: {
  product: Product;
  priority?: boolean;
  sizes?: string;
  /**
   * `minimal` — a pared-back, centred card: softly rounded photo with a wishlist
   * toggle and a hover-reveal "Add to cart" pill, then bold uppercase name and
   * price. Currently used by the Bestsellers rail only.
   */
  variant?: 'default' | 'minimal';
}) {
  const { add } = useCart();
  const { has, toggle } = useWishlist();
  const [added, setAdded] = useState(false);

  const wished = has(product.slug);
  const { saving } = supplyPricing(product.price);
  const href = `/products/${product.slug}`;

  const quickAdd = () => {
    add({
      slug: product.slug,
      name: product.name,
      price: product.price,
      image: product.image,
    });
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1600);
  };

  if (variant === 'minimal') {
    return (
      <article className="group flex h-full flex-col items-center text-center">
        <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[10px]">
          <Link href={href} aria-label={product.name} className="block h-full w-full">
            <Image
              src={product.image}
              alt={product.name}
              fill
              sizes={sizes}
              priority={priority}
              className="object-cover transition-transform duration-700 ease-smooth group-hover:scale-[1.04]"
            />
          </Link>

          <button
            type="button"
            onClick={() => toggle(product.slug)}
            aria-label={wished ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
            aria-pressed={wished}
            className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-paper/95 text-ink transition-colors hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50"
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill={wished ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={wished ? 'text-brand' : ''}>
              <path d="M12 20.3 4.9 13.2a4.5 4.5 0 0 1 6.4-6.3l.7.7.7-.7a4.5 4.5 0 0 1 6.4 6.3Z" />
            </svg>
          </button>

          {/*
            Slides up over the photo on hover. Always visible on touch screens
            (no hover there) and whenever it has keyboard focus.
          */}
          <button
            type="button"
            onClick={quickAdd}
            className="absolute inset-x-3 bottom-3 translate-y-[calc(100%+0.75rem)] rounded-md bg-ink py-3 text-micro font-semibold uppercase tracking-[0.12em] text-paper opacity-0 transition-all duration-500 ease-smooth hover:bg-ink/80 focus-visible:translate-y-0 focus-visible:opacity-100 focus-visible:outline-none group-hover:translate-y-0 group-hover:opacity-100 max-md:translate-y-0 max-md:opacity-100"
          >
            {added ? 'Added' : 'Add to cart'}
          </button>
        </div>
        {/* Product title on the `h3` token (20→26px) — the brief's 20–28px
            product-title band. The price line under it stays on body, because
            on this compact card it is secondary meta, not the headline price. */}
        <h3 className="mt-4 text-h3 font-extrabold uppercase leading-tight tracking-[0.02em] text-ink">
          <Link href={href} className="transition-colors hover:text-brand">
            {product.name}
          </Link>
        </h3>
        <p className="figures mt-1.5 text-body text-muted">{formatPrice(product.price)} USD</p>
      </article>
    );
  }

  return (
    <article className="product-card group flex h-full flex-col">
      <div className="pc-media">
        <Link href={href} aria-label={product.name} className="block h-full w-full">
          <Image
            src={product.image}
            alt={product.name}
            fill
            sizes={sizes}
            priority={priority}
            className="object-cover transition-transform duration-[1200ms] ease-smooth group-hover:scale-[1.04]"
          />
        </Link>

        {/* Ink, not paper: the card behind the photograph is white now, so a
            white badge dissolved wherever the shot was light. Tracked tighter
            than the `label` token's 0.13em — at this size a badge wants to be
            a small dense mark, not a spaced-out word. */}
        {product.badge && (
          <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-ink px-2.5 py-1 text-label font-semibold uppercase tracking-[0.09em] text-paper">
            {product.badge}
          </span>
        )}

        {/* Dark translucent disc rather than a white one: it holds against a
            photographic image at any exposure without needing a border. */}
        <button
          type="button"
          onClick={() => toggle(product.slug)}
          aria-label={
            wished ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`
          }
          aria-pressed={wished}
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-ink/40 text-paper backdrop-blur-sm transition-colors duration-300 hover:bg-ink/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-paper"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill={wished ? 'currentColor' : 'none'}
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 20.3 4.9 13.2a4.5 4.5 0 0 1 6.4-6.3l.7.7.7-.7a4.5 4.5 0 0 1 6.4 6.3Z" />
          </svg>
        </button>
      </div>

      {/* The text block is inset a further 10px inside the card's own 12px, so
          the copy sits ~22px from the edge while the photograph sits 12px from
          it. Equal insets would crowd the type and waste the photograph. */}
      <div className="flex flex-1 flex-col px-2.5 pb-2.5 pt-5">
        <h3 className="pc-name">
          <Link href={href} className="transition-opacity duration-300 hover:opacity-65">
            {product.name}
          </Link>
        </h3>

        <p className="pc-tagline mt-1.5">{product.tagline}</p>

        {/* Rendered only when real review data exists — see Product.rating. */}
        {typeof product.rating === 'number' && (
          <span
            className="mt-2 flex items-center gap-0.5"
            aria-label={`${product.rating} out of 5 stars`}
          >
            {Array.from({ length: 5 }).map((_, i) => (
              <svg
                key={i}
                width="12"
                height="12"
                viewBox="0 0 24 24"
                aria-hidden
                style={{
                  fill: i < Math.round(product.rating as number) ? 'var(--pc-accent)' : 'var(--pc-rule)',
                }}
              >
                <path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1Z" />
              </svg>
            ))}
          </span>
        )}

        {/* `mt-auto` is what lines the footers up across a row when one name
            wraps and its neighbours don't. */}
        <div className="mt-auto pt-6">
          {/* Money and the saving on it, on one rule-topped row. The rule is
              the only structure the footer needs — it separates the copy from
              the commercial terms without boxing either of them. */}
          <div
            className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 border-t pt-4"
            style={{ borderColor: 'var(--pc-rule)' }}
          >
            <span className="pc-price">{formatPrice(product.price)}</span>
            {/* No icon. The flask that used to lead this line was 13px beside a
                26px price and read as a smudge; the sentence says it already. */}
            <span className="pc-save">
              Save {formatPrice(saving)} with {supply.shortName}
            </span>
          </div>

          <button type="button" onClick={quickAdd} className="pc-add mt-4" data-added={added}>
            {added ? (
              <>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="m5 13 4 4 10-10" />
                </svg>
                Added
              </>
            ) : (
              <>
                <span className="sr-only">Add {product.name} to bag</span>
                <span aria-hidden>Add to bag</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
