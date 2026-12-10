'use client';

import { ReactNode, useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useSafeReducedMotion } from '@/components/ui/useSafeReducedMotion';

/**
 * Lightweight parallax: translates a layer on the Y axis as it passes
 * through the viewport. `speed` is the total travel in px (negative = up).
 */
export function Parallax({
  children,
  speed = -80,
  className,
}: {
  children: ReactNode;
  speed?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useSafeReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], [0, speed]);

  return (
    <div ref={ref} className={className}>
      <motion.div style={{ y: reduce ? 0 : y }} className="gpu h-full w-full">
        {children}
      </motion.div>
    </div>
  );
}
