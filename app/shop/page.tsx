import type { Metadata } from 'next';
import { Suspense } from 'react';
import Link from 'next/link';
import { brand, shop, products, compliance } from '@/lib/content';
import { ShopGrid } from '@/components/shop/ShopGrid';

const SITE_URL = 'https://peptiq.org';

export const metadata: Metadata = {
  title: 'Shop',
  description: `${shop.subtitle} ${compliance.productDisclaimerShort}`,
  alternates: { canonical: '/shop' },
  openGraph: {
    type: 'website',
    url: '/shop',
    title: `Shop — ${brand.name}`,
    description: shop.subtitle,
  },
};

export default function ShopPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: `Shop — ${brand.name}`,
    url: `${SITE_URL}/shop`,
    hasPart: products.items.map((item) => ({
      '@type': 'Product',
      name: item.name,
      url: `${SITE_URL}/products/${item.slug}`,
      image: `${SITE_URL}${item.image}`,
      offers: {
        '@type': 'Offer',
        priceCurrency: 'USD',
        price: item.price,
        availability: 'https://schema.org/InStock',
      },
    })),
  };

  return (
    // Header is 104px on phones (32 ticker + 72 bar) and 116px from md.
    <main className="pt-[7.75rem] md:pt-36">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="frame pb-section-sm md:pb-section">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-micro text-muted">
          <Link href="/" className="transition-colors hover:text-brand-teal">
            Home
          </Link>
          <span aria-hidden>/</span>
          <span className="text-ink">Shop</span>
        </nav>

        {/* Hero */}
        {/* Phones: heading and intro one step down, so the category tabs and
            the first products show without scrolling past a screen of copy. */}
        <header className="mt-6 max-w-3xl sm:mt-10 lg:mt-14">
          <p className="text-label font-medium uppercase tracking-[0.12em] text-brand-teal">
            {shop.label}
          </p>
          <h1 className="mt-3 t-h1 max-sm:text-[clamp(1.875rem,8.5vw,2.5rem)] sm:mt-4">{shop.title}</h1>
          <p className="mt-3 t-lead text-muted max-sm:text-[0.9375rem] max-sm:leading-[1.6] sm:mt-4">{shop.subtitle}</p>
        </header>

        {/* Grid — ShopGrid reads its filters from the URL via useSearchParams,
            which needs a Suspense boundary to keep this page statically rendered. */}
        <div className="mt-8 sm:mt-14 lg:mt-16">
          <Suspense
            fallback={
              <div className="flex min-h-[40vh] items-center justify-center">
                <span className="h-8 w-8 animate-spin rounded-full border-2 border-line border-t-brand-sky" />
              </div>
            }
          >
            <ShopGrid />
          </Suspense>
        </div>
      </div>
    </main>
  );
}
