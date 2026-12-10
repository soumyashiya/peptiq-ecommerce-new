'use client';

import { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

/**
 * `useReducedMotion`, but hydration-safe.
 *
 * Framer's hook returns null on the server and true on a reduced-motion
 * client. Any component that feeds it into a rendered style (`initial`,
 * variants) therefore renders different markup on the first client pass and
 * React throws away the whole server tree. This returns false until mounted —
 * matching the server — and the real preference from the next render on.
 */
export function useSafeReducedMotion(): boolean {
  const prefersReduced = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted && !!prefersReduced;
}
