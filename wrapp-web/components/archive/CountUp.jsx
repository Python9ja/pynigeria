'use client';
import { useEffect, useState } from 'react';

const reducedMotion = () =>
  typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Counts from 0 to value with an ease-out. With reduced motion it shows the final number straight away.
export default function CountUp({ value, ms = 1100 }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (reducedMotion() || typeof requestAnimationFrame !== 'function') { setN(value); return undefined; }
    let raf;
    const t0 = performance.now();
    const tick = (t) => {
      const p = Math.min(1, (t - t0) / ms);
      setN(Math.round(value * (1 - (1 - p) ** 3)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, ms]);
  return <span aria-label={value.toLocaleString('en')}>{n.toLocaleString('en')}</span>;
}
