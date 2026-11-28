'use client';

import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import type { ProductJanoshik } from '@/lib/content';
import { useModal } from '@/components/ui/useModal';
import { JanoshikPhotos } from './JanoshikPhotos';

type TabId = 'summary' | 'compounds';

const TABS: { id: TabId; label: string }[] = [
  { id: 'summary', label: 'Summary' },
  { id: 'compounds', label: 'Compounds' },
];

type Stat = { label: string; value: string; accent: boolean };

/**
 * The batch's Janoshik assay, opened only from its "Lab report" trigger on the
 * product page — never automatically. A black header bar carries the product
 * name; below it a lime-on-mist segmented tab control switches between a summary
 * (stat chips, credit, Janoshik's sample photos) and the compound table.
 *
 * Renders both the trigger and the dialog, so the server product page only has to
 * mount it where the button belongs. Mount it only when `janoshik` data exists.
 */
export function JanoshikModal({
  productName,
  janoshik,
  photos,
  labTestUrl,
}: {
  productName: string;
  janoshik: ProductJanoshik;
  photos: string[];
  labTestUrl?: string;
}) {
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<TabId>('summary');
  const close = useCallback(() => setOpen(false), []);
  const panelRef = useModal<HTMLDivElement>(open, close);
  const tabRefs = useRef<Record<TabId, HTMLButtonElement | null>>({ summary: null, compounds: null });

  const uid = useId();
  const eyebrowId = `${uid}-eyebrow`;
  const titleId = `${uid}-title`;
  const tabId = (id: TabId) => `${uid}-tab-${id}`;
  const panelId = (id: TabId) => `${uid}-panel-${id}`;

  const openDialog = () => {
    setActive('summary');
    setOpen(true);
  };

  // Open automatically every time a product page with an assay is opened;
  // the "Lab report" button reopens it after it is closed.
  useEffect(() => {
    const t = window.setTimeout(() => {
      setActive('summary');
      setOpen(true);
    }, 400);
    return () => {
      window.clearTimeout(t);
      setOpen(false);
    };
  }, [productName]);

  // ARIA tabs: roving tabindex; arrows / Home / End move focus and activate.
  const onTabKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    const i = TABS.findIndex((t) => t.id === active);
    let next: number;
    if (e.key === 'ArrowRight') next = (i + 1) % TABS.length;
    else if (e.key === 'ArrowLeft') next = (i - 1 + TABS.length) % TABS.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = TABS.length - 1;
    else return;
    e.preventDefault();
    const id = TABS[next].id;
    setActive(id);
    tabRefs.current[id]?.focus();
  };

  const stats: Stat[] = [
    ...(janoshik.purity ? [{ label: 'Purity', value: janoshik.purity, accent: true }] : []),
    { label: 'Batch', value: janoshik.batchNumber, accent: false },
    { label: 'Fill volume', value: janoshik.fillVolume, accent: false },
  ];

  return (
    <>
      <button
        type="button"
        onClick={openDialog}
        aria-haspopup="dialog"
        className="btn-secondary mt-6 px-6 py-3"
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
        >
          <path d="M9 2v6.34a2 2 0 0 1-.34 1.11L4.2 16.1A2 2 0 0 0 5.87 19h12.26a2 2 0 0 0 1.67-2.9l-4.46-6.65A2 2 0 0 1 15 8.34V2" />
          <path d="M7 2h10" />
        </svg>
        Lab report
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            onClick={close}
            data-lenis-prevent
            className="fixed inset-0 z-[100] flex items-center justify-center bg-ink/60 p-4 backdrop-blur-sm"
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduce ? undefined : { opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <motion.div
              ref={panelRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby={`${eyebrowId} ${titleId}`}
              tabIndex={-1}
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[92vh] w-full max-w-[40rem] flex-col overflow-hidden rounded-card border-[1.5px] border-ink bg-paper"
              initial={reduce ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: 8 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            >
              {/* Slim header: product name left, close right */}
              <div className="flex flex-none items-center justify-between gap-4 bg-ink px-5 py-3.5 text-paper sm:px-6">
                <div className="min-w-0">
                  <p id={eyebrowId} className="text-label font-bold uppercase text-brand-lime">
                    Batch assay
                  </p>
                  <h2 id={titleId} className="mt-0.5 truncate text-body font-bold">
                    {productName}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={close}
                  aria-label="Close lab report"
                  className="flex h-10 w-10 flex-none items-center justify-center rounded-full bg-paper/15 text-paper transition-colors hover:bg-paper hover:text-ink"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>

              {/* Segmented tabs */}
              <div className="flex-none px-5 pt-5 sm:px-6">
                <div
                  role="tablist"
                  aria-label="Lab report sections"
                  className="inline-flex gap-1 rounded-full bg-mist p-1"
                >
                  {TABS.map((t) => {
                    const isActive = t.id === active;
                    return (
                      <button
                        key={t.id}
                        ref={(el) => {
                          tabRefs.current[t.id] = el;
                        }}
                        type="button"
                        role="tab"
                        id={tabId(t.id)}
                        aria-selected={isActive}
                        aria-controls={panelId(t.id)}
                        tabIndex={isActive ? 0 : -1}
                        onClick={() => setActive(t.id)}
                        onKeyDown={onTabKeyDown}
                        className={`rounded-full border-[1.5px] px-5 py-2 text-micro font-semibold transition-colors ${
                          isActive
                            ? 'border-ink bg-brand-lime text-ink'
                            : 'border-transparent text-muted hover:text-ink'
                        }`}
                      >
                        {t.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-6 pt-5 sm:px-6">
                <div
                  role="tabpanel"
                  id={panelId('summary')}
                  aria-labelledby={tabId('summary')}
                  tabIndex={0}
                  hidden={active !== 'summary'}
                >
                  <dl className="flex flex-wrap gap-2">
                    {stats.map((s) => (
                      <div
                        key={s.label}
                        className={`flex items-baseline gap-2 rounded-full border-[1.5px] px-4 py-2 ${
                          s.accent ? 'border-ink bg-brand-lime' : 'border-line bg-mist'
                        }`}
                      >
                        <dt className="text-micro font-semibold text-muted">{s.label}</dt>
                        <dd className="figures text-data text-ink">{s.value}</dd>
                      </div>
                    ))}
                  </dl>
                  <p className="mt-5 max-w-prose text-body text-muted">
                    This batch was tested independently by Janoshik Analytical, a third-party
                    laboratory. The figures above are taken from their report for batch{' '}
                    <span className="figures text-ink">{janoshik.batchNumber}</span>.
                  </p>
                  <JanoshikPhotos images={photos} productName={productName} />
                </div>

                <div
                  role="tabpanel"
                  id={panelId('compounds')}
                  aria-labelledby={tabId('compounds')}
                  tabIndex={0}
                  hidden={active !== 'compounds'}
                >
                  <div className="overflow-x-auto rounded-panel border border-line">
                    <table className="w-full text-left text-micro">
                      <thead className="bg-mist text-muted">
                        <tr>
                          <th scope="col" className="px-4 py-3 font-semibold">Compound</th>
                          <th scope="col" className="px-4 py-3 font-semibold">Concentration</th>
                          <th scope="col" className="px-4 py-3 font-semibold">Verified content</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-line">
                        {janoshik.compounds.map((c) => (
                          <tr key={c.name}>
                            <th scope="row" className="px-4 py-3 font-semibold text-ink">{c.name}</th>
                            <td className="figures px-4 py-3 text-muted">{c.concentration}</td>
                            <td className="figures px-4 py-3 text-ink">{c.content}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <p className="mt-4 text-micro text-muted">
                    Concentration is measured per mL; verified content reflects the total assayed
                    mass across the stated fill volume.
                  </p>
                </div>
              </div>

              {/* Bottom bar: full report as a left-aligned text link */}
              {labTestUrl && (
                <div className="flex flex-none justify-start border-t border-line px-5 py-4 sm:px-6">
                  <a
                    href={labTestUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-underline text-micro font-semibold text-ink"
                  >
                    View full Janoshik report
                    <span aria-hidden>→</span>
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
